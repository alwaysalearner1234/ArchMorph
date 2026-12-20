# ArchMorph — Human + Agent Architecture Studio

> Browser-based architecture studio where a human and an AI agent design, validate, and walk through a home together on one canonical 2D/3D model.


## Inspiration

ArchMorph began with a personal goal: wanting to design a family home without formal architectural training. For nearly a year, trying to turn that idea into a floor plan using pen, paper, and 2D tools like Figma revealed a recurring barrier. Without architectural training, it is difficult to evaluate room relationships, circulation, dimensions, property setbacks, or whether a layout will actually feel comfortable in real life.

The core limitation was that flat 2D drawings cannot show what a finished house feels like from the outside or inside. Industry and design guides reflect this same divide across residential planning:

- **Professional BIM and CAD software** (such as Revit, ArchiCAD, and Chief Architect) serves trained experts working on 1,500–15,000+ sq ft custom residences or 10–500+ lot volume builds, as documented by [BluEntCAD](https://www.bluentcad.com/blog/bim-for-residential-construction). These tools carry steep learning curves and setup overhead that are overkill for early homeowner exploration.
- **Basic consumer 3D and 2D apps** allow simple room placement but lack architectural safeguards, leaving non-professionals vulnerable to geometric errors (such as wall slivers and overlapping rooms) and code violations.
- **Hidden geometric and code traps** make untrained drafting fragile. For example, [Home Planner's staircase guide](https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home) notes that under US IRC rules, a residential step may rise at most 7¾ in (196 mm) with at least a 10 in (254 mm) tread depth—meaning a straight stair between floors 2,700 mm (8 ft 10 in) apart requires 14 risers and a run of at least 3,302 mm (10 ft 10 in)—while England's Approved Document K caps pitch at 42° with a minimum 2 m (6 ft 6¾ in) headroom.

Discovering the **WebMCP Challenge** sparked the idea for **ArchMorph**: a browser-based architecture studio where a human and an AI agent collaborate on the exact same live building, making early-stage exploration accessible before taking a clear, measurable starting point to a professional architect.

---

## What it does

**ArchMorph is a Human + Agent Architecture Studio for designing residential buildings in the browser.**

A user can configure a land plot, define its orientation and setbacks, and build a home using rooms, walls, doors, windows, stairs, floors, balconies, terraces, boundary walls, gates, and façade features. Every design change is synchronized across three connected views:

1. **Floor Plan (2D):** Precise 2D spatial planning, dimensioning, and layout editing.
2. **3D Orbit:** Exterior 3D inspection from any angle across storeys, roofs, and façade features.
3. **Walk Mode:** First-person interior walkthrough to experience room proportions, sightlines, and circulation from the inside.

The deployed studio opens directly into the working canvas rather than a submission dashboard. A left rail switches between **Design Studio**, **3D Orbit**, **Walk Mode**, and **Project & Research**. Rooms can be dragged and resized directly on the plan, added or deleted from the inspector, and edited with exact dimensions and positions. Edits autosave locally, and Undo restores the last valid layout.

### Real-Time Measurements and Automated Validation

As the model evolves, ArchMorph calculates architectural metrics live, including room areas, gross covered area, open-site area, plot coverage, and Floor Area Ratio:

```text
Floor Area Ratio = Total Gross Covered Area / Plot Area
```

It also runs automated geometric and habitability checks—including automatic edge alignment (wall snapping), room overlap prevention, stairwell landing and floor-connection checks, disconnected-room detection, missing exterior access alerts, invalid opening checks, and basic habitability reviews covering daylight, natural ventilation, and bedroom escape openings.

### WebMCP-Native Human + Agent Co-Design

Through **WebMCP** (**57 typed architectural tools** in the initial [ArchMorph Devpost release](https://devpost.com/software/archmorph), expanded to **63 typed operations** in the [live ArchMorph Studio](https://arch-morph-teal.vercel.app/)), an AI agent operates on the exact same canonical model as the human. The agent can inspect the plot and rooms, create or resize elements, compute measurements, validate circulation, control the 3D camera, enter Walk Mode, capture snapshots, and export the project—with every change appearing immediately on the shared canvas.

> **Scope Boundary:** ArchMorph is built for early-stage concept exploration. Its automated checks do not constitute official BIM authoring, structural engineering calculations, energy certification, or building permit reviews, which require licensed professionals and formal standards such as the [U.S. HUD Residential Structural Design Guide](https://www.huduser.gov/publications/pdf/residential.pdf).

---

## How we built it

ArchMorph was built using **Codex** as the primary development partner across product design, architectural workflow research, UI implementation, geometry debugging, WebMCP tool engineering, and testing.

### Technology Stack

The original ArchMorph Studio was built with **Next.js, React, TypeScript, Tailwind CSS, Three.js, SVG, Vite, Node.js, OpenAI, and WebMCP**.

This repository is the team hackathon implementation. Its stack is:

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **2D/3D rendering:** SVG floor plans and an SVG-projected 3D orbit/walk renderer
- **Agent tooling:** WebMCP-style typed tool router with 57 operations
- **Testing:** Node/TSX native test runner (`tsx --test`)
- **Optional AI integration:** `@google/genai` in the app shell

> The public product materials reference 57 tools in the initial Devpost release and 63 operations in the live Studio. This repository implements 57 typed operations.

### Canonical Project Model and Tool Architecture

The foundation of ArchMorph is **one canonical project state** containing the plot, floors, rooms, walls, openings, stairs, exterior elements, measurements, and validation results. The 2D floor plan and 3D building are derived views of that single state: moving or resizing a room updates its walls, hosted doors and windows, measurements, validation results, 2D geometry, and 3D mesh together.

Every architectural element carries a **stable ID** so an AI agent can inspect and modify exact objects reliably. The WebMCP tool layer is organized into five operational groups. Both human UI edits and agent actions pass through the same operation system and autosave locally in the browser without requiring an account.

| Tool Category | Role in Human + Agent Workflow | Operations |
| :--- | :--- | :--- |
| **Inspect** | Query project state, plot boundaries, floors, rooms, walls, openings, circulation, and exterior elements. | 12 |
| **Design** | Create, move, resize, and configure rooms, walls, doors, windows, stairs, floors, and façade features. | 12 |
| **Measure** | Calculate areas, distances, plot coverage, FAR, and access. | 10 |
| **Validate** | Run geometric, staircase, habitability, accessibility, and climate diagnostics. | 13 |
| **Export** | Produce SVG, JSON, DXF/BIM metadata, reports, schedules, and bundles. | 10 |

### 3D Orbit and Walk Mode

The 3D surfaces are generated from the canonical model, not from a separate scene graph. `Orbit3DView` extrudes each floor, applies cutaway levels, and renders starter furniture, ceiling lights, and stair transitions. `WalkModeView` provides an eye-level 1.60 m camera, adjacent-room navigation, opening visualization, and stair transitions. Because both read the same rooms and openings as the 2D plan, a model edit appears in every view without sheet drift.

---

## Challenges we ran into

Building a shared human-and-agent architecture environment surfaced four core engineering and design challenges:

1. **Maintaining One Reliable Source of Truth:** Architectural elements are tightly coupled. Moving a single room can affect multiple shared walls, hosted doors and windows, area calculations, circulation paths, and multi-floor stair connections across storey heights. Keeping 2D, 3D, metrics, and validation synchronized on every edit was the hardest challenge.
2. **Designing Agent-Safe WebMCP Tools:** Tools had to enforce typed inputs, real measurement units, stable element IDs, structured inspection outputs, and explicit error handling so invalid geometry would be rejected cleanly without leaving project state broken.
3. **Keeping Agent Actions Transparent:** Because ArchMorph is built for collaboration rather than silent automation, every agent action had to render visibly on the human's canvas, refresh live metrics, and remain traceable in project history.
4. **Balancing Capability with Simplicity:** Architecture software easily overwhelms non-professionals, requiring careful trade-offs over which controls stay visible on the main canvas, which belong in the inspector, and which repetitive tasks the agent should handle.

---

## Accomplishments that we're proud of

- **Complete Working Studio:** ArchMorph grew beyond a visual prototype into a functional browser environment where users can draft a measured floor plan, generate the corresponding 3D building, walk through it, inspect layout problems, and continue editing the same model.
- **57 Typed WebMCP Tools:** Shipping a comprehensive suite of typed architectural tools allowed an AI agent to participate across the full early-design workflow rather than performing a single isolated demo action. Public product materials document the same system expanding from 57 to 63 operations.
- **Challenge Recognition and Showcase:** ArchMorph won The WebMCP Challenge and was featured in the Boardify interactive showcase, demonstrating a 13.5 m x 9.6 m, 184 m² 2-story villa with live egress validation and 3D walkthroughs.
- **Real Personal Utility:** ArchMorph can now be used directly to explore concepts for a real family home—the exact need that originally inspired the project.
- **Submission-Ready Research Package:** The repository includes Track 1 problem/evidence research, Track 2 tooling and certification-boundary research, and a joint final submission brief with source verification.

---

## What we learned

- **WebMCP Turns Websites into Shared Workspaces:** Standard web interfaces are built for humans alone; WebMCP enables humans and AI agents to co-create on the same live state.
- **Tool Precision Matters More Than Tool Count:** Reliable agent collaboration depends on inspecting before acting, identifying elements by stable IDs, working in real units, receiving structured feedback, and making changes the human can immediately see and verify.
- **Hidden Coupling in "Simple" Floor Plans:** Even a basic residential layout tightly links geometry, circulation, openings, stairs, setbacks, and human spatial experience.
- **Human + Agent Complementarity:** AI accelerates drafting, checking, and measurement, while the human contributes purpose, taste, judgment, and final decisions.

---

## What's next for ArchMorph

Several items from the original roadmap are now delivered in this repository:

- **Starting-Design Generator:** The 6-parameter intake and constraint-checked generator are implemented.
- **Deeper Habitability, Accessibility, and Climate Analysis:** Five diagnostic categories are implemented with inspector badges and an advisory boundary.
- **Richer Interiors and Multi-Floor Navigation:** Starter furniture, lighting, multi-floor 3D orbit, and Walk Mode stair transitions are implemented.
- **Professional CAD and BIM Handoff:** SVG, canonical JSON, DXF, and BIM metadata exports are implemented.

The next round of work is:

1. **Conversational Starting Design:** Let users describe their family, plot, lifestyle, privacy needs, climate, and budget in natural language, then have the agent assemble a rule-checked starting plan through the typed tools.
2. **Real-Time Family Collaboration:** Add multi-user sessions, comments, presence, and shared review links.
3. **Professional CAD/BIM Round-Trip:** Move beyond one-way handoff to IFC/Revit coordination workflows, while keeping the advisory boundary explicit.
4. **Deeper Energy and Climate Modeling:** Add early energy awareness and calibrated envelope studies, with a clear handoff to certified energy consultants.
5. **Persistent Projects and Accounts:** Add cloud saves, version history, and shareable review links while preserving local-first autosave.

---

## Repository Guide

### Implementation Status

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

### Zero-Collision Team Split

| Track / Owner | Scope & Responsibilities | Repository Modules |
| :--- | :--- | :--- |
| **Track 1 · `chillsodealwayd`** | 2D Floor Plan Canvas, Live Metrics HUD, Starting-Design Intake & Generator, Geometry Alignment, Staircase & Habitability Validation, Deeper Diagnostic Evaluators, Unit Tests, Track 1 Research Doc | `src/contracts/`, `src/geometry/`, `src/validation/`, `src/generator/`, `src/components/chillsodealwayd/`, `src/tests/`, `docs/track-1-problem-and-archmorph-evidence.md` |
| **Track 2 · `Bloom`** | 3D Orbit & Walk Mode, Starter Interiors, Inspector Diagnostic Badges & Advisory Boundary UI, Structured Exports (`SVG` / `JSON` / CAD-BIM handoff), Canonical Store, 57 typed tools, Track 2 Tooling Gaps Doc | `src/components/bloom/`, `src/state/`, `src/tools/`, `src/export/`, `docs/track-2-tooling-gaps-and-limitations.md` |

### Canonical Data Flow

```text
Starting-Design Generator
        │
        ▼
canonicalProjectStore.commit()       ── strict path for generator & agent tools
canonicalProjectStore.commitDraft()  ── interactive edits, visible validation warnings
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

### Project Structure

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
│   │   ├── studio/                                 # Product-first studio shell & panels
│   │   │   ├── StudioWorkspace.tsx                 # Unified 2D/3D/walk workspace, autosave & undo
│   │   │   ├── DesignBriefPanel.tsx                # Homeowner brief & generation feedback
│   │   │   ├── RoomInspector.tsx                   # Exact room name, size, and position editing
│   │   │   └── ProjectPage.tsx                     # Story, research links, and scope boundary
│   │   ├── chillsodealwayd/                        # 2D Canvas, Metrics HUD, Intake UI (#3, #11)
│   │   ├── bloom/                                  # 3D Orbit, Walk Mode, Inspector, Advisory, Export UI (#6, #13)
│   │   ├── ArbiterHacksView.tsx                    # Legacy submission view (not in primary navigation)
│   │   ├── DeliverablesView.tsx                    # Legacy submission view (not in primary navigation)
│   │   ├── OverviewView.tsx                        # Legacy submission view (not in primary navigation)
│   │   ├── TrackIssueView.tsx                      # Legacy submission view (not in primary navigation)
│   │   └── WorkDivisionView.tsx                    # Legacy submission view (not in primary navigation)
│   ├── data/
│   │   └── submissionPlan.ts                       # Submission schedule & issue templates
│   ├── tests/
│   │   ├── chillsodealwayd.test.ts                 # 6 unit & geometry validation tests
│   │   └── bloom.test.ts                           # 8 exporter, store & tool-router safety tests
│   ├── utils/
│   │   └── github.ts                               # GitHub REST issue fetcher & duplicate detector
│   └── App.tsx                                     # Product shell, navigation, studio/project routing
├── index.html
├── metadata.json
└── package.json
```

### Getting Started

**Prerequisites:** Node.js `>= 20` and npm.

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

### Deployment

ArchMorph is a static Vite app. No backend, database, or runtime environment variables are required for the current feature set.

**Vercel (recommended):**

1. Import `alwaysalearner1234/ArchMorph` at https://vercel.com/new.
2. Use the **Vite** preset.
3. Set **Build Command** to `npm run build`, **Output Directory** to `dist`, and **Install Command** to `npm ci`.
4. Deploy.

**Netlify / Cloudflare Pages:**

- Build command: `npm run build`
- Publish/output directory: `dist`

**Any static host:**

```bash
npm ci
npm run build
# upload dist/ to nginx, S3 + CloudFront, Firebase Hosting, etc.
```

**Local production preview:**

```bash
npm run build
npm run preview
```

The current app uses internal state navigation, so no SPA rewrite rules are needed. If client-side URL routes are added later, add a fallback rewrite to `index.html`.

### Export Artifacts

| Artifact | Contents |
| :--- | :--- |
| **SVG floor plan** | Per-level plan with plot, setbacks, room polygons, openings, stair hatching, title block, and advisory stamp. |
| **Canonical JSON** | `archmorph.canonical-export/v1` model, metrics, diagnostics grouped by category, and advisory metadata. |
| **DXF drawing** | ASCII CAD handoff with levels, spaces, walls, openings, and stairs. |
| **BIM metadata** | `archmorph.bim-handoff/v1` levels, spaces, walls, openings, stairs, units, and non-certification boundaries. |
| **Validation report** | Grouped findings, severity counts, and remediation hints. |
| **Schedules** | Room schedule and opening schedule derived from the canonical model. |
| **Manifest** | Bundle index with model version, generated timestamp, and artifact list. |

### Verification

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

## Resources and Links

- **ArchMorph Live Studio:** https://arch-morph-teal.vercel.app/
- **ArchMorph on Devpost:** https://devpost.com/software/archmorph
- **Original GitHub Repository:** https://github.com/Yousafkhanzadaa/ArchMorph
- **Team Hackathon Repository:** https://github.com/alwaysalearner1234/ArchMorph
- **Boardify Interactive Showcase:** https://www.boardify.live/showcase
- **BIM for Residential Construction (BluEntCAD):** https://www.bluentcad.com/blog/bim-for-residential-construction
- **Residential Structural Design Guide (U.S. HUD):** https://www.huduser.gov/publications/pdf/residential.pdf
- **Staircase Space and Code Guide (Home Planner):** https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home

---

## License

See repository settings and source headers (`Apache-2.0`).
