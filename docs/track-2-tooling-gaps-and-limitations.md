# Track 2: Historical Tooling Landscape, Market Gaps & Certification Boundaries

**Owner:** `Bloom`
**Issues Covered:** `#2` (Tooling Landscape & Remaining Gaps), `#10` (Deeper Diagnostics & Structured Export), `#5` / `#6` / `#13` / `#14` (implementation)
**Notebook:** Overcoming Complexity in Early Home Design

---

## 1. The Historical Split in Residential Design Software

Residential design tooling has historically been split between two extremes, and neither extreme serves a non-professional who wants to explore an early home concept.

### Professional BIM / CAD applications

Tools such as **Autodesk Revit**, **Graphisoft ArchiCAD**, and **Chief Architect** are built for trained practitioners. They coordinate permit sets, support energy modeling workflows (Revit Insight, OpenStudio, Ladybug Tools for LEED / ENERGY STAR / Passive House studies), and carry fabrication and prefabrication detail. That capability comes with a steep learning curve: teams commonly report several weeks just to establish a baseline firm workflow, before any design work starts.

These tools are the right destination for a construction-ready project, but they are overkill for a homeowner testing room adjacencies, circulation, and daylight on a single plot.

### Consumer 3D apps and 2D drafting tools

At the other extreme, **SketchUp-style massing tools**, consumer room planners, and generic 2D drawing tools make it easy to place rooms or draw a plan quickly. What they lack is architectural validation. A user can draw an overlapping room, a disconnected bedroom, an invalid stair, or a door outside its host wall without any warning.

The result is the gap ArchMorph targets: fast enough for early exploration, but constrained by the same geometric and habitability rules a professional would apply.

---

## 2. The Visualization and Coordination Gap

Two failures recur in residential projects:

1. **The 2D visualization gap.** Homeowners often cannot read a flat floor plan until walls are built. BluEntCAD's discussion of BIM for residential construction highlights how clients struggle to visualize flat 2D drawings, and how 3D coordination reduces that ambiguity. ArchMorph closes this gap with a live 3D orbit cutaway and a first-person walk mode driven by the same canonical model as the 2D plan.
2. **Uncoordinated revision drift.** When plan changes are not propagated across drawings and sheets, late changes become expensive. The research context for this track reports mid-construction change orders in the **$2,000–$8,000** range versus roughly **$200** for an early model revision. ArchMorph prevents drift structurally: 2D, 3D, walk mode, metrics, diagnostics, and exports all read from one canonical project model, and invalid mutations are rejected atomically.

---

## 3. Where Automated Concept Tools Stop

ArchMorph automates early concept checks, but automated checks are not professional certification. The product surfaces this boundary persistently in the UI and stamps every export with advisory metadata. The four explicitly non-covered areas are:

| Boundary | What ArchMorph does not do | Why it matters |
| :--- | :--- | :--- |
| **Official BIM authoring** | It does not produce a coordinated, professionally authored BIM model or permit set. | BIM authoring carries professional responsibility for coordination and documentation. |
| **Structural engineering** | It does not verify load paths, member sizing, or floating-stair wall loads. The U.S. HUD *Residential Structural Design Guide* is the reference for the calculations a licensed engineer must perform. | Structural safety requires licensed engineering judgement and stamped calculations. |
| **Energy certification** | It does not produce LEED, ENERGY STAR, or Passive House documentation. | Certification requires calibrated energy modeling and third-party review. |
| **Permit review** | It does not replace a local building office review or code sign-off. | Permit approval is a regulatory act by the local authority. |

These boundaries are shown in the **Advisory Boundary Notice** beside the inspector diagnostics, included in the SVG title block, embedded in the JSON export, and repeated in the CAD/BIM handoff metadata as `nonCertification`.

---

## 4. What Track 2 Adds to ArchMorph

### Deeper diagnostics (issue #10)

The inspector now renders actionable badges for five deeper categories, each with severity, detail, and remediation:

- **Deeper daylighting** — estimated glazing-to-floor aperture ratio with a 10% target.
- **Cross-ventilation** — dual-aspect operable openings on living and sleeping spaces.
- **Privacy zoning** — buffering between public social zones and private rooms.
- **Accessibility clearances** — 1.05 m corridor and 0.90 m entry-door targets.
- **Climate orientation** — climate-specific guidance for glazing and massing.

### Structured architect handoff (issues #10, #14)

Every export is generated from the canonical model through `src/export/`:

- **SVG** — advisory-stamped, per-level floor plan with plot, setbacks, rooms, openings, and stair hatching.
- **JSON** — canonical schema (`archmorph.canonical-export/v1`) with the full model, metrics, diagnostics grouped by category, and advisory metadata.
- **CAD/BIM** — ASCII DXF drawing plus structured BIM metadata (`archmorph.bim-handoff/v1`) covering levels, spaces, walls, openings, stairs, units, and non-certification boundaries.

### Canonical state and typed tools (issues #5, #14)

`src/state/canonicalProjectStore.ts` is the single source of truth. `src/tools/architecturalToolRouter.ts` exposes **57 typed operations** across Inspect (12), Design (12), Measure (10), Validate (13), and Export (10). Design operations commit through the store, so an invalid mutation never replaces the last valid model.

### 3D and walk experience (issues #6, #13)

The 3D orbit renders extruded multi-floor geometry with cutaway, starter furniture, ceiling lights, and stair transitions. Walk mode provides an eye-level first-person view with adjacent-room navigation and stair transitions, all derived from the same canonical rooms.

---

## 5. Acceptance Criteria Mapping

| Issue #2 acceptance criterion | Evidence |
| :--- | :--- |
| Contrasts professional BIM/CAD capabilities against consumer 3D app limitations. | Sections 1 and 2 above. |
| Incorporates residential industry context (visualization gap, cost of late changes, where full BIM is overkill). | Section 2 and the BluEntCAD reference. |
| Clearly lists all four non-covered areas with source grounding. | Section 3 table and HUD / BluEntCAD references. |

| Issue #10 acceptance criterion | Evidence |
| :--- | :--- |
| Inspector displays actionable diagnostic badges for all five categories. | `src/components/bloom/InspectorDiagnostics.tsx`; `src/validation/habitabilityEngine.ts`. |
| Visible advisory boundary notice alongside diagnostics. | `src/components/bloom/AdvisoryBoundaryNotice.tsx`; `src/export/advisory.ts`. |
| SVG, JSON, and CAD/BIM exports generate cleanly from the canonical model. | `src/export/svgExporter.ts`, `src/export/jsonExporter.ts`, `src/export/cadBimExporter.ts`; `npm test`. |
| Unit/validation tests verify diagnostics and exports handle invalid geometry safely. | `src/tests/bloom.test.ts` (invalid rooms, orphan openings/stairs, non-finite geometry, atomic rejection). |

---

## 6. Sources

- **BluEntCAD — BIM for Residential Construction** — https://www.bluentcad.com/blog/bim-for-residential-construction
- **U.S. HUD — Residential Structural Design Guide, 2nd Ed.** — https://www.huduser.gov/publications/pdf/residential.pdf
- **ArchMorph | Devpost** — https://devpost.com/software/archmorph
- **ArchMorph Studio** — https://archmorph-studio.musfk.chatgpt.site/
- **Boardify Showcase** — https://www.boardify.live/showcase
