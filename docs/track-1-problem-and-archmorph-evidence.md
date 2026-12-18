# Track 1: Early Home Design Problem Statement & ArchMorph Evidence

**Owner:** `chillsodealwayd` (`alwaysalearner1234`)  
**Issues Covered:** `#1` (Problem Statement & Evidence), `#4` (Track 1 Submission Deliverable)  
**Notebook:** Overcoming Complexity in Early Home Design  

---

## 1. Core Problem Statement & Target Audience

Prospective homeowners and non-professional designers who want to explore family home concepts before hiring a licensed architect face steep spatial and technical barriers. When untrained users attempt to translate lifestyle ideas into floor plans using pen, paper, or generic 2D drawing tools (such as Figma), they lack spatial feedback and architectural constraints—making it difficult to judge room adjacencies, circulation clearances, site setbacks, stair proportions, and how a flat 2D layout will feel in 3D.

---

## 2. Specific Early-Stage Failure Modes

Without architectural training or domain-aware validation, early home concepts routinely break across three categories:

1. **Geometric & Layout Errors**
   - Misaligned room edges leaving thin gaps ("wall slivers").
   - Unintended overlapping room polygons.
   - Disconnected rooms with no valid circulation path, missing exterior access, or doors/windows placed outside wall boundaries.
2. **Staircase Geometry & Headroom Errors**
   - Miscalculating step rise, tread depth, and staircase pitch.
   - Omitting intermediate or top/bottom stairwell landings.
   - Violating statutory headroom clearances (e.g., 2.0 m minimum headroom reference standard in England, per Home Planner).
3. **Habitability & Envelope Constraints**
   - Intruding into plot setbacks.
   - Insufficient daylighting or missing cross/natural ventilation paths.
   - Undersized corridor clearances and missing bedroom egress (escape) openings.

---

## 3. Mapping Failure Modes to ArchMorph Solution Evidence

ArchMorph is a browser-based **Human + Agent Architecture Studio** where human designers and an AI agent collaborate on **one canonical live model** synchronized across **Floor Plan (2D)**, **3D Orbit**, and **Walk Mode**, backed by typed architectural tools (57 tools documented on Devpost; 63 operations on ArchMorph Studio) covering inspect, design, measure, validate, and export.

| Early Failure Mode | ArchMorph Automated Mechanism | Evidence & Deliverable Outcome |
| :--- | :--- | :--- |
| Wall slivers & misalignments | Automatic edge alignment (`alignEdges`) | Adjacent room walls snap cleanly within tolerance to eliminate thin gaps. |
| Overlapping rooms & invalid topology | Operation-level room overlap prevention | Rejects intersecting room polygons before committing state and flags disconnected rooms or invalid openings. |
| Stair pitch, landing & headroom errors | Explicit stairwell landing & headroom validation | Verifies rise, tread, pitch, explicit landings, and minimum 2.0 m headroom clearance. |
| Habitability & site envelope violations | Automated habitability reviews & live metrics | Evaluates plot setbacks, daylighting, natural ventilation, corridor clearances, bedroom egress, gross covered area, plot coverage, and FAR. |
| 2D-to-3D spatial comprehension gap | Canonical 2D / 3D Orbit / Walk Mode sync | Demonstrated in Boardify's *ArchMorph & Sukoon House* showcase with live 3D cutaway walkthroughs and egress/corridor validation. |

---

## 4. Primary Sources Cited

- `Screenshot 2026-12-18 182625.png` — Problem definition, target audience, and ArchMorph evidence.
- **ArchMorph | Devpost** — https://devpost.com/software/archmorph
- **ArchMorph Studio** — https://archmorph-studio.musfk.chatgpt.site/
- **Boardify Showcase** — https://www.boardify.live/showcase
- **Home Planner Staircase Guide** — https://homeplannerapp.com/blog/5-modern-staircase-design-ideas-to-renovate-your-home
