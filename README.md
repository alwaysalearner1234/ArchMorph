# ArchMorph

**Human + Agent Early Home Design Studio & Canonical Architecture Workspace**  
Repository: [`alwaysalearner1234/ArchMorph`](https://github.com/alwaysalearner1234/ArchMorph)

ArchMorph is a browser-based architectural planning studio built around a **single canonical project model**. Floor Plan (2D) editing, live site envelope metrics (FAR, plot coverage), geometry & staircase validation, deeper habitability/climate diagnostics, and a structured Starting-Design Generator all read from and write to the same strongly typed `CanonicalProjectModel` contract—rejecting invalid geometry atomically before state can be corrupted.

---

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
  - Pre-configured GitHub issue launcher, duplicate detector, FE/BE zero-collision work division tracker, 3-day submission schedule, and Track 1 research brief (`docs/track-1-problem-and-archmorph-evidence.md`).

---

## Zero-Collision Team Split

| Track / Owner | Scope & Responsibilities | Repository Modules |
| :--- | :--- | :--- |
| **Track 1 · `chillsodealwayd`** | 2D Floor Plan Canvas, Live Metrics HUD, Starting-Design Intake & Generator, Geometry Alignment, Staircase & Habitability Validation, Deeper Diagnostic Evaluators, Unit Tests, Track 1 Research Doc | `src/contracts/`, `src/geometry/`, `src/validation/`, `src/generator/`, `src/components/chillsodealwayd/`, `src/tests/`, `docs/track-1-problem-and-archmorph-evidence.md` |
| **Track 2 · `Bloom`** *(reserved)* | 3D Orbit & Walk Mode ergonomics, Starter Interiors, Inspector Diagnostic Badges & Advisory Boundary UI, Structured Exports (`SVG` / `JSON` / CAD-BIM handoff), Track 2 Tooling Gaps Doc | Reserved for `Bloom` — isolated modules untouched by Track 1 |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **Canonical State & Validation:** Pure TypeScript domain modules (`src/contracts`, `src/geometry`, `src/validation`, `src/generator`)
- **Testing:** Node/TSX native test runner (`tsx --test`)

---

## Project Structure

```text
├── docs/
│   └── track-1-problem-and-archmorph-evidence.md   # Track 1 problem statement & solution mapping (#1)
├── src/
│   ├── contracts/
│   │   └── canonicalModel.ts                       # Shared canonical schema & diagnostic types
│   ├── geometry/
│   │   └── edgeAlignment.ts                        # Edge snapping, overlaps, setbacks, openings
│   ├── validation/
│   │   └── habitabilityEngine.ts                   # Site metrics, staircase & deeper diagnostics
│   ├── generator/
│   │   └── startingDesignGenerator.ts              # Constraint-checked prompt-to-model generator
│   ├── components/
│   │   ├── chillsodealwayd/                        # 2D Studio, Canvas, Metrics HUD, Intake UI (#3, #11)
│   │   ├── ArbiterHacksView.tsx                    # Arbiter Hacks issue split & alignment view
│   │   ├── DeliverablesView.tsx                    # Track deliverables & source citations
│   │   ├── OverviewView.tsx                        # GitHub issue sync, audit & gh CLI helpers
│   │   ├── TrackIssueView.tsx                      # Track checklist & prompt customizer
│   │   └── WorkDivisionView.tsx                    # Zero-collision FE/BE issue breakdown
│   ├── data/
│   │   └── submissionPlan.ts                       # Submission schedule & issue templates
│   ├── tests/
│   │   └── chillsodealwayd.test.ts                 # 6 unit & geometry validation tests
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
| `npm test` | Run unit & geometry validation tests (`6/6` passing) |
| `npm run lint` | Run TypeScript typechecking (`tsc --noEmit`) |
| `npm run build` | Build production bundle into `dist/` |

---

## Verification

Run the test suite, typecheck, and production build before pushing:

```bash
npm test && npm run lint && npm run build
```

---

## License

See repository settings and source headers (`Apache-2.0`).
