import { OpeningSpec, PlotSpec, RoomPolygon } from '../contracts/canonicalModel';

export interface EdgeSnapResult {
  rooms: RoomPolygon[];
  snappedCount: number;
  sliversEliminated: Array<{ roomAId: string; roomBId: string; axis: 'x' | 'y'; gapM: number }>;
}

export interface RoomOverlapPair {
  roomA: RoomPolygon;
  roomB: RoomPolygon;
  overlapAreaSqM: number;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * Snaps near-coincident room wall edges within `toleranceM` on the same floor
 * to eliminate unintentional thin wall gaps ("slivers").
 */
export function alignEdges(rooms: RoomPolygon[], toleranceM = 0.25): EdgeSnapResult {
  const cloned = rooms.map((r) => ({ ...r }));
  let snappedCount = 0;
  const sliversEliminated: EdgeSnapResult['sliversEliminated'] = [];

  for (let i = 0; i < cloned.length; i++) {
    for (let j = i + 1; j < cloned.length; j++) {
      const a = cloned[i];
      const b = cloned[j];
      if (a.floorIndex !== b.floorIndex) continue;

      const yOverlap = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (yOverlap > 0.1) {
        const gapRightToLeft = Math.abs(b.x - (a.x + a.width));
        if (gapRightToLeft > 0.005 && gapRightToLeft <= toleranceM) {
          b.x = round2(a.x + a.width);
          snappedCount++;
          sliversEliminated.push({
            roomAId: a.id,
            roomBId: b.id,
            axis: 'x',
            gapM: round2(gapRightToLeft),
          });
        }

        const gapLeftToRight = Math.abs(a.x - (b.x + b.width));
        if (gapLeftToRight > 0.005 && gapLeftToRight <= toleranceM) {
          a.x = round2(b.x + b.width);
          snappedCount++;
          sliversEliminated.push({
            roomAId: b.id,
            roomBId: a.id,
            axis: 'x',
            gapM: round2(gapLeftToRight),
          });
        }
      }

      const xOverlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      if (xOverlap > 0.1) {
        const gapBottomToTop = Math.abs(b.y - (a.y + a.height));
        if (gapBottomToTop > 0.005 && gapBottomToTop <= toleranceM) {
          b.y = round2(a.y + a.height);
          snappedCount++;
          sliversEliminated.push({
            roomAId: a.id,
            roomBId: b.id,
            axis: 'y',
            gapM: round2(gapBottomToTop),
          });
        }

        const gapTopToBottom = Math.abs(a.y - (b.y + b.height));
        if (gapTopToBottom > 0.005 && gapTopToBottom <= toleranceM) {
          a.y = round2(b.y + b.height);
          snappedCount++;
          sliversEliminated.push({
            roomAId: b.id,
            roomBId: a.id,
            axis: 'y',
            gapM: round2(gapTopToBottom),
          });
        }
      }
    }
  }

  return { rooms: cloned, snappedCount, sliversEliminated };
}

/**
 * Detects overlapping room polygons on the same floor.
 */
export function detectRoomOverlaps(rooms: RoomPolygon[]): RoomOverlapPair[] {
  const overlaps: RoomOverlapPair[] = [];
  const eps = 0.01;

  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      const a = rooms[i];
      const b = rooms[j];
      if (a.floorIndex !== b.floorIndex) continue;

      const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (ox > eps && oy > eps) {
        overlaps.push({
          roomA: a,
          roomB: b,
          overlapAreaSqM: round2(ox * oy),
        });
      }
    }
  }

  return overlaps;
}

export function roomsShareEdge(a: RoomPolygon, b: RoomPolygon, eps = 0.05): boolean {
  if (a.floorIndex !== b.floorIndex) return false;
  const xTouch =
    (Math.abs(a.x + a.width - b.x) <= eps || Math.abs(b.x + b.width - a.x) <= eps) &&
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 0.3;
  const yTouch =
    (Math.abs(a.y + a.height - b.y) <= eps || Math.abs(b.y + b.height - a.y) <= eps) &&
    Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 0.3;
  return xTouch || yTouch;
}

export function validatePlotSetbacks(rooms: RoomPolygon[], plot: PlotSpec): RoomPolygon[] {
  const minX = plot.sideSetbackM;
  const maxX = plot.widthM - plot.sideSetbackM;
  const minY = plot.frontSetbackM;
  const maxY = plot.depthM - plot.rearSetbackM;
  const eps = 0.01;

  return rooms.filter(
    (r) =>
      r.x < minX - eps ||
      r.y < minY - eps ||
      r.x + r.width > maxX + eps ||
      r.y + r.height > maxY + eps ||
      r.width <= 0 ||
      r.height <= 0
  );
}

export function validateTopologyAndOpenings(
  rooms: RoomPolygon[],
  openings: OpeningSpec[]
): {
  disconnectedRooms: RoomPolygon[];
  missingExteriorAccess: boolean;
  invalidOpenings: OpeningSpec[];
} {
  const roomMap = new Map(rooms.map((r) => [r.id, r]));
  const invalidOpenings: OpeningSpec[] = [];

  for (const op of openings) {
    const room = roomMap.get(op.roomId);
    if (!room) {
      invalidOpenings.push(op);
      continue;
    }
    const wallLength = op.wall === 'north' || op.wall === 'south' ? room.width : room.height;
    if (op.offsetM < 0 || op.widthM <= 0 || op.offsetM + op.widthM > wallLength + 0.02) {
      invalidOpenings.push(op);
    }
  }

  const missingExteriorAccess = !openings.some((op) => op.kind === 'exterior-door');

  const disconnectedRooms: RoomPolygon[] = [];
  const floors = Array.from(new Set(rooms.map((r) => r.floorIndex)));

  for (const floor of floors) {
    const floorRooms = rooms.filter((r) => r.floorIndex === floor);
    if (floorRooms.length <= 1) continue;

    const visited = new Set<string>([floorRooms[0].id]);
    const queue = [floorRooms[0]];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const candidate of floorRooms) {
        if (!visited.has(candidate.id) && roomsShareEdge(curr, candidate)) {
          visited.add(candidate.id);
          queue.push(candidate);
        }
      }
    }

    for (const r of floorRooms) {
      if (!visited.has(r.id)) {
        disconnectedRooms.push(r);
      }
    }
  }

  return { disconnectedRooms, missingExteriorAccess, invalidOpenings };
}
