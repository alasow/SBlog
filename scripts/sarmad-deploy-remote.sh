#!/usr/bin/env bash
set -Eeuo pipefail

APP_DIR="/opt/apps/sarmad"
BACKUP_ROOT="/opt/backups/sarmad"
COMPOSE_FILE="docker-compose.sarmad.yml"
DB_CONTAINER="sarmad-db18"
WEB_CONTAINER="sarmad-web"
COMMIT_ID="${1:-}"
ARCHIVE_NAME="${2:-}"

die() {
  printf 'ERROR: %s\n' "$*" >&2
  exit 1
}

[[ "$COMMIT_ID" =~ ^[0-9a-f]{12}$ ]] || die "Invalid commit id."
[[ "$ARCHIVE_NAME" == "sarmad-${COMMIT_ID}.tar.gz" ]] || die "Unexpected source archive name."

ARCHIVE_PATH="/tmp/${ARCHIVE_NAME}"
[[ -s "$ARCHIVE_PATH" ]] || die "Uploaded source archive is missing."
[[ -f "$APP_DIR/.env.sarmad" ]] || die "Server-only .env.sarmad is missing."
[[ -d "$BACKUP_ROOT" ]] || die "Sarmad backup directory is missing."

exec 9>/var/lock/sarmad-deploy.lock
flock -n 9 || die "Another Sarmad deployment is already running."

cd "$APP_DIR"
COMPOSE=(docker compose --env-file .env.sarmad -p sarmad -f "$COMPOSE_FILE")
"${COMPOSE[@]}" config -q || die "Sarmad Compose configuration is invalid."

DISK_AVAIL_KB="$(df -Pk / | awk 'NR == 2 {print $4}')"
MIN_DISK_KB=$((8 * 1024 * 1024))
(( DISK_AVAIL_KB >= MIN_DISK_KB )) || die "Less than 8 GiB disk space is available; deployment stopped before backup/build."

MEM_AVAIL_KB="$(awk '/MemAvailable:/ {print $2}' /proc/meminfo)"
MIN_MEM_KB=$((1024 * 1024))
(( MEM_AVAIL_KB >= MIN_MEM_KB )) || die "Less than 1 GiB available RAM; deployment stopped before backup/build."

DB_HEALTH="$(docker inspect --format '{{.State.Health.Status}}' "$DB_CONTAINER" 2>/dev/null || true)"
[[ "$DB_HEALTH" == "healthy" ]] || die "$DB_CONTAINER is not healthy; deployment stopped."
WEB_RUNNING="$(docker inspect --format '{{.State.Running}}' "$WEB_CONTAINER" 2>/dev/null || true)"
[[ "$WEB_RUNNING" == "true" ]] || die "$WEB_CONTAINER is not running; deployment stopped."
docker exec nginx nginx -t >/dev/null || die "Nginx configuration test failed; deployment stopped."
docker exec nginx test -s /etc/letsencrypt/live/sarmad.so/fullchain.pem || die "Sarmad TLS certificate is unavailable."
docker exec nginx test -s /etc/letsencrypt/live/sarmad.so/privkey.pem || die "Sarmad TLS private key is unavailable."

production_snapshot() {
  local name
  for name in irms-web irms-api shared-postgres nginx; do
    if docker inspect "$name" >/dev/null 2>&1; then
      printf '%s %s\n' "$name" "$(docker inspect --format '{{.Id}}' "$name")"
    else
      printf '%s ABSENT\n' "$name"
    fi
  done
}

public_sites_snapshot() {
  local site code
  for site in maqsuud.so guulsame.com vlora.so; do
    code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 15 "https://$site/" 2>/dev/null || true)"
    printf '%s %s\n' "$site" "${code:-000}"
  done
}

PRODUCTION_BEFORE="$(production_snapshot)"
SITES_BEFORE="$(public_sites_snapshot)"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DEPLOY_ID="${STAMP}-${COMMIT_ID}"
BACKUP_DIR="${BACKUP_ROOT}/deploy-${DEPLOY_ID}"
mkdir -m 700 "$BACKUP_DIR" || die "Could not create the deployment backup directory."
chmod 700 "$BACKUP_DIR"

ROLLBACK_TAG=""
if docker image inspect sarmad-web:latest >/dev/null 2>&1; then
  ROLLBACK_TAG="sarmad-web:rollback-${DEPLOY_ID}"
  docker image tag sarmad-web:latest "$ROLLBACK_TAG" || die "Could not retain the current Sarmad image for rollback."
fi
printf '%s\n' "$ROLLBACK_TAG" > "$BACKUP_DIR/previous-image.txt"
printf '%s\n' "$COMMIT_ID" > "$BACKUP_DIR/deploy-commit.txt"
printf '%s\n' "$PRODUCTION_BEFORE" > "$BACKUP_DIR/production-containers-before.txt"

DB_DUMP="$BACKUP_DIR/sarmad_db.dump"
if ! docker exec "$DB_CONTAINER" sh -lc 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > "$DB_DUMP"; then
  die "Sarmad database backup failed; deployment stopped. Backup directory retained: $BACKUP_DIR"
fi
chmod 600 "$DB_DUMP"
[[ -s "$DB_DUMP" ]] || die "Sarmad database backup is empty; deployment stopped."
if ! docker exec -i "$DB_CONTAINER" pg_restore --list < "$DB_DUMP" >/dev/null; then
  die "Sarmad database backup validation failed; deployment stopped."
fi
sha256sum "$DB_DUMP" > "$DB_DUMP.sha256"
chmod 600 "$DB_DUMP.sha256"
touch "$BACKUP_DIR/BACKUP_COMPLETE"

printf 'Created and validated Sarmad DB backup: %s\n' "$DB_DUMP"

ARCHIVE_ENTRIES="$(tar -tzf "$ARCHIVE_PATH")" || die "Source archive is unreadable."
if grep -Eq '(^|/)(\.env\.local|\.env\.sarmad|sarmad\.dump|sarmaddb\.sql)$' <<< "$ARCHIVE_ENTRIES"; then
  die "Source archive contains a local secret or database export."
fi
tar -xzf "$ARCHIVE_PATH" -C "$APP_DIR" --no-same-owner || die "Could not update Sarmad source files."

# Normalize the lockfile with the same npm major version used by the Node 20 image.
docker run --rm -v "$APP_DIR:/app" -w /app node:20-bookworm-slim \
  npm install --package-lock-only --ignore-scripts --no-audit --no-fund \
  || die "Could not normalize the Sarmad npm lockfile."

printf 'Building Sarmad image; existing Sarmad and IRMS containers remain running.\n'
"${COMPOSE[@]}" build sarmad-web || die "Image build failed. Existing Sarmad container remains in service; backup retained at $BACKUP_DIR"

# Apply only the reviewed, idempotent migrations, after the validated backup
# and successful image build. Never run arbitrary SQL from the source tree.
for migration in docs/migrations/20261224_commerce.sql scripts/sql/add-blogger-role.sql; do
  [[ -f "$migration" ]] || die "Required migration is missing: $migration"
  printf 'Applying Sarmad migration: %s\n' "$migration"
  if ! docker exec -i "$DB_CONTAINER" sh -lc \
    'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$migration"; then
    die "Migration failed: $migration. Existing web container remains in service; backup: $BACKUP_DIR"
  fi
done

if ! "${COMPOSE[@]}" up -d --no-deps sarmad-web; then
  if [[ -n "$ROLLBACK_TAG" ]]; then
    docker image tag "$ROLLBACK_TAG" sarmad-web:latest || die "Container switch failed and previous image could not be retagged. Backup: $BACKUP_DIR"
    "${COMPOSE[@]}" up -d --no-deps sarmad-web || die "Container switch failed and automatic rollback failed. Backup: $BACKUP_DIR"
  fi
  die "Could not switch Sarmad web container. Backup retained at $BACKUP_DIR"
fi

healthy=false
for attempt in $(seq 1 30); do
  if docker exec nginx wget -q -O /dev/null http://sarmad-web:3000/; then
    healthy=true
    break
  fi
  sleep 2
done

if [[ "$healthy" != true ]]; then
  docker logs --tail 100 "$WEB_CONTAINER" > "$BACKUP_DIR/failed-web-start.log" 2>&1 || true
  chmod 600 "$BACKUP_DIR/failed-web-start.log" 2>/dev/null || true
  if [[ -n "$ROLLBACK_TAG" ]]; then
    docker image tag "$ROLLBACK_TAG" sarmad-web:latest || die "Health check failed and previous image could not be retagged. Backup: $BACKUP_DIR"
    "${COMPOSE[@]}" up -d --no-deps sarmad-web || die "Health check failed and automatic rollback failed. Backup: $BACKUP_DIR"
  fi
  die "New Sarmad container failed its internal HTTP check. Rollback attempted; backup retained at $BACKUP_DIR"
fi

PUBLIC_CODE="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 https://sarmad.so/ || true)"
if [[ ! "$PUBLIC_CODE" =~ ^[23][0-9][0-9]$ ]]; then
  docker logs --tail 100 "$WEB_CONTAINER" > "$BACKUP_DIR/public-check-failure-web.log" 2>&1 || true
  chmod 600 "$BACKUP_DIR/public-check-failure-web.log" 2>/dev/null || true
  printf 'WARNING: internal app health is good, but public HTTPS returned %s.\n' "$PUBLIC_CODE" >&2
  die "Public HTTPS verification failed; deployment is not marked successful and cleanup was skipped. Check Nginx/DNS. Backup retained at $BACKUP_DIR"
fi
printf 'Public HTTPS check passed with HTTP %s.\n' "$PUBLIC_CODE"

# A blog may not have been approved yet, so 404 is valid for this TLS probe.
BLOG_CODE="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 https://alasow.sarmad.so/ || true)"
if [[ "$BLOG_CODE" == 200 || "$BLOG_CODE" == 404 ]]; then
  printf 'Blog HTTPS check: HTTP %s (404 can mean site not yet approved).\n' "$BLOG_CODE"
else
  printf 'WARNING: alasow.sarmad.so HTTPS check returned %s; verify wildcard routing.\n' "$BLOG_CODE" >&2
fi

PRODUCTION_AFTER="$(production_snapshot)"
SITES_AFTER="$(public_sites_snapshot)"
printf 'Other public sites before deployment:\n%s\nAfter deployment:\n%s\n' "$SITES_BEFORE" "$SITES_AFTER"
if [[ "$SITES_BEFORE" != "$SITES_AFTER" ]]; then
  printf 'WARNING: public site responses changed; verify the sites independently.\n' >&2
fi
if [[ "$PRODUCTION_BEFORE" != "$PRODUCTION_AFTER" ]]; then
  printf 'WARNING: an IRMS/Nginx container ID changed during the deployment window. This script did not target those services.\n' >&2
  printf 'Before:\n%s\nAfter:\n%s\n' "$PRODUCTION_BEFORE" "$PRODUCTION_AFTER" >&2
fi

printf '%s\n' "$COMMIT_ID" > "$BACKUP_DIR/DEPLOY_SUCCESS"
chmod 600 "$BACKUP_DIR/DEPLOY_SUCCESS"

# Keep all failed/incomplete backups. Prune only verified successful deployment
# backups older than 72 hours, and always preserve the newest successful backup.
LATEST_SUCCESS=""
while IFS= read -r candidate; do
  [[ -f "$candidate/BACKUP_COMPLETE" && -f "$candidate/DEPLOY_SUCCESS" ]] || continue
  base="$(basename "$candidate")"
  [[ "$base" =~ ^deploy-[0-9]{8}T[0-9]{6}Z-[0-9a-f]{12}$ ]] || continue
  if [[ -z "$LATEST_SUCCESS" || "$base" > "$(basename "$LATEST_SUCCESS")" ]]; then
    LATEST_SUCCESS="$candidate"
  fi
done < <(find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -name 'deploy-*' -print | sort)

if [[ -n "$LATEST_SUCCESS" && "$LATEST_SUCCESS" == "$BACKUP_DIR" ]]; then
  while IFS= read -r -d '' old_backup; do
    [[ -d "$old_backup" && ! -L "$old_backup" ]] || continue
    [[ "$old_backup" != "$LATEST_SUCCESS" ]] || continue
    [[ -f "$old_backup/BACKUP_COMPLETE" && -f "$old_backup/DEPLOY_SUCCESS" ]] || continue
    old_name="$(basename "$old_backup")"
    [[ "$old_name" =~ ^deploy-[0-9]{8}T[0-9]{6}Z-[0-9a-f]{12}$ ]] || continue
    case "$old_backup" in "$BACKUP_ROOT"/deploy-*) ;; *) continue ;; esac
    old_image="$(cat "$old_backup/previous-image.txt" 2>/dev/null || true)"
    if [[ "$old_image" =~ ^sarmad-web:rollback-[0-9]{8}T[0-9]{6}Z-[0-9a-f]{12}$ ]]; then
      docker image rm "$old_image" >/dev/null 2>&1 || true
    fi
    printf 'Removing expired successful deployment backup: %s\n' "$old_backup"
    rm -rf -- "$old_backup"
  done < <(find "$BACKUP_ROOT" -mindepth 1 -maxdepth 1 -type d -name 'deploy-*' -mmin +4320 -print0)
else
  printf 'No new successful backup marker; old deployment backups were not removed.\n'
fi

rm -f -- "$ARCHIVE_PATH"
printf 'Sarmad deployment %s succeeded. Backup retained at %s\n' "$COMMIT_ID" "$BACKUP_DIR"
