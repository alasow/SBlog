-- Apply explicitly to the Sarmad PostgreSQL database after taking a backup.
BEGIN;
CREATE TABLE IF NOT EXISTS commerce_settings (
  id integer PRIMARY KEY CHECK (id = 1),
  monthly_cents integer NOT NULL CHECK (monthly_cents > 0),
  institution_seat_monthly_cents integer NOT NULL CHECK (institution_seat_monthly_cents > 0),
  currency text NOT NULL DEFAULT 'USD' CHECK (currency = 'USD')
);
INSERT INTO commerce_settings (id, monthly_cents, institution_seat_monthly_cents)
VALUES (1, 1900, 500) ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS commerce_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  request_key uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('course', 'all_access', 'institution')),
  institution_name text,
  seats integer NOT NULL DEFAULT 1 CHECK (seats BETWEEN 1 AND 1000),
  amount_cents integer NOT NULL CHECK (amount_cents > 0),
  currency text NOT NULL CHECK (currency = 'USD'),
  provider text NOT NULL CHECK (provider IN ('evc', 'edahab')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'refunded')),
  provider_reference text,
  submitted_reference text,
  last_check_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz,
  access_until timestamptz,
  UNIQUE (user_id, request_key)
);
CREATE UNIQUE INDEX IF NOT EXISTS commerce_provider_reference_unique
  ON commerce_orders(provider, provider_reference) WHERE provider_reference IS NOT NULL;
CREATE INDEX IF NOT EXISTS commerce_orders_user_idx ON commerce_orders(user_id, created_at DESC);
CREATE TABLE IF NOT EXISTS commerce_order_courses (
  order_id uuid NOT NULL REFERENCES commerce_orders(id),
  course_id integer NOT NULL REFERENCES courses(id),
  price_cents integer NOT NULL CHECK (price_cents > 0),
  PRIMARY KEY (order_id, course_id)
);
CREATE TABLE IF NOT EXISTS commerce_grants (
  id bigserial PRIMARY KEY,
  order_id uuid NOT NULL REFERENCES commerce_orders(id),
  user_id uuid NOT NULL REFERENCES users(id),
  course_id integer REFERENCES courses(id),
  starts_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS commerce_grant_unique
  ON commerce_grants(order_id, user_id, COALESCE(course_id, 0));
CREATE INDEX IF NOT EXISTS commerce_grants_user_idx ON commerce_grants(user_id, expires_at);
CREATE TABLE IF NOT EXISTS commerce_provider_throttle (
  provider text PRIMARY KEY,
  last_request_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS commerce_events (
  id bigserial PRIMARY KEY,
  order_id uuid REFERENCES commerce_orders(id),
  actor_id uuid REFERENCES users(id),
  event_type text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
