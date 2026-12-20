# ArchMorph — Final Submission Brief

**Notebook:** Overcoming Complexity in Early Home Design
**Tracks:** Track 1 (`chillsodealwayd`) + Track 2 (`Bloom`)
**Issues Covered:** `#1`, `#2`, `#3`, `#4`, `#5`, `#6`, `#10`, `#13`, `#14`
**Status:** Compiled and verified for submission

---

## 1. The Problem

Prospective homeowners and non-professional designers want to explore a family home concept before hiring a licensed architect. They usually fall into one of two traps:

- **Professional BIM/CAD tools** (Revit, ArchiCAD, Chief Architect) are built for trained practitioners. They coordinate permit sets, energy modeling, and fabrication detail, but the baseline learning curve is measured in weeks and the workflow is overkill for a one-off early concept.
- **Consumer 3D apps and 2D drafting tools** are fast, but they lack architectural validation. Users can draw overlapping rooms, disconnected circulation, invalid stairs, or doors outside a host wall without any warning.

ArchMorph targets the gap between those extremes: fast enough for early exploration, constrained by the same geometric and habitability rules a professional would apply.

---

## 2. Track 1 — Problem Statement & ArchMorph Evidence

Full brief: [`track-1-problem-and-archmorph-evidence.md`](./track-1-problem-and-archmorph-evidence.md)

Track 1 defines the target audience, the early failure modes, and the automated mechanisms that address them:

| Failure mode | ArchMorph mechanism |
| :--- | :--- |
| Wall slivers and misaligned room edges | Automatic edge alignment (`alignEdges`) within tolerance. |
| Overlapping rooms, disconnected rooms, invalid openings | Operation-level overlap prevention and canonical validation before commit. |
| Stair pitch, landing, and headroom errors | Explicit landing and 2.0 m headroom validation. |
| Setback, daylight, ventilation, corridor, and egress violations | Automated habitability reviews and live site metrics. |
| 2D-only spatial comprehension gap | Canonical 2D / 3D Orbit / Walk Mode synchronization. |

Primary evidence: the supplied problem-definition screenshot (`Screenshot 2026-12-18 182625.png`), the ArchMorph Devpost entry, the ArchMorph Studio, the Boardify showcase, and the Home Planner staircase guide.

---

## 3. Track 2 — Tooling Landscape & Remaining Certification Boundaries

Full brief: [`track-2-tooling-gaps-and-limitations.md`](./track-2-tooling-gaps-and-limitations.md)

Track 2 explains the historical split between professional BIM/CAD and consumer 3D/2D tools, the residential visualization and coordination gap, and the four areas where automated concept tools stop:

1. **Official BIM authoring** — no coordinated, professionally authored BIM model or permit set.
2. **Structural engineering** — no load-path or member-sizing calculations; the U.S. HUD *Residential Structural Design Guide* is the reference for the engineering a licensed professional must perform.
3. **Energy certification** — no LEED, ENERGY STAR, or Passive House documentation.
4. **Permit review** — no replacement for local building-office review or code sign-off.

The change-order context is explicit: mid-construction change orders commonly cost **$2,000–$8,000**, versus roughly **$200** for an early model revision. ArchMorph prevents the underlying drift by deriving 2D, 3D, walk mode, metrics, diagnostics, and exports from one canonical model.

Primary evidence: the supplied tooling-landscape screenshot (`Screenshot 2026-12-18 182638.png`), BluEntCAD's BIM for residential construction article, and the U.S. HUD structural design guide.

---

## 4. Unified Product Evidence

| Capability | Implementation | User-facing result |
| :--- | :--- | :--- |
| Single canonical model | `src/state/canonicalProjectStore.ts`, `src/state/useCanonicalProject.ts` | 2D, 3D, walk mode, metrics, diagnostics, and exports cannot drift apart. |
| Typed WebMCP tools | `src/tools/architecturalToolRouter.ts` | 57 typed operations across Inspect (12), Design (12), Measure (10), Validate (13), and Export (10). |
| 3D Orbit & Walk Mode | `src/components/bloom/Orbit3DView.tsx`, `WalkModeView.tsx` | Multi-floor cutaway, starter interiors, lighting, stair transitions, and eye-level navigation. |
| Deeper diagnostics | `src/validation/habitabilityEngine.ts`, `src/components/bloom/InspectorDiagnostics.tsx` | Daylighting, cross-ventilation, privacy zoning, accessibility, and climate orientation badges with remediation hints. |
| Advisory boundary UI | `src/components/bloom/AdvisoryBoundaryNotice.tsx`, `src/export/advisory.ts` | Persistent notice and stamped exports covering all four non-certification boundaries. |
| Architect handoff | `src/export/` | Advisory-stamped SVG, canonical JSON, DXF + BIM metadata, schedules, manifest, and one-click bundle. |
| Safety net | `src/tests/bloom.test.ts`, `src/tests/chillsodealwayd.test.ts` | 14 tests covering geometry, diagnostics, exporters, canonical store, and tool router. |

---

## 5. Source Verification

| Source | Used for | Verification |
| :--- | :--- | :--- |
| `Screenshot 2026-12-18 182625.png` (supplied in issue #1) | Problem definition, target audience, early failure modes | Cited in Track 1. |
| `Screenshot 2026-12-18 182638.png` (supplied in issue #2) | Historical tooling landscape, remaining gaps | Cited in Track 2. |
| [ArchMorph \| Devpost](https://devpost.com/software/archmorph) | Product framing, canonical 2D/3D/walk mode, typed tools | Linked in Track 1, Track 2, and this brief. |
| [ArchMorph Studio](https://archmorph-studio.musfk.chatgpt.site/) | Product surface, 57/63 operation references | Linked in Track 1 and Track 2. |
| [Boardify Showcase](https://www.boardify.live/showcase) | ArchMorph & Sukoon House 3D cutaway evidence | Linked in Track 1 and Track 2. |
| [BluEntCAD — BIM for Residential Construction](https://www.bluentcad.com/blog/bim-for-residential-construction) | 2D visualization gap, BIM coordination context | Linked in Track 2 and this brief. |
| [U.S. HUD — Residential Structural Design Guide, 2nd Ed.](https://www.huduser.gov/publications/pdf/residential.pdf) | Structural engineering boundary | Linked in Track 2 and this brief. |
| [Home Planner Staircase Guide](https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home) | 2.0 m headroom reference | Linked in Track 1. |

No source is used to claim professional certification, stamped engineering, or permit approval.

---

## 6. Acceptance Criteria Verification

### Issue #4 — Joint submission package

- [x] Track 1 and Track 2 deliverables are complete and separated by ownership; this brief is the only joint synthesis.
- [x] Primary web/PDF sources and supplied screenshots are cited in the two track briefs and in the table above.
- [x] Final submission brief compiled and verified.

### Issue #2 — Tooling landscape

- [x] Professional BIM/CAD capabilities contrasted with consumer 3D app limitations.
- [x] Residential industry context covers the visualization gap, late-change costs, and where full BIM is overkill.
- [x] All four non-covered areas are listed with source grounding.

### Issue #5 / #14 — Canonical backend and exports

- [x] Typed tool schemas cover Inspect, Design, Measure, Validate, and Export.
- [x] Mutations run through the canonical store and the shared validation engine; invalid geometry is rejected atomically.
- [x] SVG, JSON, and CAD/BIM handoff payloads include explicit non-certification metadata.
- [x] Exporter and store safety tests cover invalid and non-finite geometry.

### Issue #6 / #13 — 3D, walk mode, and boundary UI

- [x] 3D Orbit cutaway and Walk Mode read live from the canonical model.
- [x] Multi-floor stair transitions, starter interiors, and lighting are rendered.
- [x] Inspector shows all five deeper diagnostic categories beside the advisory boundary notice.
- [x] No edits to chillsodealwayd's Intake UI or 2D Floor Plan components.

### Issue #10 — Deeper diagnostics and structured export

- [x] Actionable badges for daylighting, cross-ventilation, privacy zoning, accessibility clearances, and climate orientation.
- [x] Visible advisory boundary notice.
- [x] Clean SVG, JSON, and CAD/BIM exports from the canonical model.
- [x] Unit/validation tests cover invalid geometry and exporter safety.

---

## 7. Verification Commands

```bash
npm test        # 14/14 passing
npm run lint    # tsc --noEmit, clean
npm run build   # Vite production build, clean
```

The implementation lives in the Bloom-owned modules (`src/state/`, `src/tools/`, `src/export/`, `src/components/bloom/`) and the shared contracts/validation/generator modules are consumed without modification.
