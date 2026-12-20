import {
  CanonicalProjectModel,
  CompassDirection,
  OpeningSpec,
  PlotSpec,
  RoomPolygon,
  RoomKind,
  StaircaseSpec,
} from '../contracts/canonicalModel';

export interface SanitizeResult {
  model: CanonicalProjectModel;
  warnings: string[];
}

const ROOM_KINDS: RoomKind[] = [
  'living',
  'kitchen',
  'bedroom',
  'bathroom',
  'study',
  'corridor',
  'stairwell',
  'entry',
];

const COMPASS_DIRECTIONS: CompassDirection[] = ['north', 'east', 'south', 'west'];

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const positive = (value: unknown, fallback: number): number =>
  isFiniteNumber(value) && value > 0 ? value : fallback;

const nonNegative = (value: unknown, fallback: number): number =>
  isFiniteNumber(value) && value >= 0 ? value : fallback;

const round2 = (value: number): number => Math.round(value * 100) / 100;

/**
 * Produces a defensive copy of the canonical model for exporters.
 * Invalid rooms, orphan openings and orphan stairs are dropped with warnings
 * instead of throwing, and the caller's model is never mutated.
 */
export function sanitizeModel(raw: CanonicalProjectModel): SanitizeResult {
  const warnings: string[] = [];

  if (!raw || typeof raw !== 'object') {
    throw new Error('Cannot export: canonical project model is missing.');
  }

  const rawPlot = (raw.plot ?? {}) as Partial<PlotSpec>;
  const widthM = positive(rawPlot.widthM, 1);
  const depthM = positive(rawPlot.depthM, 1);
  if (widthM !== rawPlot.widthM) {
    warnings.push('Plot width was missing or invalid; fell back to 1.0 m.');
  }
  if (depthM !== rawPlot.depthM) {
    warnings.push('Plot depth was missing or invalid; fell back to 1.0 m.');
  }

  const frontSetbackM = Math.min(nonNegative(rawPlot.frontSetbackM, 0), depthM);
  const rearSetbackM = Math.min(nonNegative(rawPlot.rearSetbackM, 0), depthM);
  const sideSetbackM = Math.min(nonNegative(rawPlot.sideSetbackM, 0), widthM / 2);
  const frontOrientation = COMPASS_DIRECTIONS.includes(
    rawPlot.frontOrientation as CompassDirection
  )
    ? (rawPlot.frontOrientation as CompassDirection)
    : 'north';

  const plot: PlotSpec = {
    widthM: round2(widthM),
    depthM: round2(depthM),
    frontSetbackM: round2(frontSetbackM),
    sideSetbackM: round2(sideSetbackM),
    rearSetbackM: round2(rearSetbackM),
    frontOrientation,
  };

  const rooms: RoomPolygon[] = [];
  const rawRooms = Array.isArray(raw.rooms) ? raw.rooms : [];
  for (const room of rawRooms) {
    const valid =
      room &&
      typeof room.id === 'string' &&
      room.id.length > 0 &&
      isFiniteNumber(room.x) &&
      isFiniteNumber(room.y) &&
      isFiniteNumber(room.width) &&
      isFiniteNumber(room.height) &&
      room.width > 0 &&
      room.height > 0 &&
      isFiniteNumber(room.floorIndex) &&
      room.floorIndex >= 0;

    if (!valid) {
      warnings.push(`Dropped invalid room "${String(room?.id ?? 'unknown')}" from export.`);
      continue;
    }

    rooms.push({
      id: room.id,
      name: typeof room.name === 'string' && room.name.length > 0 ? room.name : room.id,
      kind: ROOM_KINDS.includes(room.kind) ? room.kind : 'entry',
      floorIndex: Math.floor(room.floorIndex),
      x: round2(room.x),
      y: round2(room.y),
      width: round2(room.width),
      height: round2(room.height),
      isPrivateZone: Boolean(room.isPrivateZone),
    });
  }

  if (rawRooms.length > 0 && rooms.length === 0) {
    warnings.push('No valid rooms remained after sanitization.');
  }

  const roomIds = new Set(rooms.map((room) => room.id));

  const openings: OpeningSpec[] = [];
  const rawOpenings = Array.isArray(raw.openings) ? raw.openings : [];
  for (const opening of rawOpenings) {
    const valid =
      opening &&
      typeof opening.id === 'string' &&
      roomIds.has(opening.roomId) &&
      isFiniteNumber(opening.offsetM) &&
      opening.offsetM >= 0 &&
      isFiniteNumber(opening.widthM) &&
      opening.widthM > 0 &&
      COMPASS_DIRECTIONS.includes(opening.wall);

    if (!valid) {
      warnings.push(
        `Dropped invalid opening "${String(opening?.id ?? 'unknown')}" from export.`
      );
      continue;
    }

    openings.push({ ...opening, offsetM: round2(opening.offsetM), widthM: round2(opening.widthM) });
  }

  const stairs: StaircaseSpec[] = [];
  const rawStairs = Array.isArray(raw.stairs) ? raw.stairs : [];
  for (const stair of rawStairs) {
    const valid =
      stair &&
      typeof stair.id === 'string' &&
      roomIds.has(stair.roomId) &&
      isFiniteNumber(stair.riserHeightM) &&
      isFiniteNumber(stair.treadDepthM) &&
      isFiniteNumber(stair.stepCount) &&
      stair.stepCount > 0 &&
      isFiniteNumber(stair.widthM) &&
      stair.widthM > 0 &&
      isFiniteNumber(stair.headroomClearanceM);

    if (!valid) {
      warnings.push(`Dropped invalid staircase "${String(stair?.id ?? 'unknown')}" from export.`);
      continue;
    }

    stairs.push({ ...stair });
  }

  const model: CanonicalProjectModel = {
    id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : 'canonical-project',
    name: typeof raw.name === 'string' && raw.name.length > 0 ? raw.name : 'ArchMorph Concept',
    version: isFiniteNumber(raw.version) ? raw.version : 0,
    plot,
    rooms,
    openings,
    stairs,
  };

  return { model, warnings };
}

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.length > 0 ? slug : 'archmorph-concept';
}
