import {
  CanonicalProjectModel,
  OpeningSpec,
  RoomPolygon,
  ValidationReport,
} from '../contracts/canonicalModel';
import { cloneAdvisory } from './advisory';
import { sanitizeModel, slugify } from './sanitize';
import { ExportBundle, ExportOptions } from './types';

const FLOOR_TO_FLOOR_M = 3.0;

interface BimWall {
  id: string;
  level: number;
  roomIds: string[];
  start: [number, number];
  end: [number, number];
  lengthM: number;
}

const round = (value: number, digits = 4): number =>
  Number(value.toFixed(digits));

const fmt = (value: number): string => value.toFixed(4);

function dxfLine(layer: string, x1: number, y1: number, x2: number, y2: number): string {
  return [
    '0',
    'LINE',
    '8',
    layer,
    '10',
    fmt(x1),
    '20',
    fmt(y1),
    '30',
    '0.0000',
    '11',
    fmt(x2),
    '21',
    fmt(y2),
    '31',
    '0.0000',
  ].join('\n');
}

function dxfText(layer: string, x: number, y: number, height: number, value: string): string {
  return [
    '0',
    'TEXT',
    '8',
    layer,
    '10',
    fmt(x),
    '20',
    fmt(y),
    '30',
    '0.0000',
    '40',
    fmt(height),
    '1',
    value.replace(/[\r\n]+/g, ' '),
  ].join('\n');
}

function dxfRect(layer: string, x: number, y: number, width: number, height: number): string {
  return [
    dxfLine(layer, x, y, x + width, y),
    dxfLine(layer, x + width, y, x + width, y + height),
    dxfLine(layer, x + width, y + height, x, y + height),
    dxfLine(layer, x, y + height, x, y),
  ].join('\n');
}

function openingSegment(
  opening: OpeningSpec,
  room: RoomPolygon
): { x1: number; y1: number; x2: number; y2: number } {
  const offset = opening.offsetM;
  const length = opening.widthM;
  if (opening.wall === 'north') {
    return { x1: room.x + offset, y1: room.y, x2: room.x + offset + length, y2: room.y };
  }
  if (opening.wall === 'south') {
    return {
      x1: room.x + offset,
      y1: room.y + room.height,
      x2: room.x + offset + length,
      y2: room.y + room.height,
    };
  }
  if (opening.wall === 'west') {
    return { x1: room.x, y1: room.y + offset, x2: room.x, y2: room.y + offset + length };
  }
  return {
    x1: room.x + room.width,
    y1: room.y + offset,
    x2: room.x + room.width,
    y2: room.y + offset + length,
  };
}

function collectWalls(model: CanonicalProjectModel): BimWall[] {
  const walls = new Map<string, BimWall>();

  for (const room of model.rooms) {
    const corners: Array<[[number, number], [number, number]]> = [
      [
        [room.x, room.y],
        [room.x + room.width, room.y],
      ],
      [
        [room.x + room.width, room.y],
        [room.x + room.width, room.y + room.height],
      ],
      [
        [room.x + room.width, room.y + room.height],
        [room.x, room.y + room.height],
      ],
      [
        [room.x, room.y + room.height],
        [room.x, room.y],
      ],
    ];

    for (const [start, end] of corners) {
      const roundedStart: [number, number] = [round(start[0], 2), round(start[1], 2)];
      const roundedEnd: [number, number] = [round(end[0], 2), round(end[1], 2)];
      const key =
        roundedStart.join(',') < roundedEnd.join(',')
          ? `${roundedStart.join(',')}|${roundedEnd.join(',')}`
          : `${roundedEnd.join(',')}|${roundedStart.join(',')}`;

      const existing = walls.get(key);
      if (existing) {
        if (!existing.roomIds.includes(room.id)) {
          existing.roomIds.push(room.id);
        }
        continue;
      }

      walls.set(key, {
        id: `wall-${walls.size + 1}`,
        level: room.floorIndex,
        roomIds: [room.id],
        start: roundedStart,
        end: roundedEnd,
        lengthM: round(
          Math.hypot(roundedEnd[0] - roundedStart[0], roundedEnd[1] - roundedStart[1]),
          2
        ),
      });
    }
  }

  return Array.from(walls.values());
}

export function buildBimHandoffMetadata(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  generatedAt: string = new Date().toISOString()
): Record<string, unknown> {
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();
  const floors = Array.from(new Set(safeModel.rooms.map((room) => room.floorIndex))).sort(
    (a, b) => a - b
  );
  const roomById = new Map(safeModel.rooms.map((room) => [room.id, room]));

  return {
    schema: 'archmorph.bim-handoff/v1',
    schemaVersion: 1,
    generatedAt,
    units: {
      length: 'meter',
      area: 'square-meter',
      angle: 'degree',
    },
    coordinateSystem: {
      description: 'Right-handed local site coordinates. +X east, +Y south (from front), Z up.',
      origin: 'Front-left plot corner at ground level.',
    },
    project: {
      id: safeModel.id,
      name: safeModel.name,
      version: safeModel.version,
      plot: safeModel.plot,
    },
    levels: floors.map((floor) => ({
      index: floor,
      name: floor === 0 ? 'Ground Floor' : `Upper Floor ${floor}`,
      elevationM: round(floor * FLOOR_TO_FLOOR_M, 2),
      rooms: safeModel.rooms
        .filter((room) => room.floorIndex === floor)
        .map((room) => room.id),
    })),
    spaces: safeModel.rooms.map((room) => ({
      id: room.id,
      name: room.name,
      kind: room.kind,
      level: room.floorIndex,
      privateZone: room.isPrivateZone,
      boundary: {
        x: room.x,
        y: room.y,
        width: room.width,
        height: room.height,
      },
      areaSqM: round(room.width * room.height, 2),
    })),
    walls: collectWalls(safeModel),
    openings: safeModel.openings.map((opening) => {
      const host = roomById.get(opening.roomId);
      const isDoor = opening.kind === 'door' || opening.kind === 'exterior-door';
      return {
        id: opening.id,
        hostRoomId: opening.roomId,
        level: host?.floorIndex ?? 0,
        kind: opening.kind,
        wall: opening.wall,
        offsetM: opening.offsetM,
        widthM: opening.widthM,
        operable: opening.operable,
        sillHeightM: isDoor ? 0 : 0.9,
        headHeightM: isDoor ? 2.1 : 2.1,
      };
    }),
    stairs: safeModel.stairs.map((stair) => ({
      id: stair.id,
      hostRoomId: stair.roomId,
      floorFrom: stair.floorFrom,
      floorTo: stair.floorTo,
      riserHeightM: stair.riserHeightM,
      treadDepthM: stair.treadDepthM,
      stepCount: stair.stepCount,
      widthM: stair.widthM,
      landings: {
        bottom: stair.hasBottomLanding,
        top: stair.hasTopLanding,
      },
      headroomClearanceM: stair.headroomClearanceM,
    })),
    validation: report
      ? {
          isValid: report.isValid,
          metrics: report.metrics,
          errorCount: report.errorCount,
          warningCount: report.warningCount,
        }
      : null,
    advisory,
    nonCertification: advisory.nonCertifiedAreas,
    warnings,
  };
}

export function buildDxf(model: CanonicalProjectModel): string {
  const { model: safeModel } = sanitizeModel(model);
  const entities: string[] = [];

  const layers = ['PLOT', 'SETBACK', 'ROOMS', 'OPENINGS', 'STAIRS', 'LABELS'];
  const tableRows = layers
    .map((layer) => ['0', 'LAYER', '2', layer, '70', '0', '62', '7', '6', 'CONTINUOUS'].join('\n'))
    .join('\n');

  entities.push(dxfRect('PLOT', 0, 0, safeModel.plot.widthM, safeModel.plot.depthM));
  entities.push(
    dxfRect(
      'SETBACK',
      safeModel.plot.sideSetbackM,
      safeModel.plot.frontSetbackM,
      Math.max(0, safeModel.plot.widthM - safeModel.plot.sideSetbackM * 2),
      Math.max(
        0,
        safeModel.plot.depthM - safeModel.plot.frontSetbackM - safeModel.plot.rearSetbackM
      )
    )
  );

  for (const room of safeModel.rooms) {
    entities.push(dxfRect('ROOMS', room.x, room.y, room.width, room.height));
    entities.push(dxfText('LABELS', room.x + 0.15, room.y + room.height / 2, 0.25, room.name));
    if (room.kind === 'stairwell') {
      for (const t of [0.2, 0.4, 0.6, 0.8]) {
        entities.push(
          dxfLine(
            'STAIRS',
            room.x + 0.1,
            room.y + room.height * t,
            room.x + room.width - 0.1,
            room.y + room.height * t
          )
        );
      }
    }
  }

  for (const opening of safeModel.openings) {
    const room = safeModel.rooms.find((candidate) => candidate.id === opening.roomId);
    if (!room) continue;
    const segment = openingSegment(opening, room);
    entities.push(dxfLine('OPENINGS', segment.x1, segment.y1, segment.x2, segment.y2));
  }

  return [
    '0',
    'SECTION',
    '2',
    'HEADER',
    '9',
    '$ACADVER',
    '1',
    'AC1015',
    '9',
    '$INSUNITS',
    '70',
    '6',
    '0',
    'ENDSEC',
    '0',
    'SECTION',
    '2',
    'TABLES',
    '0',
    'TABLE',
    '2',
    'LAYER',
    '70',
    String(layers.length),
    tableRows,
    '0',
    'ENDTAB',
    '0',
    'ENDSEC',
    '0',
    'SECTION',
    '2',
    'ENTITIES',
    entities.join('\n'),
    '0',
    'ENDSEC',
    '0',
    'EOF',
    '',
  ].join('\n');
}

/**
 * Exports CAD/BIM handoff artifacts: an ASCII DXF drawing plus structured
 * BIM metadata with explicit non-certification boundaries.
 */
export function exportCadBim(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const baseName = slugify(safeModel.name);

  return {
    format: 'cad-bim',
    generatedAt,
    artifacts: [
      {
        filename: `${baseName}-handoff.dxf`,
        mimeType: 'application/dxf',
        content: buildDxf(safeModel),
      },
      {
        filename: `${baseName}-bim-handoff.json`,
        mimeType: 'application/json',
        content: JSON.stringify(
          buildBimHandoffMetadata(safeModel, report, generatedAt),
          null,
          2
        ),
      },
    ],
    warnings,
    advisory: cloneAdvisory(),
  };
}
