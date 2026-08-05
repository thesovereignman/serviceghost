# Omega sync — deepen the SDR packet from company brain

This cloud agent **cannot** read `/Volumes/Omega SSD` on your Mac.  
To let agents dig VISION / SETTER-KIT / 100M skills / Leads strategy, sync these folders into the repo (or attach them in chat).

## Minimum sync (SDR packet depth)

Copy into `docs/omega-sync/` (gitignored if secrets — or a private submodule):

```bash
# On your Mac (Omega mounted):
ROOT="/Volumes/Omega SSD"
DEST="/path/to/prospecting-hub/docs/omega-sync"

mkdir -p "$DEST"
rsync -a "$ROOT/8. Service Ghost/00_Vision/" "$DEST/vision/"
rsync -a "$ROOT/8. Service Ghost/01_Leads/" "$DEST/leads-kit/"
rsync -a "$ROOT/8. Service Ghost/05_Plans/" "$DEST/plans/"
rsync -a "$ROOT/00-COMPANY-BRAIN/skills/100m-brain/" "$DEST/skills/100m-brain/"
rsync -a "$ROOT/00-COMPANY-BRAIN/skills/inbound-closer/" "$DEST/skills/inbound-closer/" 2>/dev/null || true
rsync -a "$ROOT/00-COMPANY-BRAIN/frameworks/" "$DEST/frameworks/"
rsync -a "$ROOT/Leads/00_Strategy/" "$DEST/leads-strategy/" \
  --exclude '*.csv'   # keep big dial CSVs local unless needed
```

Optional (founder story / brand):

```bash
rsync -a "$ROOT/6. Jason Rashidnia Brand/" "$DEST/jason-brand/"
```

Then tell the agent: **“Omega synced under docs/omega-sync — deepen ONBOARDING-PACKET.”**

## Highest-value files for SDR onboarding

| Omega path | Why |
|------------|-----|
| `8. Service Ghost/00_Vision/VISION.md` | Founder vision language |
| `8. Service Ghost/00_Vision/GRAND-SLAM-OFFER.md` | Offer lock |
| `8. Service Ghost/01_Leads/SETTER-KIT.md` | Dial scripts / setter SOP |
| `8. Service Ghost/05_Plans/REVENUE-NOW.md` | Ops sequence |
| `8. Service Ghost/05_Plans/FUNNEL-COPY-AND-LOOPS.md` | Funnel + loops |
| `8. Service Ghost/05_Plans/100M-OFFER-WORKSHEETS.md` | 100M worksheets |
| `00-COMPANY-BRAIN/skills/100m-brain/SKILL.md` | Offers/Leads/Money Models |
| `00-COMPANY-BRAIN/frameworks/Alex-Hormozi-Framework.md` | Operator rules |
| `00-COMPANY-BRAIN/skills/inbound-closer/` + NEPQ | Call craft |
| `Leads/00_Strategy/GTM_50K_SERVICEGHOST.md` | $50k path |
| `Leads/00_Strategy/enrichment/DUAL_OFFER_PLAYBOOK.md` | Offer routing |

## Already usable without sync

Repo canon is enough for Day 1:

- `docs/sdr/ONBOARDING-PACKET.md` ← **give this to the SDR**
- `docs/sdr/PLAYBOOK.md` · `ONBOARDING.md` · `FOUNDER-PREP.md`
- `docs/SERVICE-GHOST-HANDOFF.md`
- `docs/canvases/service-ghost-ops.canvas.tsx`
