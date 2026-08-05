# Brand — Service Ghost

## CANON (new branding guidelines)

**Source of truth (Mac / Omega SSD):**

```
/Volumes/Omega SSD/8. Service Ghost/02_Brand/Service Ghost Branding/
```

All logos, visual system, color/type, and brand imagery rules live there.  
Agents and designers: treat that folder as **brand CANON**. Do not invent a parallel system from HOT UI tokens alone.

### Sync into this staging tree (on Mac)

```bash
SRC="/Volumes/Omega SSD/8. Service Ghost/02_Brand/Service Ghost Branding"
DEST="$(dirname "$0")/Service Ghost Branding"   # this 02_Brand folder
# or from venture root:
# rsync -a --delete "$SRC/" "02_Brand/Service Ghost Branding/"
```

Until synced into git/`omega-staging`, cloud agents **cannot** open the guidelines — only the path pointer.

---

## Legacy / archive (not primary)

| Path | Role |
|------|------|
| `spectral/` | Older spectral brand drop (migrate leftover) |
| `archive/` | Defunct logos / old assets |

Working product UI may still use HOT `--sg-*` tokens until P2 site/brand match lands those guidelines on serviceghost.ai. **Guidelines folder wins** when they conflict.

---

## Related

- Vision / offer: `../00_Vision/VISION.md`  
- Full handoff (HOT repo): `docs/SERVICE-GHOST-HANDOFF.md`  
- Imagery brief should follow **Service Ghost Branding/** + ICP (money trades), not generic AI SaaS  
