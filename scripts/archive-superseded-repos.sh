#!/usr/bin/env bash
# Archive superseded Service Ghost repos (founder machine — needs admin gh auth).
# Cloud / Cursor bot tokens get 403 on archiveRepository.
set -euo pipefail

REPOS=(
  thesovereignman/prospecting-hub
  thesovereignman/service-ghost
  thesovereignman/prospecting
)

KEEP=(
  thesovereignman/serviceghost
  thesovereignman/serviceghost-dev
  thesovereignman/ghostgrowth
)

echo "Will ARCHIVE (not delete):"
printf '  - %s\n' "${REPOS[@]}"
echo
echo "Will KEEP:"
printf '  - %s\n' "${KEEP[@]}"
echo

if ! gh auth status >/dev/null 2>&1; then
  echo "Run: gh auth login  (as a user with admin on these repos)"
  exit 1
fi

read -r -p "Type ARCHIVE to confirm: " confirm
if [[ "$confirm" != "ARCHIVE" ]]; then
  echo "Aborted."
  exit 1
fi

for r in "${REPOS[@]}"; do
  echo "Archiving $r ..."
  gh repo archive "$r" -y
  gh api "repos/$r" --jq '"\(.name): archived=\(.archived)"'
done

echo
echo "Done. Canon remains: thesovereignman/serviceghost → serviceghost.ai"
echo "Do NOT delete archived repos unless you are sure you never need history."
