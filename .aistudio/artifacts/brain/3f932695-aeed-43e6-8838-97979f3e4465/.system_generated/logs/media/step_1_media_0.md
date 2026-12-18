# ArchMorph — 3-Day Submission Plan, Work Split & Issue Prompts

**Team:** `chillsodealwayd` (Me) & `Bloom`  
**Timeline:** 3 Days Remaining to Submit  
**Notebook:** Overcoming Complexity in Early Home Design

---

## 1. 3-Day Submission Schedule

| Day | `chillsodealwayd` (Track 1) | `Bloom` (Track 2) | Joint Milestone |
| :--- | :--- | :--- | :--- |
| **Day 1** | Raise Track 1 issue; draft problem statement, target audience, and early failure modes (wall slivers, room overlaps, stair geometry/headroom, habitability). | Raise Track 2 issue; draft historical tooling comparison (professional BIM/CAD vs. consumer 3D/2D apps) and visualization/change-order gaps. | Both issues raised and initial drafts completed. |
| **Day 2** | Map each failure mode to ArchMorph's 57/63 typed tools, canonical 2D/3D/Walk Mode workflow, and Boardify showcase evidence. | Document remaining certification boundaries (official BIM, structural engineering, energy certification, permit reviews) using HUD & BluEntCAD sources. | Cross-review each other's drafts and verify all source citations. |
| **Day 3** | Finalize Track 1 deliverables, check acceptance criteria, and merge into final submission package. | Finalize Track 2 deliverables, check acceptance criteria, and merge into final submission package. | Final polish, file verification, and submission. |

---

## 2. Files & Deliverables We Will Have

### Reference & Planning Files (Already Available)
- **`archmorph-submission-plan.md`** — This combined 3-day submission plan, file inventory, work split, and ready-to-use issue prompts.
- **`early-home-design-split.md`** — Initial 2-person content split between Me and Bloom based on the two primary screenshots.
- **`Research_report__Problem_statement_in_early_home_design.md`** — Full synthesized research report covering the 6 supporting web/PDF sources.

### Target Submission Files (To Be Produced from Issues)
- **`track-1-problem-and-archmorph-evidence.md`** *(Owner: `chillsodealwayd`)* — Problem statement, non-professional pain points, and ArchMorph/Boardify solution mapping.
- **`track-2-tooling-gaps-and-limitations.md`** *(Owner: `Bloom`)* — Historical CAD/BIM vs. consumer 3D landscape, visualization/cost gaps, and formal certification boundaries.
- **`final-submission-brief.md`** *(Joint)* — Combined, submission-ready document merging Track 1 and Track 2 with unified citations.

---

## 3. Work Division Overview

* **Track 1 — `chillsodealwayd` (Me): Problem Definition, User Pain Points & Solution Evidence**  
  Focuses on **who** faces early home design barriers, **what** goes wrong when non-professionals design without training (geometric, stair, and habitability errors), and **how** ArchMorph's human + agent workflow solves those early-stage issues.

* **Track 2 — `Bloom`: Historical Tooling Landscape, Industry Gaps & Formal Limitations**  
  Focuses on **what** past tools (professional BIM/CAD vs. consumer 3D apps) solved, **why** a middle-ground gap remained (visualization failures, steep learning curves, uncoordinated revisions), and **where** automated concept checks still stop short of formal certification.

---

## 4. Issue Prompt 1: `chillsodealwayd` (Me)

```markdown
### Issue Title
[Track 1 - chillsodealwayd] Define Early Home Design Problem Statement, User Pain Points & ArchMorph Solution Evidence

### Assignee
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
- `Screenshot 2026-12-18 182625.png` (Problem, Who faces it, ArchMorph evidence)
- ArchMorph | Devpost (`https://devpost.com/software/archmorph`)
- ArchMorph Studio (`https://archmorph-studio.musfk.chatgpt.site/`)
- Boardify Showcase (`https://www.boardify.live/showcase`)
- Home Planner Staircase Guide (`https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home`)

### Scope & Deliverables
1. Document the **core problem statement** and **target audience** (prospective homeowners / non-professional designers).
2. Detail the **specific failure modes** in early-stage home design (wall slivers, room overlaps, stair geometry/headroom, setbacks, daylighting, ventilation, egress).
3. Map each failure mode to **ArchMorph's automated checks and canonical 2D/3D/Walk Mode workflow** as supporting evidence.

### Acceptance Criteria
- [ ] Clearly separates user pain points from technical solution evidence.
- [ ] Includes concrete examples of geometric, stair, and habitability checks.
- [ ] Cites all relevant primary sources (ArchMorph Devpost/Studio, Boardify, Home Planner, Screenshot 1).
```

---

## 5. Issue Prompt 2: `Bloom`

```markdown
### Issue Title
[Track 2 - Bloom] Analyze Historical Tooling Landscape, Market Gaps & Remaining Certification Limitations

### Assignee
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
- `Screenshot 2026-12-18 182638.png` (What past tools solved, What gap was left, Remaining gap)
- BluEntCAD — BIM for Residential Construction (`https://www.bluentcad.com/blog/bim-for-residential-construction`)
- U.S. HUD — Residential Structural Design Guide, 2nd Ed. (`https://www.huduser.gov/publications/pdf/residential.pdf`)
- Research Report (`Research report: Problem statement in early home design`)

### Scope & Deliverables
1. Compare **professional BIM/CAD tools** vs. **consumer 3D/2D apps** and explain why neither serves non-professional early concept design well.
2. Quantify/explain the **visualization and coordination gap** in residential design (2D plan misunderstandings, uncoordinated revisions, change-order costs).
3. Explicitly define the **boundary and remaining gaps** of automated tools like ArchMorph—distinguishing early concept validation from official BIM authoring, structural engineering, energy certification, and building permits.

### Acceptance Criteria
- [ ] Contrasts professional BIM/CAD capabilities against consumer 3D app limitations.
- [ ] Incorporates residential industry context (visualization gap, cost of late changes, where full BIM is overkill).
- [ ] Clearly lists all four non-covered areas (official BIM, structural engineering, energy certification, permit reviews) with source grounding.
```
