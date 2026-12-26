[CmdletBinding()]
param(
  [string]$Server = "root@204.168.229.130",
  [string]$Branch = "sarmad/initial-publish",
  [string]$CommitMessage = "deploy Sarmad update",
  [switch]$AllowOutsideWindow
)

$ErrorActionPreference = "Stop"
$RepoRoot = $PSScriptRoot
$ArchivePath = $null
$RemoteScriptUpload = $null

function Step([string]$Message) {
  Write-Host ""
  Write-Host "==> $Message" -ForegroundColor Cyan
}

function Assert-NativeSuccess([string]$Operation) {
  if ($LASTEXITCODE -ne 0) {
    throw "$Operation failed with exit code $LASTEXITCODE. Deployment was not confirmed."
  }
}

function Test-SensitivePath([string]$Path) {
  $normalized = $Path.Replace("\", "/").Trim('"')
  # Only these reviewed migration files may be committed as SQL.
  if ($normalized -in @("scripts/sql/add-blogger-role.sql", "docs/migrations/20261224_commerce.sql")) {
    return $false
  }
  if ($normalized -match '(^|/)\.env(?:\.[^/]*)?$' -and
      $normalized -notmatch '(^|/)\.env(?:\.sarmad)?\.example$') {
    return $true
  }
  return $normalized -match '\.(dump(?:\.gz)?|sql(?:\.gz)?|pem|key|p12|pfx|crt)$'
}

try {
  Set-Location $RepoRoot

  $eat = [TimeZoneInfo]::ConvertTime(
    [DateTimeOffset]::Now,
    [TimeZoneInfo]::FindSystemTimeZoneById("E. Africa Standard Time")
  )
  if (-not $AllowOutsideWindow -and ($eat.Hour -lt 2 -or $eat.Hour -ge 4)) {
    throw "Deployments are scheduled for 2:00-4:00 a.m. EAT. Re-run with -AllowOutsideWindow only for an intentional exception."
  }

  $currentBranch = (git branch --show-current).Trim()
  Assert-NativeSuccess "Reading current Git branch"
  if ($currentBranch -ne $Branch) {
    throw "Expected branch '$Branch' but found '$currentBranch'. Switch branches before deploying."
  }

  $trackedSensitive = @(git ls-files -- .env.local .env.sarmad sarmad.dump sarmaddb.sql)
  Assert-NativeSuccess "Checking tracked secrets and database exports"
  if ($trackedSensitive.Count -gt 0) {
    throw "Sensitive/local files are tracked by Git: $($trackedSensitive -join ', '). Remove them from the repository before deployment."
  }

  $remoteScript = Join-Path $RepoRoot "scripts\sarmad-deploy-remote.sh"
  if (-not (Test-Path -LiteralPath $remoteScript)) {
    throw "Missing server deployment helper: $remoteScript"
  }

  $changeLines = @(git status --short --untracked-files=all)
  Assert-NativeSuccess "Listing pending project changes"
  if ($changeLines.Count -gt 0) {
    Write-Host "Files to include in this Sarmad commit:"
    $changeLines | ForEach-Object { Write-Host "  $_" }
    $candidatePaths = foreach ($line in $changeLines) {
      if ($line.Length -ge 4) {
        $path = $line.Substring(3).Trim()
        if ($path.Contains(" -> ")) { $path = $path.Split(" -> ")[-1].Trim() }
        $path.Trim('"')
      }
    }
    $blockedPaths = @($candidatePaths | Where-Object { Test-SensitivePath $_ })
    if ($blockedPaths.Count -gt 0) {
      throw "Sensitive-looking files are pending and will not be committed: $($blockedPaths -join ', ')"
    }
  } else {
    Write-Host "No uncommitted files; the current branch commit will be pushed and deployed."
  }

  $confirmation = Read-Host "This stages/commits project changes (if any), pushes, and deploys Sarmad only. Type DEPLOY to continue"
  if ($confirmation -cne "DEPLOY") {
    throw "Deployment cancelled."
  }

  Step "Validating Sarmad locally"
  npm ci
  Assert-NativeSuccess "npm ci"
  npm run build
  Assert-NativeSuccess "Local production build"

  Step "Staging and committing Sarmad changes"
  git add -A
  Assert-NativeSuccess "Staging project changes"
  $stagedFiles = @(git diff --cached --name-only)
  Assert-NativeSuccess "Checking staged changes"
  $blockedStaged = @($stagedFiles | Where-Object { Test-SensitivePath $_ })
  if ($blockedStaged.Count -gt 0) {
    throw "Sensitive-looking staged files detected; refusing to commit: $($blockedStaged -join ', ')"
  }
  if ($stagedFiles.Count -gt 0) {
    git commit -m $CommitMessage
    Assert-NativeSuccess "Creating Sarmad commit"
  } else {
    Write-Host "No new changes to commit."
  }
  $remainingChanges = @(git status --porcelain --untracked-files=all)
  Assert-NativeSuccess "Verifying committed worktree"
  if ($remainingChanges.Count -gt 0) {
    throw "The worktree changed during deployment preparation. Nothing was pushed or deployed."
  }

  Step "Pushing committed Sarmad branch"
  git push origin $Branch
  Assert-NativeSuccess "git push"

  $commit = (git rev-parse --short=12 HEAD).Trim()
  Assert-NativeSuccess "Reading deployment commit"
  $archiveName = "sarmad-$commit.tar.gz"
  $ArchivePath = Join-Path $env:TEMP $archiveName
  if (Test-Path -LiteralPath $ArchivePath) {
    Remove-Item -LiteralPath $ArchivePath -Force
  }

  Step "Packaging tracked source only"
  git archive --format=tar.gz --output=$ArchivePath HEAD
  Assert-NativeSuccess "Creating source archive"
  $entries = @(tar -tzf $ArchivePath)
  Assert-NativeSuccess "Inspecting source archive"
  $sensitiveEntries = @($entries | Where-Object { $_ -match '(^|/)(\.env\.local|\.env\.sarmad|sarmad\.dump|sarmaddb\.sql)$' })
  if ($sensitiveEntries.Count -gt 0) {
    throw "Archive contains local secrets or database exports: $($sensitiveEntries -join ', ')"
  }

  Step "Uploading Sarmad source and deploy helper"
  scp $ArchivePath "${Server}:/tmp/$archiveName"
  Assert-NativeSuccess "Uploading source archive"
  $RemoteScriptUpload = Join-Path $env:TEMP "sarmad-deploy-remote-$commit.sh"
  $remoteScriptContent = [System.IO.File]::ReadAllText($remoteScript).Replace("`r`n", "`n").Replace("`r", "`n")
  [System.IO.File]::WriteAllText($RemoteScriptUpload, $remoteScriptContent, [System.Text.UTF8Encoding]::new($false))
  scp $RemoteScriptUpload "${Server}:/tmp/sarmad-deploy-remote.sh"
  Assert-NativeSuccess "Uploading server helper"

  Step "Running guarded Sarmad deployment"
  ssh $Server "chmod 700 /tmp/sarmad-deploy-remote.sh && bash /tmp/sarmad-deploy-remote.sh '$commit' '$archiveName'"
  Assert-NativeSuccess "Remote Sarmad deployment"

  Step "Deployment succeeded"
  Write-Host "Commit: $commit"
  Write-Host "Site: https://sarmad.so"
}
finally {
  if ($ArchivePath -and (Test-Path -LiteralPath $ArchivePath)) {
    Remove-Item -LiteralPath $ArchivePath -Force -ErrorAction SilentlyContinue
  }
  if ($RemoteScriptUpload -and (Test-Path -LiteralPath $RemoteScriptUpload)) {
    Remove-Item -LiteralPath $RemoteScriptUpload -Force -ErrorAction SilentlyContinue
  }
  Set-Location $RepoRoot
}
