import { RoomPolygon } from '../../contracts/canonicalModel';

export type FurnitureKind =
  | 'bed'
  | 'wardrobe'
  | 'sofa'
  | 'table'
  | 'counter'
  | 'island'
  | 'desk'
  | 'toilet'
  | 'basin'
  | 'tub'
  | 'rug'
  | 'console'
  | 'light';

export interface FurnitureItem {
  id: string;
  kind: FurnitureKind;
  label: string;
  x: number;
  y: number;
  width: number;
  depth: number;
  heightM: number;
  color: string;
}

const COLORS: Record<FurnitureKind, string> = {
  bed: '#C7D2FE',
  wardrobe: '#CBD5E1',
  sofa: '#BFDBFE',
  table: '#FCD34D',
  counter: '#D9F99D',
  island: '#BEF264',
  desk: '#FDBA74',
  toilet: '#E2E8F0',
  basin: '#E2E8F0',
  tub: '#E0F2FE',
  rug: '#FDE68A',
  console: '#E2E8F0',
  light: '#FEF08A',
};

const item = (
  room: RoomPolygon,
  kind: FurnitureKind,
  label: string,
  x: number,
  y: number,
  width: number,
  depth: number,
  heightM: number
): FurnitureItem => ({
  id: `${room.id}-${kind}-${Math.round(x * 10)}-${Math.round(y * 10)}`,
  kind,
  label,
  x: room.x + x,
  y: room.y + y,
  width,
  depth,
  heightM,
  color: COLORS[kind],
});

const fit = (available: number, desired: number): number =>
  Math.max(0.2, Math.min(available, desired));

/**
 * Places a deterministic starter furniture layout inside a room.
 * Coordinates are absolute model metres so 2D and 3D stay in sync.
 */
export function getStarterFurniture(room: RoomPolygon): FurnitureItem[] {
  const w = room.width;
  const d = room.height;
  const items: FurnitureItem[] = [];

  switch (room.kind) {
    case 'bedroom': {
      const bedW = fit(w - 1.0, 1.6);
      const bedD = fit(d - 1.4, 2.0);
      items.push(
        item(room, 'bed', 'Bed', Math.max(0.1, (w - bedW) / 2), 0.5, bedW, bedD, 0.55),
        item(
          room,
          'wardrobe',
          'Wardrobe',
          Math.max(0.1, w - 0.65),
          Math.max(0.1, d - 1.7),
          0.55,
          fit(d - 2.0, 1.5),
          2.0
        )
      );
      break;
    }
    case 'living': {
      items.push(
        item(room, 'sofa', 'Sofa', 0.4, 0.4, fit(w - 0.8, 2.2), 0.85, 0.75),
        item(room, 'table', 'Coffee table', w / 2 - 0.6, 1.6, 1.2, 0.6, 0.4),
        item(room, 'console', 'Media console', w - 0.9, d / 2 - 0.8, 0.45, 1.6, 0.55),
        item(room, 'rug', 'Area rug', 0.3, 1.3, fit(w - 0.6, 2.8), 1.6, 0.02)
      );
      break;
    }
    case 'kitchen': {
      items.push(
        item(room, 'counter', 'Counter run', 0.15, 0.15, fit(w - 0.3, 3.0), 0.6, 0.9),
        item(room, 'island', 'Island', 0.6, Math.max(0.9, d - 1.2), fit(w - 1.2, 1.8), 0.8, 0.9)
      );
      break;
    }
    case 'study': {
      items.push(
        item(room, 'desk', 'Desk', 0.3, 0.3, fit(w - 0.6, 1.5), 0.7, 0.75),
        item(room, 'wardrobe', 'Shelving', w - 0.5, 0.9, 0.35, fit(d - 1.2, 1.6), 1.8)
      );
      break;
    }
    case 'bathroom': {
      items.push(
        item(room, 'basin', 'Basin', 0.2, 0.2, 0.6, 0.5, 0.85),
        item(room, 'toilet', 'Toilet', w - 0.6, 0.25, 0.4, 0.6, 0.45)
      );
      if (w > 1.8 && d > 1.8) {
        items.push(item(room, 'tub', 'Tub', 0.25, d - 0.85, fit(w - 0.5, 1.7), 0.75, 0.55));
      }
      break;
    }
    case 'entry': {
      items.push(item(room, 'console', 'Entry console', w - 0.45, 0.2, 0.35, fit(d - 0.4, 1.1), 0.85));
      break;
    }
    case 'corridor': {
      items.push(item(room, 'rug', 'Runner', 0.1, 0.2, Math.max(0.3, w - 0.2), Math.max(0.4, d - 0.4), 0.02));
      break;
    }
    case 'stairwell':
    default:
      break;
  }

  items.push(
    item(room, 'light', 'Ceiling light', w / 2 - 0.18, d / 2 - 0.18, 0.36, 0.36, 0.05)
  );

  return items;
}
