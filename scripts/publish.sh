#!/usr/bin/env bash
set -euo pipefail
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add -- assets/generated config/public.json README.md preview/index.html
if git diff --cached --quiet; then
  exit 0
fi
git commit -m 'Refresh verified public profile graphics'
for attempt in 1 2 3; do
  git fetch origin main
  if ! git rebase origin/main; then
    git rebase --abort
    exit 1
  fi
  npm run validate
  if git push origin HEAD:main; then
    exit 0
  fi
  sleep "$((attempt * 2))"
done
exit 1

