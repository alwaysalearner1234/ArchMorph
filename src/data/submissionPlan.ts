export interface AcceptanceCriterion {
  id: string;
  label: string;
}

export interface SourceReference {
  id: string;
  title: string;
  url?: string;
  note: string;
  track: 'Track 1' | 'Track 2' | 'Both';
}

export interface TrackSpec {
  id: 'track-1' | 'track-2';
  trackNumber: 1 | 2;
  owner: string;
  roleLabel: string;
  targetFile: string;
  focusSummary: string;
  defaultTitle: string;
  defaultAssignee: string;
  defaultLabels: string[];
  defaultBody: string;
  deliverables: string[];
  acceptanceCriteria: AcceptanceCriterion[];
  defaultDeliverableDraft: string;
}

export interface ScheduleDay {
  day: string;
  track1Task: string;
  track2Task: string;
  jointMilestone: string;
}

export interface FileInventoryItem {
  filename: string;
  kind: 'Reference' | 'Target Deliverable';
  owner: string;
  description: string;
}

export type WorkArea = 'Frontend' | 'Backend' | 'Docs & QA';

export interface EngineeringIssueSpec {
  id: string;
  area: WorkArea;
  defaultAssignee: string;
  defaultTitle: string;
  defaultLabels: string[];
  summary: string;
  defaultBody: string;
}

export const REPO_OWNER = 'alwaysalearner1234';
export const REPO_NAME = 'ArchMorph';
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const REPO_ISSUES_URL = `${REPO_URL}/issues`;

export const PROJECT_META = {
  title: 'ArchMorph',
  notebook: 'Overcoming Complexity in Early Home Design',
  timeline: '3 Days Remaining to Submit',
  team: ['chillsodealwayd', 'Bloom'],
};

export const SCHEDULE_DAYS: ScheduleDay[] = [
  {
    day: 'Day 1',
    track1Task:
      'Raise Track 1 issue; draft problem statement, target audience, and early failure modes (wall slivers, room overlaps, stair geometry/headroom, habitability).',
    track2Task:
      'Raise Track 2 issue; draft historical tooling comparison (professional BIM/CAD vs. consumer 3D/2D apps) and visualization/change-order gaps.',
    jointMilestone: 'Both issues raised and initial drafts completed.',
  },
  {
    day: 'Day 2',
    track1Task:
      "Map each failure mode to ArchMorph's 57/63 typed tools, canonical 2D/3D/Walk Mode workflow, and Boardify showcase evidence.",
    track2Task:
      'Document remaining certification boundaries (official BIM, structural engineering, energy certification, permit reviews) using HUD & BluEntCAD sources.',
    jointMilestone: "Cross-review each other's drafts and verify all source citations.",
  },
  {
    day: 'Day 3',
    track1Task:
      'Finalize Track 1 deliverables, check acceptance criteria, and merge into final submission package.',
    track2Task:
      'Finalize Track 2 deliverables, check acceptance criteria, and merge into final submission package.',
    jointMilestone: 'Final polish, file verification, and submission.',
  },
];

export const FILE_INVENTORY: FileInventoryItem[] = [
  {
    filename: 'archmorph-submission-plan.md',
    kind: 'Reference',
    owner: 'Joint',
    description: 'Combined 3-day submission plan, file inventory, work split, and issue prompts.',
  },
  {
    filename: 'early-home-design-split.md',
    kind: 'Reference',
    owner: 'Joint',
    description: 'Initial 2-person content split between chillsodealwayd and Bloom based on primary screenshots.',
  },
  {
    filename: 'Research_report__Problem_statement_in_early_home_design.md',
    kind: 'Reference',
    owner: 'Joint',
    description: 'Full synthesized research report covering the 6 supporting web and PDF sources.',
  },
  {
    filename: 'track-1-problem-and-archmorph-evidence.md',
    kind: 'Target Deliverable',
    owner: 'chillsodealwayd',
    description: 'Problem statement, non-professional pain points, and ArchMorph/Boardify solution mapping.',
  },
  {
    filename: 'track-2-tooling-gaps-and-limitations.md',
    kind: 'Target Deliverable',
    owner: 'Bloom',
    description: 'Historical CAD/BIM vs. consumer 3D landscape, visualization/cost gaps, and formal certification boundaries.',
  },
  {
    filename: 'final-submission-brief.md',
    kind: 'Target Deliverable',
    owner: 'Joint',
    description: 'Combined, submission-ready document merging Track 1 and Track 2 with unified citations.',
  },
];

export const SOURCE_REFERENCES: SourceReference[] = [
  {
    id: 'src-archmorph-devpost',
    title: 'ArchMorph | Devpost',
    url: 'https://devpost.com/software/archmorph',
    note: 'Documents 57 typed architectural tools and human + agent studio architecture.',
    track: 'Track 1',
  },
  {
    id: 'src-archmorph-studio',
    title: 'ArchMorph Studio',
    url: 'https://archmorph-studio.musfk.chatgpt.site/',
    note: 'Live browser studio exposing 63 operations across 2D Floor Plan, 3D Orbit, and Walk Mode.',
    track: 'Track 1',
  },
  {
    id: 'src-boardify',
    title: 'Boardify Showcase',
    url: 'https://www.boardify.live/showcase',
    note: 'Demonstrates ArchMorph & Sukoon House egress/corridor validation and 3D cutaway walkthrough.',
    track: 'Track 1',
  },
  {
    id: 'src-homeplanner',
    title: 'Home Planner Staircase Guide',
    url: 'https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home',
    note: 'Reference on stair rise, tread depth, pitch, landings, and headroom requirements (2 m minimum in England).',
    track: 'Track 1',
  },
  {
    id: 'src-bluentcad',
    title: 'BluEntCAD — BIM for Residential Construction',
    url: 'https://www.bluentcad.com/blog/bim-for-residential-construction',
    note: 'Covers 2D visualization failures, uncoordinated drawing changes, and $2,000–$8,000 mid-construction change orders vs. ~$200 early revisions.',
    track: 'Track 2',
  },
  {
    id: 'src-hud',
    title: 'U.S. HUD — Residential Structural Design Guide (2nd Ed.)',
    url: 'https://www.huduser.gov/publications/pdf/residential.pdf',
    note: 'Establishes formal structural engineering boundaries (load paths, floating stair wall loads) outside early concept checks.',
    track: 'Track 2',
  },
  {
    id: 'src-screenshots',
    title: 'Primary Screenshots (182625 & 182638)',
    note: 'Screenshot 2026-12-18 182625.png (Track 1) and Screenshot 2026-12-18 182638.png (Track 2).',
    track: 'Both',
  },
  {
    id: 'src-report',
    title: 'Research report: Problem statement in early home design',
    note: 'Synthesized 6-source research report grounding both tracks.',
    track: 'Both',
  },
];

export const TRACKS: TrackSpec[] = [
  {
    id: 'track-1',
    trackNumber: 1,
    owner: 'chillsodealwayd',
    roleLabel: 'Problem Definition, User Pain Points & Solution Evidence',
    targetFile: 'track-1-problem-and-archmorph-evidence.md',
    focusSummary:
      'Documents who faces early home design barriers, what fails without architectural training (wall slivers, room overlaps, stair geometry, habitability), and how ArchMorph resolves those early-stage issues.',
    defaultTitle:
      '[Track 1 - chillsodealwayd] Define Early Home Design Problem Statement, User Pain Points & ArchMorph Solution Evidence',
    defaultAssignee: 'chillsodealwayd',
    defaultLabels: ['track-1', 'research', 'documentation'],
    defaultBody: `### Assignee
chillsodealwayd

### Full Context & Research Background
Prospective homeowners and non-professional designers who want to explore family home concepts before hiring an architect face steep technical barriers. In practice, untrained users trying to translate ideas into floor plans using pen, paper, or generic 2D tools (such as Figma) struggle to judge room relationships, circulation, dimensions, setbacks, and how a flat 2D drawing will actually feel in 3D.

Without architectural training, early concepts routinely break on:
1. **Geometric & Layout Errors:** Misaligned walls leaving gaps ("slivers"), unintended room overlaps, disconnected rooms, missing exterior access, and invalid openings.
2. **Staircase Geometry & Headroom:** Miscalculating step rise, tread depth, pitch, landings, and code-required headroom (e.g., 2 m minimum in England).
3. **Habitability & Code Constraints:** Setbacks, daylighting, natural ventilation, corridor clearances, and bedroom egress (escape) openings.

**Solution Evidence (ArchMorph & Boardify):**
- ArchMorph is a browser-based Human + Agent Architecture Studio where a human and an AI agent collaborate on one canonical live model across **Floor Plan (2D)**, **3D Orbit**, and **Walk Mode**.
- It exposes typed architectural tools (57 tools documented in Devpost; 63 operations on the studio site) so an agent can inspect, design, measure, validate, and export the same live state.
- Specifically, ArchMorph addresses non-professional errors through **automatic edge alignment** (snapping adjacent room walls), **operation-level room overlap prevention**, **explicit stairwell landing checks**, and **automated habitability reviews** covering daylight, natural ventilation, and bedroom escape openings, alongside real-time metrics like gross covered area, plot coverage, and floor-area ratio.
- Boardify's showcase demonstrates this human + agent workflow on *ArchMorph & Sukoon House*, validating egress and corridor clearances while extruding a live 3D cutaway walkthrough.

### Sources to Reference
- \`Screenshot 2026-12-18 182625.png\` (Problem, Who faces it, ArchMorph evidence)
- ArchMorph | Devpost (https://devpost.com/software/archmorph)
- ArchMorph Studio (https://archmorph-studio.musfk.chatgpt.site/)
- Boardify Showcase (https://www.boardify.live/showcase)
- Home Planner Staircase Guide (https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home)

### Scope & Deliverables
1. Document the **core problem statement** and **target audience** (prospective homeowners / non-professional designers).
2. Detail the **specific failure modes** in early-stage home design (wall slivers, room overlaps, stair geometry/headroom, setbacks, daylighting, ventilation, egress).
3. Map each failure mode to **ArchMorph's automated checks and canonical 2D/3D/Walk Mode workflow** as supporting evidence.

### Acceptance Criteria
- [ ] Clearly separates user pain points from technical solution evidence.
- [ ] Includes concrete examples of geometric, stair, and habitability checks.
- [ ] Cites all relevant primary sources (ArchMorph Devpost/Studio, Boardify, Home Planner, Screenshot 1).`,
    deliverables: [
      'Document the core problem statement and target audience (prospective homeowners / non-professional designers).',
      'Detail specific failure modes in early-stage home design (wall slivers, room overlaps, stair geometry/headroom, setbacks, daylighting, ventilation, egress).',
      "Map each failure mode to ArchMorph's automated checks and canonical 2D/3D/Walk Mode workflow as supporting evidence.",
    ],
    acceptanceCriteria: [
      {
        id: 't1-ac-1',
        label: 'Clearly separates user pain points from technical solution evidence.',
      },
      {
        id: 't1-ac-2',
        label: 'Includes concrete examples of geometric, stair, and habitability checks.',
      },
      {
        id: 't1-ac-3',
        label: 'Cites all relevant primary sources (ArchMorph Devpost/Studio, Boardify, Home Planner, Screenshot 1).',
      },
    ],
    defaultDeliverableDraft: `# Track 1: Early Home Design Problem Statement & ArchMorph Evidence

**Owner:** \`chillsodealwayd\`  
**Notebook:** Overcoming Complexity in Early Home Design

## 1. Core Problem Statement & Target Audience
Prospective homeowners and non-professional designers exploring family home concepts prior to engaging a licensed architect face steep spatial and technical barriers. Using pen, paper, or generic 2D drawing tools (such as Figma), untrained designers struggle to judge room adjacencies, circulation paths, setbacks, and how a 2D plan translates into 3D spatial volume.

## 2. Early-Stage Failure Modes
1. **Geometric & Layout Errors:** Misaligned walls creating thin gaps ("slivers"), unintended room overlaps, disconnected rooms, missing exterior access, and invalid door/window openings.
2. **Staircase Geometry & Headroom:** Errors in step rise, tread depth, pitch, landing dimensions, and statutory headroom clearances (e.g., 2 m minimum headroom in England).
3. **Habitability & Code Constraints:** Overlooking site setbacks, daylighting ratios, natural cross-ventilation, corridor widths, and bedroom egress (escape) openings.

## 3. Mapping Failure Modes to ArchMorph Solution Evidence
ArchMorph operates as a browser-based Human + Agent Architecture Studio where human and AI agent edit one canonical live model across **Floor Plan (2D)**, **3D Orbit**, and **Walk Mode**, backed by typed architectural tools (57 tools documented on Devpost; 63 operations on ArchMorph Studio).

| Failure Mode | ArchMorph Mechanism | Evidence & Outcome |
| :--- | :--- | :--- |
| Wall slivers & misalignments | Automatic edge alignment | Adjacent room walls snap cleanly on edit without manual coordinate math. |
| Room overlaps & invalid topology | Operation-level room overlap prevention | Prevents intersecting zones and flags disconnected spaces or invalid openings. |
| Staircase pitch & headroom errors | Explicit stairwell landing & geometry checks | Validates landings and clearances before moving to 3D visualization. |
| Habitability & site envelope | Automated habitability reviews & live metrics | Evaluates daylight, natural ventilation, bedroom egress, gross covered area, plot coverage, and FAR. |
| 2D-to-3D comprehension gap | Canonical 2D / 3D Orbit / Walk Mode | Demonstrated in Boardify's *ArchMorph & Sukoon House* showcase with live 3D cutaway walkthroughs. |

## 4. Primary Sources
- \`Screenshot 2026-12-18 182625.png\`
- ArchMorph | Devpost: https://devpost.com/software/archmorph
- ArchMorph Studio: https://archmorph-studio.musfk.chatgpt.site/
- Boardify Showcase: https://www.boardify.live/showcase
- Home Planner Staircase Guide: https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home
`,
  },
  {
    id: 'track-2',
    trackNumber: 2,
    owner: 'Bloom',
    roleLabel: 'Historical Tooling Landscape, Market Gaps & Remaining Limitations',
    targetFile: 'track-2-tooling-gaps-and-limitations.md',
    focusSummary:
      'Contrasts professional BIM/CAD software against consumer 3D/2D apps, quantifies the visualization and change-order gap, and defines the formal certification boundaries where automated checks stop.',
    defaultTitle:
      '[Track 2 - Bloom] Analyze Historical Tooling Landscape, Market Gaps & Remaining Certification Limitations',
    defaultAssignee: 'Bloom',
    defaultLabels: ['track-2', 'research', 'documentation'],
    defaultBody: `### Assignee
Bloom

### Full Context & Research Background
Historically, residential design software has been split into two extremes, leaving a major gap for early-stage home concept exploration:
1. **Professional BIM/CAD Applications (e.g., Revit, ArchiCAD, Chief Architect):** Built for trained professionals to handle complex architectural modeling, coordinated permit sets, energy modeling (e.g., Revit Insight, OpenStudio, Ladybug Tools for LEED/ENERGY STAR/Passive House), and fabrication/prefab precision. However, they carry a steep learning curve (3–6 weeks just to set up a baseline firm workflow) and are overkill for early, one-off homeowner exploration.
2. **Basic Consumer 3D Apps & 2D Drafting:** Allow simple room placement or fast massing (e.g., SketchUp for early visualization), but lack built-in architectural validation.

**The Historical Gap Left Behind:**
- Untrained users face steep learning curves and still produce geometric errors (wall slivers, overlapping rooms), invalid stair headroom, and code non-compliance.
- In residential construction (highlighted by BluEntCAD), clients struggle to visualize flat 2D floor plans until walls go up, and uncoordinated drawing changes cascade across sheets—making mid-construction change orders cost $2,000–$8,000 compared to ~$200 for an early model revision.

**Remaining Limitations (Where Automated Concept Tools Stop):**
- While ArchMorph automates wall-snapping, circulation checks, and habitability reviews, both ArchMorph and industry/regulatory standards make clear that **automated checks do not replace professional certification**.
- Specifically, ArchMorph's automated checks **do not constitute**:
  - Official BIM authoring
  - Structural engineering calculations (e.g., verifying load paths or floating stair wall loads, as covered in the U.S. HUD *Residential Structural Design Guide*)
  - Energy certification (such as LEED, ENERGY STAR, or Passive House documentation)
  - Official building permit reviews or local building-office code sign-off

### Sources to Reference
- \`Screenshot 2026-12-18 182638.png\` (What past tools solved, What gap was left, Remaining gap)
- BluEntCAD — BIM for Residential Construction (https://www.bluentcad.com/blog/bim-for-residential-construction)
- U.S. HUD — Residential Structural Design Guide, 2nd Ed. (https://www.huduser.gov/publications/pdf/residential.pdf)
- Research Report (Research report: Problem statement in early home design)

### Scope & Deliverables
1. Compare **professional BIM/CAD tools** vs. **consumer 3D/2D apps** and explain why neither serves non-professional early concept design well.
2. Quantify/explain the **visualization and coordination gap** in residential design (2D plan misunderstandings, uncoordinated revisions, change-order costs).
3. Explicitly define the **boundary and remaining gaps** of automated tools like ArchMorph—distinguishing early concept validation from official BIM authoring, structural engineering, energy certification, and building permits.

### Acceptance Criteria
- [ ] Contrasts professional BIM/CAD capabilities against consumer 3D app limitations.
- [ ] Incorporates residential industry context (visualization gap, cost of late changes, where full BIM is overkill).
- [ ] Clearly lists all four non-covered areas (official BIM, structural engineering, energy certification, permit reviews) with source grounding.`,
    deliverables: [
      'Compare professional BIM/CAD tools vs. consumer 3D/2D apps and explain why neither serves non-professional early concept design well.',
      'Quantify/explain the visualization and coordination gap in residential design (2D plan misunderstandings, uncoordinated revisions, change-order costs).',
      'Explicitly define the boundary and remaining gaps of automated tools like ArchMorph—distinguishing early concept validation from official BIM authoring, structural engineering, energy certification, and building permits.',
    ],
    acceptanceCriteria: [
      {
        id: 't2-ac-1',
        label: 'Contrasts professional BIM/CAD capabilities against consumer 3D app limitations.',
      },
      {
        id: 't2-ac-2',
        label: 'Incorporates residential industry context (visualization gap, cost of late changes, where full BIM is overkill).',
      },
      {
        id: 't2-ac-3',
        label: 'Clearly lists all four non-covered areas (official BIM, structural engineering, energy certification, permit reviews) with source grounding.',
      },
    ],
    defaultDeliverableDraft: `# Track 2: Historical Tooling Landscape, Market Gaps & Remaining Limitations

**Owner:** \`Bloom\`  
**Notebook:** Overcoming Complexity in Early Home Design

## 1. Professional BIM/CAD vs. Consumer 3D/2D Apps
Residential design tooling has historically polarized into two incompatible tiers:
- **Professional BIM/CAD Suites (Revit, ArchiCAD, Chief Architect):** Built for licensed architects and engineers to produce coordinated construction sets, energy simulations (Revit Insight, OpenStudio, Ladybug Tools for LEED/ENERGY STAR/Passive House), and fabrication schedules. Baseline firm setup alone requires 3–6 weeks, making these systems impractical for one-off early homeowner exploration.
- **Consumer 3D & Generic 2D Drafting (e.g., SketchUp, Figma):** Offer fast massing or simple furniture placement, but lack built-in architectural topology, stair geometry, or habitability validation.

## 2. The Visualization & Change-Order Gap
As documented by BluEntCAD in residential construction workflows, clients frequently fail to grasp spatial proportions from flat 2D floor plans until framing begins on site. Uncoordinated 2D drawing revisions cascade across elevation and structural sheets, driving mid-construction change orders to **$2,000–$8,000** compared to roughly **$200** for an early model adjustment.

## 3. Formal Boundaries: Where Automated Concept Tools Stop
Automated early-stage concept validation improves layout quality before hiring professionals, but does **not** replace regulated engineering or municipal sign-off. Specifically, ArchMorph's checks do **not** constitute:
1. **Official BIM Authoring:** Construction-grade coordinated sheet sets and fabrication deliverables.
2. **Structural Engineering Calculations:** Load path verification, foundation sizing, or floating stair wall load engineering (per the U.S. HUD *Residential Structural Design Guide*).
3. **Energy Certification:** Formal LEED, ENERGY STAR, or Passive House compliance modeling.
4. **Building Permit Reviews:** Official municipal or local building-office code approval.

## 4. Primary Sources
- \`Screenshot 2026-12-18 182638.png\`
- BluEntCAD — BIM for Residential Construction: https://www.bluentcad.com/blog/bim-for-residential-construction
- U.S. HUD — Residential Structural Design Guide, 2nd Ed.: https://www.huduser.gov/publications/pdf/residential.pdf
- Research Report: *Problem statement in early home design*
`,
  },
];

export const ENGINEERING_ISSUES: EngineeringIssueSpec[] = [
  {
    id: 'fe-chillsodealwayd',
    area: 'Frontend',
    defaultAssignee: 'chillsodealwayd',
    defaultTitle:
      '[Frontend - chillsodealwayd] Build 2D Floor Plan Canvas, Wall/Room Editing & Live Area/FAR Metrics HUD',
    defaultLabels: ['frontend', 'ui', '2d-floorplan'],
    summary:
      'Interactive 2D Floor Plan editor, wall-snap/overlap visual alerts, opening placement, and real-time gross covered area, plot coverage, and FAR metrics.',
    defaultBody: `### Assignee
chillsodealwayd

### Layer & Zero-Collision Boundary
- **Layer:** Frontend (2D Floor Plan & Site Metrics)
- **Owned UI Surface:** 2D Floor Plan canvas, room/wall/opening editing controls, and live area/coverage/FAR metrics bar.
- **No Collision With Bloom:** Bloom owns 3D Orbit, Walk Mode, and the Certification Boundary drawer. Both views read/write the shared canonical model contract without editing each other's UI components.

### Scope Based on ArchMorph Architecture
1. **Interactive Floor Plan (2D) Canvas:**
   - Render room polygons, shared walls, door/window openings, and stairwell landings cleanly in 2D.
   - Surface inline visual feedback when automatic edge alignment snaps walls or blocks room overlaps.
2. **Real-Time Site & Envelope Metrics HUD:**
   - Display live **gross covered area**, **plot coverage**, and **floor-area ratio (FAR)** recalculated immediately on model edits.
3. **Opening & Circulation Inspection:**
   - Highlight missing exterior access, corridor clearances, and bedroom egress openings directly on the 2D plan.

### Sources & Reference
- ArchMorph | Devpost (https://devpost.com/software/archmorph)
- ArchMorph Studio (https://archmorph-studio.musfk.chatgpt.site/)

### Acceptance Criteria
- [ ] 2D Floor Plan canvas edits dispatch clean model operations and highlight wall-snap/overlap states.
- [ ] Gross covered area, plot coverage, and FAR update live in the metrics HUD.
- [ ] Zero file overlap with Bloom's 3D Orbit / Walk Mode / Boundary UI components.`,
  },
  {
    id: 'be-chillsodealwayd',
    area: 'Backend',
    defaultAssignee: 'chillsodealwayd',
    defaultTitle:
      '[Backend - chillsodealwayd] Build Geometry Alignment, Staircase Headroom & Habitability Validation Engine',
    defaultLabels: ['backend', 'geometry', 'validation'],
    summary:
      'Pure domain validation & snapping module: wall sliver prevention, room overlap blocking, stair pitch/landing/2 m headroom, and daylight/ventilation/egress checks.',
    defaultBody: `### Assignee
chillsodealwayd

### Layer & Zero-Collision Boundary
- **Layer:** Backend (Geometry & Architectural Validation Engine)
- **Owned Server/Domain Module:** Pure geometry snapping and habitability validation engine (\`validation/\` & \`geometry/\`).
- **No Collision With Bloom:** Bloom's typed tool router calls your exported \`alignEdges()\` and \`validateModel()\` functions. You do not edit the AI agent tool registry, state store, or export endpoints.

### Scope Based on ArchMorph Architecture
1. **Geometric & Layout Integrity:**
   - **Automatic edge alignment:** Snap adjacent room walls cleanly to eliminate gaps ("wall slivers").
   - **Operation-level room overlap prevention:** Reject or flag intersecting room polygons before committing state.
   - Validate connected rooms, exterior access, and valid door/window openings.
2. **Staircase Geometry & Headroom Checks:**
   - Validate step rise, tread depth, pitch, and **explicit stairwell landings**.
   - Enforce code-reference headroom clearance (e.g., **2 m minimum headroom**).
3. **Habitability & Envelope Reviews:**
   - Automated checks for **setbacks**, **daylighting**, **natural ventilation**, **corridor clearances**, and **bedroom egress (escape) openings**.

### Sources & Reference
- Home Planner Staircase Guide (https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home)
- Boardify Showcase — ArchMorph & Sukoon House (https://www.boardify.live/showcase)

### Acceptance Criteria
- [ ] Pure \`alignEdges\` and \`validateModel\` APIs run deterministically on canonical model JSON.
- [ ] Catches wall slivers, room overlaps, stair landing/2 m headroom issues, and habitability gaps.
- [ ] Clean function contract consumed by Bloom's backend tool router without merge conflicts.`,
  },
  {
    id: 'fe-bloom',
    area: 'Frontend',
    defaultAssignee: 'Bloom',
    defaultTitle:
      '[Frontend - Bloom] Build 3D Orbit Cutaway Walkthrough, First-Person Walk Mode & Certification Boundary UI',
    defaultLabels: ['frontend', '3d-orbit', 'walk-mode'],
    summary:
      'Live 3D Orbit extrusion & cutaway walkthrough (Sukoon House pattern), first-person Walk Mode controls, and explicit BIM/HUD/permit limitation notices.',
    defaultBody: `### Assignee
Bloom

### Layer & Zero-Collision Boundary
- **Layer:** Frontend (3D Visualization & Certification Boundary UI)
- **Owned UI Surface:** 3D Orbit viewport, live 3D cutaway walkthrough, Walk Mode camera controls, and Certification Limitations / Tooling Boundary panel.
- **No Collision With chillsodealwayd:** Read-only subscriber to canonical model state. Does not modify the 2D Floor Plan editor or FAR metrics HUD owned by chillsodealwayd.

### Scope Based on ArchMorph Architecture
1. **3D Orbit & Live Cutaway Walkthrough:**
   - Extrude the canonical model into a live **3D Orbit** and cutaway walkthrough (as shown in Boardify's *ArchMorph & Sukoon House* showcase) so homeowners immediately see spatial volume instead of guessing from 2D drawings.
2. **First-Person Walk Mode:**
   - Implement **Walk Mode** navigation so users can walk rooms, corridors, and staircases at eye level before construction.
3. **Formal Certification Boundary UI:**
   - Display a clear, persistent limitations notice stating automated concept checks do **not** constitute official BIM authoring, structural engineering (per U.S. HUD *Residential Structural Design Guide*), energy certification (LEED/ENERGY STAR/Passive House), or building permit reviews.

### Sources & Reference
- Boardify Showcase (https://www.boardify.live/showcase)
- BluEntCAD — BIM for Residential Construction (https://www.bluentcad.com/blog/bim-for-residential-construction)
- U.S. HUD — Residential Structural Design Guide, 2nd Ed. (https://www.huduser.gov/publications/pdf/residential.pdf)

### Acceptance Criteria
- [ ] 3D Orbit cutaway and Walk Mode stay live-synced with canonical model updates.
- [ ] Eliminates the 2D-only visualization gap highlighted in BluEntCAD research.
- [ ] Clearly surfaces all four non-covered certification boundaries in the UI without touching 2D canvas files.`,
  },
  {
    id: 'be-bloom',
    area: 'Backend',
    defaultAssignee: 'Bloom',
    defaultTitle:
      '[Backend - Bloom] Implement 57/63 Typed Architectural Tool Router, Canonical State Sync & Export Pipeline',
    defaultLabels: ['backend', 'api', 'ai-agent'],
    summary:
      'Typed architectural tool layer (57 Devpost / 63 studio operations) for inspect/design/measure/validate/export, canonical state sync, and handoff exports.',
    defaultBody: `### Assignee
Bloom

### Layer & Zero-Collision Boundary
- **Layer:** Backend (Typed Agent Tool Router, Canonical State Store & Export API)
- **Owned Server/API Modules:** Typed tool registry/router (\`tools/\`), canonical live state store (\`state/\`), and export endpoints (\`export/\`).
- **No Collision With chillsodealwayd:** Calls chillsodealwayd's \`alignEdges()\` and \`validateModel()\` inside \`design\`/\`validate\` tool handlers without editing geometry/habitability rule files.

### Scope Based on ArchMorph Architecture
1. **Typed Architectural Tool Registry (57 / 63 Operations):**
   - Expose typed operations across **Inspect**, **Design**, **Measure**, **Validate**, and **Export** so the AI agent and human UI operate on one canonical live model.
2. **Uncoordinated Revision Prevention:**
   - Keep 2D, 3D, and metric outputs derived from a single source of truth (preventing the uncoordinated sheet drift that drives $2,000–$8,000 mid-construction change orders vs. ~$200 early revisions).
3. **Export Pipeline:**
   - Provide clean structured model and validation report exports for downstream handoff to licensed architects and engineers.

### Sources & Reference
- ArchMorph | Devpost (https://devpost.com/software/archmorph)
- ArchMorph Studio (https://archmorph-studio.musfk.chatgpt.site/)
- BluEntCAD — BIM for Residential Construction (https://www.bluentcad.com/blog/bim-for-residential-construction)

### Acceptance Criteria
- [ ] Typed tool schemas cover inspect, design, measure, validate, and export operations.
- [ ] Canonical state sync invokes chillsodealwayd's validation engine on mutation without sheet drift.
- [ ] Export endpoint generates clean handoff payloads with explicit non-certification metadata.`,
  },
  {
    id: 'docs-submission',
    area: 'Docs & QA',
    defaultAssignee: 'chillsodealwayd',
    defaultTitle:
      '[Docs & Submission - chillsodealwayd & Bloom] Finalize 2-Track Research Briefs, Tooling Gap Analysis & Certification Boundaries',
    defaultLabels: ['documentation', 'research', 'submission'],
    summary:
      'Complete Track 1 (chillsodealwayd) and Track 2 (Bloom) research deliverables, verify all 6+ sources, and merge into final-submission-brief.md.',
    defaultBody: `### Assignees
chillsodealwayd (Track 1) & Bloom (Track 2)

### Layer
Research, Documentation & 3-Day Submission Package

### Work Split
- **Track 1 (\`chillsodealwayd\` — \`track-1-problem-and-archmorph-evidence.md\`):**
  - Core problem statement & target audience (prospective homeowners / non-professional designers).
  - Early failure modes (wall slivers, room overlaps, stair headroom, setbacks, daylight, ventilation, egress) & ArchMorph evidence.
- **Track 2 (\`Bloom\` — \`track-2-tooling-gaps-and-limitations.md\`):**
  - Professional BIM/CAD vs. consumer 3D/2D apps, $2,000–$8,000 vs. ~$200 change-order gap, and the four non-covered certification boundaries.
- **Joint (\`final-submission-brief.md\`):**
  - Cross-review drafts on Day 2, verify all citations, and assemble the unified submission brief on Day 3.

### Acceptance Criteria
- [ ] Track 1 & Track 2 deliverables completed without overlap.
- [ ] All primary web/PDF sources and screenshots cited accurately.
- [ ] Final submission brief compiled and verified by Day 3.`,
  },
];

export interface ArbiterHacksIssueSpec {
  id: 'arbiter-track-1' | 'arbiter-track-2';
  trackNumber: 1 | 2;
  displayOwner: string;
  defaultAssignee: string;
  defaultTitle: string;
  defaultLabels: string[];
  coreFeatureLabel: string;
  secondaryLabel: string;
  summary: string;
  deliverables: string[];
  acceptanceCriteria: AcceptanceCriterion[];
  defaultBody: string;
}

export const ARBITER_HACKS_META = {
  title: 'Arbiter Hacks Upgrade Split',
  architectureRule:
    "Preserve ArchMorph's single canonical project model as the source of truth across Floor Plan (2D), 3D Orbit, Walk Mode, and typed WebMCP architectural tools (Inspect, Design, Measure/Validate, Present/Export).",
  webMcpTools: ['Inspect', 'Design', 'Measure/Validate', 'Present/Export'],
  alignmentPlaceholder: '[Insert Arbiter Hacks specific track, judging criteria, or required tech stack here]',
};

export const ARBITER_HACKS_ISSUES: ArbiterHacksIssueSpec[] = [
  {
    id: 'arbiter-track-1',
    trackNumber: 1,
    displayOwner: 'chillsodealwayd',
    defaultAssignee: 'alwaysalearner1234',
    defaultTitle:
      '[Track 1 - chillsodealwayd] Prompt-to-Canonical-Model Generator & Multi-Floor 3D/Walk Mode Experience (Arbiter Hacks)',
    defaultLabels: ['enhancement', 'track-1', 'arbiter-hacks'],
    coreFeatureLabel: 'Prompt-to-Canonical-Model Generator',
    secondaryLabel: 'Multi-Floor 3D/Walk Mode & Starter Interiors',
    summary:
      'Structured 6-parameter intake -> WebMCP agent generates a rule-checked starting floor plan on the live canvas, plus multi-floor stair ergonomics, starter furniture, materials/lighting, and geometry validation.',
    deliverables: [
      'Conversational Starting-Design Generator capturing family size, plot dimensions, lifestyle, privacy needs, climate, and budget -> WebMCP agent generates rule-checked starting plan live on canvas.',
      'Multi-floor stair transitions, navigation ergonomics in 3D Orbit & Walk Mode, starter furniture layouts, and richer materials/lighting.',
      'Shared canonical model contract + unit/validation checks rejecting invalid geometry cleanly.',
      'Document Arbiter Hacks track, judging criteria, and tech stack alignment.',
    ],
    acceptanceCriteria: [
      {
        id: 'ah1-ac-1',
        label: 'Structured intake form collects all 6 parameters (family size, plot, lifestyle, privacy, climate, budget).',
      },
      {
        id: 'ah1-ac-2',
        label: 'Agent generates a complete, rule-checked floor plan via typed WebMCP tools with live canvas updates.',
      },
      {
        id: 'ah1-ac-3',
        label: 'Multi-floor 3D Orbit and Walk Mode navigation work smoothly with starter furniture/lighting.',
      },
      {
        id: 'ah1-ac-4',
        label: 'Unit/validation tests verify invalid geometry is rejected cleanly without breaking canonical state.',
      },
    ],
    defaultBody: `## Overview
**[Track 1 - chillsodealwayd]** Build the **Conversational Starting-Design Generator (Prompt-to-Canonical-Model)** and upgrade **Multi-Floor 3D/Walk Mode ergonomics & starter interiors** for our **Arbiter Hacks** submission, while preserving ArchMorph's single canonical project state.

**Assignee:** \`chillsodealwayd\`  
**Labels:** \`enhancement\`, \`track-1\`, \`arbiter-hacks\`

---

## Full Context
ArchMorph is a browser-based Human + Agent Architecture Studio where Floor Plan (2D), 3D Orbit, and Walk Mode stay synchronized to one canonical project model via typed WebMCP architectural tools (\`Inspect\`, \`Design\`, \`Measure/Validate\`, \`Present/Export\`).

Currently, users still have to place or prompt rooms piecemeal, and multi-floor navigation/interiors are minimal. For Arbiter Hacks, we need an end-to-end "intent-to-living-model" flow where a user provides real-world constraints and watches the WebMCP agent construct a valid starting home live on the canvas.

---

## Scope & Deliverables
1. **Conversational Starting-Design Generator (Prompt-to-Canonical-Model)**
   - Build a structured intake flow capturing: **family size**, **plot dimensions**, **lifestyle**, **privacy needs**, **climate**, and **budget**.
   - Have the WebMCP agent inspect the plot and generate a complete, rule-checked starting floor plan using existing typed architectural tools—keeping every change visible on the live canvas.
2. **Multi-Floor, Navigation & Starter Interiors**
   - Improve multi-floor stair transitions and navigation ergonomics in **3D Orbit** and **Walk Mode**.
   - Add starter furniture layouts and richer materials/lighting to make generated spaces immediately legible.
3. **Canonical State & Validation Safety**
   - Propose/follow the shared canonical model contract with Track 2.
   - Add unit/validation checks ensuring invalid geometry from generative steps is always rejected without corrupting project state.
4. **Arbiter Hacks Alignment**
   - Document how Track 1 maps to [Insert Arbiter Hacks specific track, judging criteria, or required tech stack here].

---

## Acceptance Criteria
- [ ] Structured intake form collects all 6 parameters (family size, plot, lifestyle, privacy, climate, budget).
- [ ] Agent generates a complete, rule-checked floor plan via typed WebMCP tools with live canvas updates.
- [ ] Multi-floor 3D Orbit and Walk Mode navigation work smoothly with starter furniture/lighting.
- [ ] Unit/validation tests verify invalid geometry is rejected cleanly without breaking canonical state.`,
  },
  {
    id: 'arbiter-track-2',
    trackNumber: 2,
    displayOwner: 'Bloom',
    defaultAssignee: '',
    defaultTitle:
      '[Track 2 - Bloom] Deeper Habitability, Accessibility & Climate Diagnostics + Structured Architect Export (Arbiter Hacks)',
    defaultLabels: ['enhancement', 'track-2', 'arbiter-hacks'],
    coreFeatureLabel: 'Deeper Habitability, Accessibility & Climate Analysis',
    secondaryLabel: 'Structured Export & Architect Handoff',
    summary:
      'Actionable inspector diagnostic badges (daylighting, cross-ventilation, privacy zoning, accessibility clearances, climate orientation), advisory boundary notice, and SVG/JSON/CAD-BIM exports.',
    deliverables: [
      'Expand diagnostics to deeper daylighting, cross-ventilation, privacy zoning, accessibility clearances, and climate-responsive orientation guidance with inspector badges.',
      'Display visible advisory boundary notice (early-stage exploration only; not official BIM, structural engineering, energy certification, or permit review).',
      'Strengthen structured SVG, JSON, and CAD/BIM handoff-ready metadata exports reading strictly from canonical project state.',
      'Add unit/validation tests for diagnostic evaluators and exporters + document Arbiter Hacks alignment.',
    ],
    acceptanceCriteria: [
      {
        id: 'ah2-ac-1',
        label: 'Inspector displays actionable diagnostic badges for daylighting, cross-ventilation, privacy zoning, accessibility clearances, and climate orientation.',
      },
      {
        id: 'ah2-ac-2',
        label: 'Visible advisory boundary notice is shown alongside diagnostics (not formal engineering/permit certification).',
      },
      {
        id: 'ah2-ac-3',
        label: 'SVG, JSON, and CAD/BIM handoff-ready exports generate cleanly from the canonical model.',
      },
      {
        id: 'ah2-ac-4',
        label: 'Unit/validation tests verify diagnostics and exports handle invalid geometry safely without breaking project state.',
      },
    ],
    defaultBody: `## Overview
**[Track 2 - Bloom]** Build **Deeper Habitability, Accessibility & Climate Analysis** and strengthen **Structured Export & Architect Handoff** for our **Arbiter Hacks** submission, while preserving ArchMorph's single canonical project state.

**Assignee:** \`Bloom\`  
**Labels:** \`enhancement\`, \`track-2\`, \`arbiter-hacks\`

---

## Full Context
ArchMorph is a browser-based Human + Agent Architecture Studio where Floor Plan (2D), 3D Orbit, and Walk Mode stay synchronized to one canonical project model via typed WebMCP architectural tools (\`Inspect\`, \`Design\`, \`Measure/Validate\`, \`Present/Export\`).

Currently, validation covers basic habitability checks (daylight, natural ventilation, bedroom escape openings) and basic exports. For Arbiter Hacks, we want deeper, actionable architectural diagnostics in the inspector—with clear scope boundaries—and clean export pipelines so users can hand off a validated concept to a professional architect.

---

## Scope & Deliverables
1. **Deeper Habitability, Accessibility & Climate Analysis**
   - Expand validation diagnostics beyond basic checks to cover: **deeper daylighting**, **cross-ventilation**, **privacy zoning**, **accessibility clearances**, and **climate-responsive orientation guidance**.
   - Display clear, actionable diagnostic badges in the inspector.
   - Include a visible **advisory boundary notice** stating that guidance is for early-stage exploration and does not replace official BIM authoring, structural engineering, energy certification, or building permit reviews.
2. **Structured Export & Architect Handoff Workflow**
   - Strengthen structured export options (**SVG**, **JSON**, and **CAD/BIM handoff-ready metadata/schema**) so users can take a clean starting point to a professional architect.
3. **Canonical State & Validation Safety**
   - Read strictly from the shared canonical project model without introducing duplicate state.
   - Add unit/validation checks ensuring diagnostic evaluators and exporters handle edge cases and reject invalid geometry without breaking project state.
4. **Arbiter Hacks Alignment**
   - Document how Track 2 maps to [Insert Arbiter Hacks specific track, judging criteria, or required tech stack here].

---

## Acceptance Criteria
- [ ] Inspector displays actionable diagnostic badges for daylighting, cross-ventilation, privacy zoning, accessibility clearances, and climate orientation.
- [ ] Visible advisory boundary notice is shown alongside diagnostics (not formal engineering/permit certification).
- [ ] SVG, JSON, and CAD/BIM handoff-ready exports generate cleanly from the canonical model.
- [ ] Unit/validation tests verify diagnostics and exports handle invalid geometry safely without breaking project state.`,
  },
];

export interface ArbiterSplitIssueSpec {
  id: 'arbiter-fe-chillsodealwayd' | 'arbiter-be-chillsodealwayd' | 'arbiter-fe-bloom' | 'arbiter-be-bloom';
  area: 'Frontend' | 'Backend';
  displayOwner: 'chillsodealwayd' | 'Bloom';
  defaultAssignee: string;
  parentIssues: string;
  ownedModules: string;
  defaultTitle: string;
  defaultLabels: string[];
  summary: string;
  defaultBody: string;
}

export const ARBITER_FE_BE_SPLIT: ArbiterSplitIssueSpec[] = [
  {
    id: 'arbiter-fe-chillsodealwayd',
    area: 'Frontend',
    displayOwner: 'chillsodealwayd',
    defaultAssignee: 'alwaysalearner1234',
    parentIssues: 'Parent: #9 (builds on #3)',
    ownedModules: 'Intake UI & 2D Live Generation Overlay',
    defaultTitle:
      '[Arbiter FE - chillsodealwayd] Build 6-Parameter Starting-Design Intake UI & Live 2D Canvas Generation Feed',
    defaultLabels: ['frontend', 'enhancement', 'track-1', 'arbiter-hacks'],
    summary:
      'Structured intake flow (family size, plot dimensions, lifestyle, privacy, climate, budget) driving live room-by-room updates on the 2D Floor Plan canvas.',
    defaultBody: `### Parent Issue
Part of #9 (builds on #3)

### Assignee
chillsodealwayd (\`alwaysalearner1234\`)

### Layer & Zero-Collision Boundary
- **Layer:** Frontend (Starting-Design Intake & 2D Floor Plan Generation UI)
- **Owned UI Modules:** Conversational 6-parameter intake drawer/wizard and live WebMCP generation step feed inside the **2D Floor Plan** workspace.
- **No Collision With Bloom:** Bloom owns 3D Orbit, Walk Mode, Starter Interiors, Inspector Diagnostic Badges, and the Export Modal. Both UIs subscribe to the single canonical project model.

### Scope & Deliverables
1. **Structured 6-Parameter Intake Flow:**
   - Capture **family size**, **plot dimensions**, **lifestyle**, **privacy needs**, **climate**, and **budget** with clear defaults and validation.
2. **Live WebMCP Agent Canvas Feedback:**
   - Stream/display agent \`Inspect\` and \`Design\` steps in real time so the homeowner watches a valid starting floor plan assemble live on the 2D canvas.
3. **Generative Rejection Alerts:**
   - Surface clear inline feedback if a generative step is rejected by geometry validation, keeping canonical project state intact.

### Acceptance Criteria
- [ ] Intake UI captures all 6 parameters cleanly and triggers the WebMCP starting-design generator.
- [ ] Generated rooms, walls, and openings appear live on the 2D Floor Plan canvas via canonical state.
- [ ] Zero file overlap with Bloom's 3D Orbit, Walk Mode, Inspector Badges, or Export UI.`,
  },
  {
    id: 'arbiter-be-chillsodealwayd',
    area: 'Backend',
    displayOwner: 'chillsodealwayd',
    defaultAssignee: 'alwaysalearner1234',
    parentIssues: 'Parent: #9 & #10 (builds on #7)',
    ownedModules: 'generator/ & validation/ (Pure Domain Evaluators)',
    defaultTitle:
      '[Arbiter BE - chillsodealwayd] Build Prompt-to-Canonical-Model Generator, Deeper Diagnostic Evaluators & Geometry Tests',
    defaultLabels: ['backend', 'enhancement', 'validation', 'arbiter-hacks'],
    summary:
      'Prompt-to-model generation logic + deeper daylighting, cross-ventilation, privacy zoning, accessibility, and climate orientation evaluators + unit/validation tests.',
    defaultBody: `### Parent Issues
Part of #9 and #10 (builds on #7)

### Assignee
chillsodealwayd (\`alwaysalearner1234\`)

### Layer & Zero-Collision Boundary
- **Layer:** Backend (Generative Planner & Deeper Diagnostic Evaluators)
- **Owned Server/Domain Modules:** \`generator/\` (6-parameter prompt-to-model planner) and \`validation/\` (deeper habitability, accessibility, and climate evaluators + unit tests).
- **No Collision With Bloom:** Bloom's WebMCP router (\`tools/\`), canonical state store (\`state/\`), and exporters (\`export/\`) call your pure generator and evaluator functions without editing \`generator/\` or \`validation/\`.

### Scope & Deliverables
1. **Prompt-to-Canonical-Model Generator (\`#9\`):**
   - Translate the 6 intake parameters (family size, plot, lifestyle, privacy, climate, budget) into valid typed architectural tool sequences (\`Inspect\`, \`Design\`).
   - Reject invalid generative geometry atomically so canonical project state is never corrupted.
2. **Deeper Habitability, Accessibility & Climate Evaluators (\`#10\`):**
   - Implement pure diagnostic evaluators returning structured findings for: **deeper daylighting**, **cross-ventilation**, **privacy zoning**, **accessibility clearances**, and **climate-responsive orientation guidance**.
3. **Unit & Validation Test Suite (\`#9\` & \`#10\`):**
   - Verify invalid generative geometry is rejected cleanly and diagnostic evaluators handle edge cases safely.

### Acceptance Criteria
- [ ] Generator produces valid, rule-checked starting layouts from the 6 intake parameters without state corruption.
- [ ] Diagnostic evaluators output structured severity + actionable messages for all 5 deeper analysis categories.
- [ ] Automated unit/validation tests pass for invalid geometry rejection and edge cases.`,
  },
  {
    id: 'arbiter-fe-bloom',
    area: 'Frontend',
    displayOwner: 'Bloom',
    defaultAssignee: '',
    parentIssues: 'Parent: #9 & #10 (builds on #6)',
    ownedModules: '3D Orbit, Walk Mode, Starter Interiors & Inspector Diagnostic UI',
    defaultTitle:
      '[Arbiter FE - Bloom] Upgrade Multi-Floor 3D/Walk Mode, Starter Interiors, Inspector Diagnostic Badges & Boundary UI',
    defaultLabels: ['frontend', 'enhancement', '3d-orbit', 'arbiter-hacks'],
    summary:
      'Multi-floor stair ergonomics in 3D Orbit & Walk Mode, starter furniture/materials/lighting, actionable inspector diagnostic badges, and visible advisory boundary notice.',
    defaultBody: `### Parent Issues
Part of #9 and #10 (builds on #6)

### Assignee
Bloom

### Layer & Zero-Collision Boundary
- **Layer:** Frontend (Multi-Floor 3D/Walk Mode, Interiors & Inspector Diagnostics UI)
- **Owned UI Modules:** **3D Orbit**, **Walk Mode**, starter furniture/materials/lighting renderer, **Inspector Diagnostic Badges**, **Advisory Boundary Notice**, and Export Trigger UI.
- **No Collision With chillsodealwayd:** Consumes canonical model state and diagnostic outputs read-only; does not edit chillsodealwayd's 6-parameter Intake UI or 2D Floor Plan Canvas.

### Scope & Deliverables
1. **Multi-Floor 3D Orbit, Walk Mode & Starter Interiors (\`#9\`):**
   - Improve multi-floor stair transitions and navigation ergonomics across **3D Orbit** and **Walk Mode**.
   - Render starter furniture layouts and richer materials/lighting so generated rooms feel immediately legible.
2. **Actionable Inspector Diagnostic Badges (\`#10\`):**
   - Render clear badges and remediation hints for **deeper daylighting**, **cross-ventilation**, **privacy zoning**, **accessibility clearances**, and **climate orientation**.
3. **Visible Advisory Boundary Notice & Export Trigger (\`#10\`):**
   - Display a persistent advisory notice beside diagnostics (early-stage exploration only; not official BIM, structural engineering, energy certification, or permit review) plus one-click **SVG / JSON / CAD-BIM** export controls.

### Acceptance Criteria
- [ ] Multi-floor 3D Orbit and Walk Mode stair transitions work smoothly with starter interiors and lighting.
- [ ] Inspector displays actionable diagnostic badges for all 5 deeper analysis categories alongside the advisory boundary notice.
- [ ] Zero file overlap with chillsodealwayd's Intake UI or 2D Floor Plan components.`,
  },
  {
    id: 'arbiter-be-bloom',
    area: 'Backend',
    displayOwner: 'Bloom',
    defaultAssignee: '',
    parentIssues: 'Parent: #9 & #10 (builds on #5)',
    ownedModules: 'tools/, state/ & export/ (WebMCP Wiring & Structured Exporters)',
    defaultTitle:
      '[Arbiter BE - Bloom] Enforce Shared Canonical Contract, WebMCP Tool Wiring & SVG/JSON/CAD-BIM Handoff Exports',
    defaultLabels: ['backend', 'enhancement', 'api', 'arbiter-hacks'],
    summary:
      'Shared canonical model contract across WebMCP tools (Inspect, Design, Measure/Validate, Present/Export), SVG/JSON/CAD-BIM handoff exporters, and exporter tests.',
    defaultBody: `### Parent Issues
Part of #9 and #10 (builds on #5)

### Assignee
Bloom

### Layer & Zero-Collision Boundary
- **Layer:** Backend (Canonical State Contract, WebMCP Tool Router & Structured Exporters)
- **Owned Server/API Modules:** \`tools/\` (WebMCP typed tool router), \`state/\` (single canonical project store), and \`export/\` (SVG, JSON, and CAD/BIM handoff exporters + tests).
- **No Collision With chillsodealwayd:** Calls chillsodealwayd's generator and diagnostic evaluator functions from \`tools/\` without editing \`generator/\` or \`validation/\`.

### Scope & Deliverables
1. **Shared Canonical Model Contract & WebMCP Tool Wiring (\`#9\` & \`#10\`):**
   - Wire \`Inspect\`, \`Design\`, \`Measure/Validate\`, and \`Present/Export\` WebMCP tools to the single canonical project model with zero duplicate state.
   - Connect chillsodealwayd's starting-design generator and deeper diagnostic evaluators cleanly through typed tool responses.
2. **Structured Export & Architect Handoff Pipeline (\`#10\`):**
   - Strengthen **SVG**, **JSON**, and **CAD/BIM handoff-ready metadata/schema** exports so homeowners can hand a clean starting concept to a licensed architect.
3. **Exporter Safety & Unit Tests (\`#10\`):**
   - Add unit/validation tests confirming exporters handle edge cases and invalid geometry safely without breaking project state.

### Acceptance Criteria
- [ ] All WebMCP tool calls read/write the single canonical model with zero state duplication.
- [ ] SVG, JSON, and CAD/BIM handoff-ready exports generate cleanly with advisory metadata included.
- [ ] Unit/validation tests verify exporter safety on edge cases and invalid geometry.`,
  },
];

