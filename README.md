# ArchMorph

**Human + Agent Early Home Design Studio & Canonical Architecture Workspace**  
Repository: [`alwaysalearner1234/ArchMorph`](https://github.com/alwaysalearner1234/ArchMorph)

ArchMorph is a browser-based architectural planning studio built around a **single canonical project model**. Floor Plan (2D) editing, 3D Orbit, first-person Walk Mode, live site envelope metrics (FAR, plot coverage), geometry & staircase validation, deeper habitability/climate diagnostics, structured Starting-Design Generation, and SVG / JSON / CAD-BIM architect handoff exports all read from and write to the same strongly typed `CanonicalProjectModel` contract—rejecting invalid geometry atomically before state can be corrupted.

---

## Key Features (Implemented · `Bloom` Track)

- **3D Orbit & Live Cutaway Walkthrough (`Orbit3DView`)**
  - Multi-floor extruded geometry, orbit rotation, cutaway levels, starter furniture, ceiling lights, and stair transition annotations.
- **First-Person Walk Mode (`WalkModeView`)**
  - Eye-level 1.60 m view with adjacent-room navigation, opening visualization, and stair transitions.
- **Inspector Diagnostic Badges (`InspectorDiagnostics`)**
  - Actionable badges and remediation hints for deeper daylighting, cross-ventilation, privacy zoning, accessibility clearances, and climate orientation.
- **Advisory Boundary Notice (`AdvisoryBoundaryNotice`)**
  - Persistent notice that automated checks do not replace official BIM authoring, structural engineering, energy certification, or permit review.
- **Structured Architect Handoff (`src/export/`)**
  - Advisory-stamped **SVG** floor plans, canonical **JSON** exports, **DXF + BIM metadata** handoff, validation reports, schedules, and a one-click architect bundle.
- **Canonical Store & 57 Typed Tools (`src/state/`, `src/tools/`)**
  - Single canonical project store with atomic validation guards and a typed WebMCP router covering Inspect (12), Design (12), Measure (10), Validate (13), and Export (10) operations.
- **Track 2 Research Brief (`docs/track-2-tooling-gaps-and-limitations.md`)**
  - Historical tooling landscape, market gaps, change-order context, and the four remaining certification boundaries.
- **Joint Submission Brief (`docs/final-submission-brief.md`)**
  - Unified Track 1 + Track 2 narrative, source-verification table, and acceptance-criteria checklist for the complete submission package.

## Key Features (Implemented · `chillsodealwayd` Track)

- **2D Floor Plan Studio (`ChillsodealwaydStudioView`, `FloorPlan2DCanvas`)**
  - Interactive multi-floor SVG 2D canvas with plot setback envelopes, room polygons, compass orientation, door/window/egress openings, and staircase geometry.
  - Direct room selection, nudging, resizing, floor switching, and live sliver injection + snapping demo.
- **Live Site & Envelope Metrics HUD (`SiteMetricsHud`)**
  - Real-time calculation of Plot Area, Gross Covered Area, Total Floor Area, Plot Coverage %, Floor Area Ratio (FAR), model version, and validation pass/warning/error counts.
- **Starting-Design Generator (`StartingDesignIntake`, `startingDesignGenerator`)**
  - Structured 6+ parameter intake (**family size**, **plot width & depth**, **lifestyle mode**, **privacy preference**, **climate zone**, **budget tier**, and **floors**) with an ordered Inspect → Design → Measure/Validate step feed.
  - Atomic validation guard: impossible plots or invalid layouts are rejected cleanly while preserving the last valid `CanonicalProjectModel`.
- **Geometry Alignment & Habitability Engine (`edgeAlignment`, `habitabilityEngine`)**
  - **`alignEdges`**: Snaps small wall slivers within `0.25m` tolerance while avoiding unrequested distortions.
  - **`detectRoomOverlaps` & `validatePlotSetbacks`**: Catches intersecting rooms on the same floor and front/side/rear setback breaches.
  - **`validateStaircases`**: Enforces riser/tread ergonomics, bottom/top landings, and `>= 2.0m` headroom clearance.
  - **`evaluateDeeperDiagnostics`**: Evaluates daylighting, cross-ventilation, privacy zoning, accessibility clearances (`>= 1.0m` corridor / `>= 0.85m` door), and climate orientation.
- **Submission & Two-Track Coordination Workspace**
  - Pre-configured GitHub issue launcher, duplicate detector, FE/BE zero-collision work division tracker, and 3-day submission schedule.
  - Completed research package: Track 1 brief (`docs/track-1-problem-and-archmorph-evidence.md`), Track 2 brief (`docs/track-2-tooling-gaps-and-limitations.md`), and joint submission brief (`docs/final-submission-brief.md`).

---

## Implementation Status

All tracked issues are closed. The repository has **0 open issues**.

| Issue | Track | Delivered | Status |
| :--- | :--- | :--- | :--- |
| #1 | Track 1 | Problem statement, target audience, and failure-mode evidence | Closed |
| #2 | Track 2 | Tooling landscape, market gaps, and certification boundaries | Closed |
| #3 | Track 1 | Canonical 2D floor plan canvas and room editing | Closed |
| #4 | Joint | Two-track research briefs and final submission brief | Closed |
| #5 | Track 2 | Canonical state, 57 typed tools, and export pipeline | Closed |
| #6 | Track 2 | 3D Orbit, Walk Mode, and certification boundary UI | Closed |
| #7 | Track 1 | Geometry alignment, staircase, and habitability validation | Closed |
| #8 | Track 1 | 2D/3D/walk frontend surfaces | Closed |
| #9 | Track 1 | Prompt-to-canonical-model generator and multi-floor support | Closed |
| #10 | Track 2 | Deeper diagnostics and structured architect export | Closed |
| #11 | Track 1 | 6-parameter starting-design intake | Closed |
| #12 | Track 1 | Generator backend and atomic rejection | Closed |
| #13 | Track 2 | Multi-floor 3D/walk, starter interiors, badges, and boundary UI | Closed |
| #14 | Track 2 | Shared canonical contract, WebMCP wiring, and handoff exports | Closed |

## Canonical Data Flow

```text
Starting-Design Generator
        │
        ▼
canonicalProjectStore.commit()  ── rejects invalid geometry atomically
        │
        ├── 2D Floor Plan (chillsodealwayd)
        ├── 3D Orbit / Walk Mode (Bloom)
        ├── Inspector Diagnostics + Advisory Boundary (Bloom)
        └── Export Pipeline (Bloom)
              ├── SVG floor plans
              ├── Canonical JSON
              ├── DXF + BIM handoff metadata
              └── Validation reports / schedules / manifest
```

Every surface reads the same model. No surface keeps a second copy, so a change accepted by the store appears everywhere without sheet drift.

---

## Zero-Collision Team Split

| Track / Owner | Scope & Responsibilities | Repository Modules |
| :--- | :--- | :--- |
| **Track 1 · `chillsodealwayd`** | 2D Floor Plan Canvas, Live Metrics HUD, Starting-Design Intake & Generator, Geometry Alignment, Staircase & Habitability Validation, Deeper Diagnostic Evaluators, Unit Tests, Track 1 Research Doc | `src/contracts/`, `src/geometry/`, `src/validation/`, `src/generator/`, `src/components/chillsodealwayd/`, `src/tests/`, `docs/track-1-problem-and-archmorph-evidence.md` |
| **Track 2 · `Bloom`** | 3D Orbit & Walk Mode, Starter Interiors, Inspector Diagnostic Badges & Advisory Boundary UI, Structured Exports (`SVG` / `JSON` / CAD-BIM handoff), Canonical Store, 57 typed tools, Track 2 Tooling Gaps Doc | `src/components/bloom/`, `src/state/`, `src/tools/`, `src/export/`, `docs/track-2-tooling-gaps-and-limitations.md` |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Canonical State & Validation:** Pure TypeScript domain modules (`src/contracts`, `src/geometry`, `src/validation`, `src/generator`, `src/state`, `src/tools`, `src/export`)
- **Testing:** Node/TSX native test runner (`tsx --test`)

---

## Project Structure

```text
├── docs/
│   ├── track-1-problem-and-archmorph-evidence.md   # Track 1 problem statement & solution mapping (#1)
│   ├── track-2-tooling-gaps-and-limitations.md     # Track 2 tooling landscape & certification boundaries (#2)
│   └── final-submission-brief.md                   # Joint 2-track submission brief & source verification (#4)
├── src/
│   ├── contracts/
│   │   └── canonicalModel.ts                       # Shared canonical schema & diagnostic types
│   ├── geometry/
│   │   └── edgeAlignment.ts                        # Edge snapping, overlaps, setbacks, openings
│   ├── validation/
│   │   └── habitabilityEngine.ts                   # Site metrics, staircase & deeper diagnostics
│   ├── generator/
│   │   └── startingDesignGenerator.ts              # Constraint-checked prompt-to-model generator
│   ├── state/
│   │   ├── canonicalProjectStore.ts                # Single canonical store & atomic commits (#5, #14)
│   │   └── useCanonicalProject.ts                  # React subscription hook
│   ├── tools/
│   │   └── architecturalToolRouter.ts              # 57 typed WebMCP operations (#5, #14)
│   ├── export/
│   │   ├── advisory.ts                             # Non-certification advisory metadata
│   │   ├── sanitize.ts                             # Export-safe model sanitization
│   │   ├── svgExporter.ts                          # Advisory-stamped SVG floor plans
│   │   ├── jsonExporter.ts                         # Canonical JSON + diagnostics
│   │   ├── cadBimExporter.ts                       # DXF + BIM handoff metadata
│   │   ├── scheduleExporter.ts                     # Reports, schedules, manifest, summary
│   │   └── index.ts                                # Export facade & architect bundle
│   ├── components/
│   │   ├── chillsodealwayd/                        # 2D Studio, Canvas, Metrics HUD, Intake UI (#3, #11)
│   │   ├── bloom/                                  # 3D Orbit, Walk Mode, Inspector, Advisory, Export UI (#6, #13)
│   │   ├── ArbiterHacksView.tsx                    # Arbiter Hacks issue split & alignment view
│   │   ├── DeliverablesView.tsx                    # Track deliverables & source citations
│   │   ├── OverviewView.tsx                        # GitHub issue sync, audit & gh CLI helpers
│   │   ├── TrackIssueView.tsx                      # Track checklist & prompt customizer
│   │   └── WorkDivisionView.tsx                    # Zero-collision FE/BE issue breakdown
│   ├── data/
│   │   └── submissionPlan.ts                       # Submission schedule & issue templates
│   ├── tests/
│   │   ├── chillsodealwayd.test.ts                 # 6 unit & geometry validation tests
│   │   └── bloom.test.ts                           # 8 exporter, store & tool-router safety tests
│   ├── utils/
│   │   └── github.ts                               # GitHub REST issue fetcher & duplicate detector
│   └── App.tsx                                     # Main workspace shell & routing
├── index.html
├── metadata.json
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js `>= 20`
- npm

### Install & Run Locally

```bash
npm install
npm run dev
```

The development server starts on port `3000`.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on port `3000` |
| `npm test` | Run unit, geometry, exporter, store & tool-router tests (`14/14` passing) |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |

---

## Export Artifacts

| Artifact | Contents |
| :--- | :--- |
| **SVG floor plan** | Per-level plan with plot, setbacks, room polygons, openings, stair hatching, title block, and advisory stamp. |
| **Canonical JSON** | `archmorph.canonical-export/v1` model, metrics, diagnostics grouped by category, and advisory metadata. |
| **DXF drawing** | ASCII CAD handoff with levels, spaces, walls, openings, and stairs. |
| **BIM metadata** | `archmorph.bim-handoff/v1` levels, spaces, walls, openings, stairs, units, and non-certification boundaries. |
| **Validation report** | Grouped findings, severity counts, and remediation hints. |
| **Schedules** | Room schedule and opening schedule derived from the canonical model. |
| **Manifest** | Bundle index with model version, generated timestamp, and artifact list. |

---

## Verification

Last verified: **2026-12-20**

| Check | Result |
| :--- | :--- |
| `npm test` | **14/14 passing** |
| `npm run lint` (`tsc --noEmit`) | **clean** |
| `npm run build` | **successful** |
| Browser check | 2D studio, 3D Orbit, Walk Mode, inspector badges, advisory notice, and export feedback render correctly |

Run the full gate before pushing:

```bash
npm test && npm run lint && npm run build
```

---

## License

See repository settings and source headers (`Apache-2.0`).
