# Company Brain / memory save — how it works

**Last save packaged:** 2026-08-02  

## In this cloud session

- SuperMemory MCP: **not connected**  
- Omega SSD (`/Volumes/Omega SSD`): **not mounted**  
- Save is written into **git staging** so Mac can apply it

## Surfaces updated

| Surface | Path |
|---------|------|
| Strategic registry | `docs/omega-venture/STRATEGIC-MEMORY.md` |
| Session rollup | `docs/omega-venture/SESSION_MEMORY.md` |
| Full handoff | `docs/SERVICE-GHOST-HANDOFF.md` |
| Venture Company Brain distill | `omega-staging/8. Service Ghost/04_Company-Brain/SG-STRATEGIC-SAVE-2026-08-02.md` |
| Company Brain drop | `omega-staging/00-COMPANY-BRAIN-DROPS/service-ghost/` |
| Apply script (Mac) | `omega-staging/APPLY-MEMORY-TO-OMEGA.sh` |

## On Mac (when Omega is connected)

```bash
cd /path/to/prospecting-hub   # or omega-staging parent
bash omega-staging/APPLY-MEMORY-TO-OMEGA.sh
```

That rsyncs into:

- `/Volumes/Omega SSD/8. Service Ghost/00_Vision/`  
- `/Volumes/Omega SSD/8. Service Ghost/04_Company-Brain/`  
- `/Volumes/Omega SSD/00-COMPANY-BRAIN/ventures/service-ghost/`  

## SuperMemory

When SuperMemory (or Composio memory) is authenticated in Cursor, ingest from `STRATEGIC-MEMORY.md` + `SG-STRATEGIC-SAVE-2026-08-02.md` — do not replace the registry.
