import {
  CanonicalProjectModel,
  ClimateZone,
  DiagnosticFinding,
  OpeningSpec,
  PlotSpec,
  RoomPolygon,
  SiteEnvelopeMetrics,
  StaircaseSpec,
  ValidationReport,
} from '../contracts/canonicalModel';
import {
  alignEdges,
  detectRoomOverlaps,
  validatePlotSetbacks,
  validateTopologyAndOpenings,
} from '../geometry/edgeAlignment';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export function computeSiteMetrics(plot: PlotSpec, rooms: RoomPolygon[]): SiteEnvelopeMetrics {
  const plotAreaSqM = round2(Math.max(0.01, plot.widthM * plot.depthM));
  const groundRooms = rooms.filter((r) => r.floorIndex === 0);
  const grossCoveredAreaSqM = round2(
    groundRooms.reduce((acc, r) => acc + Math.max(0, r.width * r.height), 0)
  );
  const totalFloorAreaSqM = round2(
    rooms.reduce((acc, r) => acc + Math.max(0, r.width * r.height), 0)
  );
  const plotCoveragePct = round2((grossCoveredAreaSqM / plotAreaSqM) * 100);
  const floorAreaRatio = round2(totalFloorAreaSqM / plotAreaSqM);

  return {
    plotAreaSqM,
    grossCoveredAreaSqM,
    totalFloorAreaSqM,
    plotCoveragePct,
    floorAreaRatio,
  };
}

export function validateStaircases(stairs: StaircaseSpec[]): DiagnosticFinding[] {
  const findings: DiagnosticFinding[] = [];

  for (const stair of stairs) {
    if (stair.riserHeightM > 0.195 || stair.riserHeightM < 0.14) {
      findings.push({
        id: `stair-riser-${stair.id}`,
        category: 'staircase',
        severity: 'error',
        roomId: stair.roomId,
        title: 'Stair riser height out of ergonomic range',
        detail: `Riser is ${stair.riserHeightM.toFixed(2)} m (target 0.14–0.19 m).`,
        remediation: 'Adjust step count or floor-to-floor height.',
      });
    }

    if (stair.treadDepthM < 0.24) {
      findings.push({
        id: `stair-tread-${stair.id}`,
        category: 'staircase',
        severity: 'error',
        roomId: stair.roomId,
        title: 'Stair tread depth too shallow',
        detail: `Tread depth is ${stair.treadDepthM.toFixed(2)} m (minimum 0.24 m).`,
        remediation: 'Increase stairwell run length.',
      });
    }

    const pitchDeg = (Math.atan2(stair.riserHeightM, stair.treadDepthM) * 180) / Math.PI;
    if (pitchDeg > 42) {
      findings.push({
        id: `stair-pitch-${stair.id}`,
        category: 'staircase',
        severity: 'error',
        roomId: stair.roomId,
        title: 'Staircase pitch exceeds residential limit',
        detail: `Pitch is ${pitchDeg.toFixed(1)} deg (maximum 42 deg).`,
        remediation: 'Increase tread depth or add a switchback landing.',
      });
    }

    if (!stair.hasBottomLanding || !stair.hasTopLanding) {
      findings.push({
        id: `stair-landing-${stair.id}`,
        category: 'staircase',
        severity: 'error',
        roomId: stair.roomId,
        title: 'Missing explicit stairwell landing',
        detail: 'Both bottom and top stairwell landings are required for safe circulation.',
        remediation: 'Reserve at least 0.90 m landing clearance at top and bottom.',
      });
    }

    if (stair.headroomClearanceM < 2.0) {
      findings.push({
        id: `stair-headroom-${stair.id}`,
        category: 'staircase',
        severity: 'error',
        roomId: stair.roomId,
        title: 'Insufficient staircase headroom clearance',
        detail: `Headroom is ${stair.headroomClearanceM.toFixed(2)} m (minimum 2.00 m required).`,
        remediation: 'Open upper-floor stairwell void or shift slab opening.',
      });
    }
  }

  if (stairs.length > 0 && findings.length === 0) {
    findings.push({
      id: 'stair-ok',
      category: 'staircase',
      severity: 'pass',
      title: 'Staircase geometry & 2.0 m headroom verified',
      detail: `${stairs.length} stair assembly checked for rise, tread, pitch, landings, and headroom.`,
    });
  }

  return findings;
}

export function evaluateDeeperDiagnostics(
  model: CanonicalProjectModel,
  climate: ClimateZone = 'temperate'
): DiagnosticFinding[] {
  const findings: DiagnosticFinding[] = [];
  const openingsByRoom = new Map<string, OpeningSpec[]>();
  for (const op of model.openings) {
    const arr = openingsByRoom.get(op.roomId) ?? [];
    arr.push(op);
    openingsByRoom.set(op.roomId, arr);
  }

  // 1. Deeper Daylighting (window-to-floor area ratio & room depth reach)
  const habitableRooms = model.rooms.filter(
    (r) => r.kind === 'living' || r.kind === 'kitchen' || r.kind === 'bedroom' || r.kind === 'study'
  );
  let lowDaylightCount = 0;
  for (const room of habitableRooms) {
    const roomOps = openingsByRoom.get(room.id) ?? [];
    const windowOps = roomOps.filter((o) => o.kind === 'window' || o.kind === 'egress-window');
    const approxGlazingArea = windowOps.reduce((sum, w) => sum + w.widthM * 1.4, 0);
    const floorArea = room.width * room.height;
    const ratio = floorArea > 0 ? approxGlazingArea / floorArea : 0;

    if (windowOps.length === 0 || ratio < 0.1) {
      lowDaylightCount++;
      findings.push({
        id: `daylight-${room.id}`,
        category: 'daylighting',
        severity: windowOps.length === 0 ? 'error' : 'warning',
        roomId: room.id,
        title: `Low daylighting ratio in ${room.name}`,
        detail: `Estimated glazing-to-floor ratio is ${(ratio * 100).toFixed(1)}% (target >= 10%).`,
        remediation: 'Widen exterior window or add secondary glazing.',
      });
    }
  }
  if (habitableRooms.length > 0 && lowDaylightCount === 0) {
    findings.push({
      id: 'daylight-pass',
      category: 'daylighting',
      severity: 'pass',
      title: 'Deeper daylighting ratio met across habitable rooms',
      detail: `All ${habitableRooms.length} habitable rooms achieve >= 10% daylight aperture ratio.`,
    });
  }

  // 2. Cross-Ventilation (dual-wall operable openings on primary living/bedroom spaces)
  const crossVentTargets = model.rooms.filter((r) => r.kind === 'living' || r.kind === 'bedroom');
  let singleAspectCount = 0;
  for (const room of crossVentTargets) {
    const operableWalls = new Set(
      (openingsByRoom.get(room.id) ?? [])
        .filter((o) => o.operable && (o.kind === 'window' || o.kind === 'egress-window' || o.kind === 'exterior-door'))
        .map((o) => o.wall)
    );
    if (operableWalls.size < 2) {
      singleAspectCount++;
      findings.push({
        id: `vent-${room.id}`,
        category: 'cross-ventilation',
        severity: 'warning',
        roomId: room.id,
        title: `Single-aspect ventilation in ${room.name}`,
        detail: `Operable openings appear on ${operableWalls.size} wall(s); dual-aspect improves passive cooling.`,
        remediation: 'Add an operable window on an adjacent or opposite exterior wall.',
      });
    }
  }
  if (crossVentTargets.length > 0 && singleAspectCount === 0) {
    findings.push({
      id: 'vent-pass',
      category: 'cross-ventilation',
      severity: 'pass',
      title: 'Cross-ventilation paths active',
      detail: 'Living and sleeping spaces have operable openings across multiple wall orientations.',
    });
  }

  // 3. Privacy Zoning (bedrooms should not share direct unbuffered entry or overlap living public zones without buffer)
  const publicRooms = model.rooms.filter((r) => r.kind === 'living' || r.kind === 'kitchen' || r.kind === 'entry');
  const privateRooms = model.rooms.filter((r) => r.kind === 'bedroom' || r.kind === 'bathroom');
  const hasCorridorBuffer = model.rooms.some((r) => r.kind === 'corridor' || r.kind === 'stairwell');

  if (publicRooms.length > 0 && privateRooms.length > 0 && !hasCorridorBuffer) {
    findings.push({
      id: 'privacy-no-buffer',
      category: 'privacy-zoning',
      severity: 'warning',
      title: 'Limited acoustic/visual privacy buffer',
      detail: 'Bedrooms sit adjacent to public living zones without a corridor or stairwell buffer.',
      remediation: 'Insert a hallway/circulation buffer between social and sleeping rooms.',
    });
  } else if (privateRooms.length > 0) {
    findings.push({
      id: 'privacy-pass',
      category: 'privacy-zoning',
      severity: 'pass',
      title: 'Privacy zoning separation verified',
      detail: 'Public social spaces are buffered from private bedrooms and bathrooms.',
    });
  }

  // 4. Accessibility Clearances (corridor >= 1.05m, entry door >= 0.90m)
  const corridors = model.rooms.filter((r) => r.kind === 'corridor');
  const narrowCorridors = corridors.filter((c) => Math.min(c.width, c.height) < 1.05);
  const exteriorDoors = model.openings.filter((o) => o.kind === 'exterior-door');
  const narrowEntry = exteriorDoors.some((d) => d.widthM < 0.9);

  if (narrowCorridors.length > 0 || narrowEntry) {
    findings.push({
      id: 'accessibility-warn',
      category: 'accessibility',
      severity: 'warning',
      title: 'Accessibility clearance below 1.05 m corridor / 0.90 m entry target',
      detail:
        narrowCorridors.length > 0
          ? `${narrowCorridors[0].name} clear width is ${Math.min(narrowCorridors[0].width, narrowCorridors[0].height).toFixed(2)} m.`
          : 'Primary exterior door width is below 0.90 m.',
      remediation: 'Widen corridors to >= 1.05 m and main entry door to >= 0.90 m.',
    });
  } else {
    findings.push({
      id: 'accessibility-pass',
      category: 'accessibility',
      severity: 'pass',
      title: 'Accessibility clearances met',
      detail: 'Primary entry (>= 0.90 m) and corridor widths (>= 1.05 m) satisfy step-free concept targets.',
    });
  }

  // 5. Climate-Responsive Orientation Guidance
  const frontDir = model.plot.frontOrientation;
  const climateAdvice =
    climate === 'hot-dry'
      ? 'Minimize west-facing glazing and group shaded courtyard/veranda massing.'
      : climate === 'warm-humid'
      ? 'Prioritize elongated east-west layout for cross-breezes and deep roof overhangs.'
      : climate === 'cold'
      ? 'Concentrate primary living glazing toward south solar gain and buffer north-facing utility rooms.'
      : 'Balance south-east morning daylight in living spaces with shaded west summer apertures.';

  findings.push({
    id: `climate-${climate}`,
    category: 'climate-orientation',
    severity: 'pass',
    title: `Climate orientation guidance (${climate} · front ${frontDir})`,
    detail: climateAdvice,
  });

  return findings;
}

export function validateModel(
  rawModel: CanonicalProjectModel,
  climate: ClimateZone = 'temperate'
): { alignedModel: CanonicalProjectModel; report: ValidationReport } {
  const { rooms: snappedRooms, snappedCount, sliversEliminated } = alignEdges(rawModel.rooms);
  const alignedModel: CanonicalProjectModel = {
    ...rawModel,
    rooms: snappedRooms,
  };

  const metrics = computeSiteMetrics(alignedModel.plot, alignedModel.rooms);
  const findings: DiagnosticFinding[] = [];

  if (snappedCount > 0) {
    findings.push({
      id: 'geom-snapped',
      category: 'geometry',
      severity: 'pass',
      title: `Auto-aligned ${snappedCount} wall edge(s)`,
      detail: `Eliminated ${sliversEliminated.length} wall sliver(s) within 0.25 m snap tolerance.`,
    });
  }

  const overlaps = detectRoomOverlaps(alignedModel.rooms);
  for (const ov of overlaps) {
    findings.push({
      id: `geom-overlap-${ov.roomA.id}-${ov.roomB.id}`,
      category: 'geometry',
      severity: 'error',
      roomId: ov.roomA.id,
      title: `Room overlap: ${ov.roomA.name} & ${ov.roomB.name}`,
      detail: `Intersecting polygon overlap of ${ov.overlapAreaSqM.toFixed(2)} m^2.`,
      remediation: 'Separate room boundaries so rooms do not intersect.',
    });
  }

  const setbackViolations = validatePlotSetbacks(alignedModel.rooms, alignedModel.plot);
  for (const r of setbackViolations) {
    findings.push({
      id: `setback-${r.id}`,
      category: 'setback',
      severity: 'error',
      roomId: r.id,
      title: `Setback boundary violation: ${r.name}`,
      detail: `Room extends outside buildable envelope (front ${alignedModel.plot.frontSetbackM} m, side ${alignedModel.plot.sideSetbackM} m, rear ${alignedModel.plot.rearSetbackM} m).`,
      remediation: 'Shrink footprint or move room inside setback lines.',
    });
  }

  const topology = validateTopologyAndOpenings(alignedModel.rooms, alignedModel.openings);
  for (const r of topology.disconnectedRooms) {
    findings.push({
      id: `geom-disconnected-${r.id}`,
      category: 'geometry',
      severity: 'error',
      roomId: r.id,
      title: `Disconnected room: ${r.name}`,
      detail: 'Room does not share an accessible boundary with the main floor graph.',
      remediation: 'Snap room adjacent to a corridor or living zone.',
    });
  }
  if (topology.missingExteriorAccess) {
    findings.push({
      id: 'geom-no-exterior-door',
      category: 'geometry',
      severity: 'error',
      title: 'Missing exterior entry access',
      detail: 'Floor plan must contain at least one exterior entry door.',
      remediation: 'Place an exterior door on the entry or living perimeter wall.',
    });
  }
  for (const op of topology.invalidOpenings) {
    findings.push({
      id: `geom-opening-${op.id}`,
      category: 'geometry',
      severity: 'error',
      roomId: op.roomId,
      title: `Invalid opening placement (${op.kind})`,
      detail: 'Opening exceeds host wall length or references a missing room.',
      remediation: 'Adjust opening offset or width to fit inside host wall.',
    });
  }

  // Bedroom egress check
  const bedrooms = alignedModel.rooms.filter((r) => r.kind === 'bedroom');
  for (const br of bedrooms) {
    const hasEgress = alignedModel.openings.some(
      (op) => op.roomId === br.id && op.kind === 'egress-window' && op.widthM >= 0.85
    );
    if (!hasEgress) {
      findings.push({
        id: `egress-${br.id}`,
        category: 'egress',
        severity: 'error',
        roomId: br.id,
        title: `Missing bedroom egress escape opening: ${br.name}`,
        detail: 'Every bedroom requires an operable egress window >= 0.85 m wide.',
        remediation: 'Add an operable egress window on an exterior bedroom wall.',
      });
    }
  }

  findings.push(...validateStaircases(alignedModel.stairs));
  findings.push(...evaluateDeeperDiagnostics(alignedModel, climate));

  const errorCount = findings.filter((f) => f.severity === 'error').length;
  const warningCount = findings.filter((f) => f.severity === 'warning').length;
  const passCount = findings.filter((f) => f.severity === 'pass').length;

  return {
    alignedModel,
    report: {
      isValid: errorCount === 0,
      snappedWallCount: snappedCount,
      metrics,
      findings,
      errorCount,
      warningCount,
      passCount,
    },
  };
}
