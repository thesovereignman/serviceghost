# Archive superseded repos

**Keep:** `serviceghost` (canon) · `serviceghost-dev` (lab) · `ghostgrowth` (Line 2 fence)

**Archive (do not delete):** `prospecting-hub` · `service-ghost` · `prospecting`

Hardened README + `ARCHIVED.md` redirects are already merged on all three.

## Status (2026-08-12)

| Repo | README redirect | GitHub Archive |
|------|-----------------|----------------|
| prospecting-hub | ✅ PR #12 | ⬜ founder (bot/Cursor token = 403; Composio Enhanced Controls blocked PATCH) |
| service-ghost | ✅ PR #9 | ⬜ founder |
| prospecting | ✅ PR #2 | ⬜ founder |

## One-shot (your Mac, admin `gh`)

```bash
cd ~/path/to/serviceghost
chmod +x scripts/archive-superseded-repos.sh
./scripts/archive-superseded-repos.sh
```

Or:

```bash
gh repo archive thesovereignman/prospecting-hub -y
gh repo archive thesovereignman/service-ghost -y
gh repo archive thesovereignman/prospecting -y
```

Or GitHub UI: **Settings → Danger zone → Archive this repository** on each.

## After archive

- Optional: remove local clones of the three archived repos.
- Keep Omega SSD lead CSVs (never in git).
- Do **not** delete `serviceghost-dev` or `ghostgrowth`.
