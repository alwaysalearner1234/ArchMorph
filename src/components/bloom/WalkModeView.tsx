import React from 'react';
import {
  CanonicalProjectModel,
  CompassDirection,
  OpeningSpec,
  RoomPolygon,
  ValidationReport,
} from '../../contracts/canonicalModel';
import { roomsShareEdge } from '../../geometry/edgeAlignment';
import { getStarterFurniture } from './starterInteriors';

interface WalkModeViewProps {
  model: CanonicalProjectModel;
  report: ValidationReport;
  activeFloor: number;
  activeRoomId: string | null;
  onSelectFloor: (floor: number) => void;
  onSelectRoom: (roomId: string | null) => void;
}

interface Neighbor {
  room: RoomPolygon;
  direction: CompassDirection;
  label: string;
}

const directionLabel = (direction: CompassDirection): string =>
  direction.charAt(0).toUpperCase() + direction.slice(1);

const getNeighborDirection = (current: RoomPolygon, other: RoomPolygon): CompassDirection => {
  const dx = other.x + other.width / 2 - (current.x + current.width / 2);
  const dy = other.y + other.height / 2 - (current.y + current.height / 2);
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'east' : 'west';
  }
  return dy >= 0 ? 'south' : 'north';
};

const openingLabel = (opening: OpeningSpec): string => {
  if (opening.kind === 'exterior-door' || opening.kind === 'door') return 'Door';
  if (opening.kind === 'egress-window') return 'Egress window';
  return 'Window';
};

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export const WalkModeView: React.FC<WalkModeViewProps> = ({
  model,
  report,
  activeFloor,
  activeRoomId,
  onSelectFloor,
  onSelectRoom,
}) => {
  const floors = React.useMemo(
    () =>
      Array.from(new Set(model.rooms.map((room) => room.floorIndex))).sort((a, b) => a - b),
    [model.rooms]
  );

  const floorRooms = model.rooms.filter((room) => room.floorIndex === activeFloor);
  const currentRoom =
    model.rooms.find((room) => room.id === activeRoomId) ??
    floorRooms[0] ??
    model.rooms[0] ??
    null;

  const neighbors = React.useMemo<Neighbor[]>(() => {
    if (!currentRoom) return [];
    return model.rooms
      .filter(
        (room) => room.id !== currentRoom.id && room.floorIndex === currentRoom.floorIndex
      )
      .filter((room) => roomsShareEdge(room, currentRoom))
      .map((room) => ({
        room,
        direction: getNeighborDirection(currentRoom, room),
        label: directionLabel(getNeighborDirection(currentRoom, room)),
      }));
  }, [currentRoom, model.rooms]);

  const stairs = currentRoom
    ? model.stairs.filter((stair) => stair.roomId === currentRoom.id)
    : [];

  if (!currentRoom) {
    return (
      <section className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
        No rooms are available for Walk Mode. Generate a starting design first.
      </section>
    );
  }

  const roomOpenings = model.openings.filter((opening) => opening.roomId === currentRoom.id);
  const roomErrors = report.findings.filter(
    (finding) => finding.severity === 'error' && finding.roomId === currentRoom.id
  );
  const furniture = getStarterFurniture(currentRoom).filter((item) => item.kind !== 'light');

  const backLeft = 180;
  const backRight = 540;
  const backTop = 78;
  const backBottom = 278;
  const backWidth = backRight - backLeft;
  const backHeight = backBottom - backTop;
  const eyeLevelY = backBottom - (1.6 / 2.8) * backHeight;

  const northOpenings = roomOpenings.filter((opening) => opening.wall === 'north');
  const sideOpenings = roomOpenings.filter(
    (opening) => opening.wall === 'east' || opening.wall === 'west'
  );

  const renderNorthOpening = (opening: OpeningSpec) => {
    const x = backLeft + (opening.offsetM / Math.max(currentRoom.width, 0.1)) * backWidth;
    const width = clamp((opening.widthM / Math.max(currentRoom.width, 0.1)) * backWidth, 16, backWidth);
    const isDoor = opening.kind === 'door' || opening.kind === 'exterior-door';
    const y = isDoor ? backBottom - 92 : backTop + 46;
    const height = isDoor ? 92 : 74;
    return (
      <g key={opening.id}>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={isDoor ? '#DBEAFE' : '#E0F2FE'}
          stroke={isDoor ? '#1D4ED8' : '#0284C7'}
          strokeWidth={2}
          rx={2}
        />
        <text
          x={x + width / 2}
          y={y + height / 2 + 3}
          textAnchor="middle"
          fontSize={8}
          fill="#334155"
          style={{ pointerEvents: 'none' }}
        >
          {openingLabel(opening)}
        </text>
      </g>
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Walk Mode · Eye-Level First Person</h2>
          <p className="text-xs text-slate-500">
            Walking {currentRoom.name} · Level {currentRoom.floorIndex} · 1.60 m eye height
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
          {floors.map((floor) => (
            <button
              key={floor}
              type="button"
              onClick={() => {
                onSelectFloor(floor);
                const firstRoom = model.rooms.find((room) => room.floorIndex === floor);
                onSelectRoom(firstRoom?.id ?? null);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                activeFloor === floor
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {floor === 0 ? 'Ground' : `Upper ${floor}`}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 bg-slate-50/40">
        <svg
          viewBox="0 0 720 360"
          className="w-full h-auto bg-slate-100 rounded border border-slate-200"
          role="img"
          aria-label={`First-person walk view of ${currentRoom.name}`}
        >
          <polygon points="40,40 680,40 540,78 180,78" fill="#E2E8F0" stroke="#94A3B8" />
          <polygon points="40,40 180,78 180,278 40,340" fill="#F1F5F9" stroke="#94A3B8" />
          <polygon points="680,40 540,78 540,278 680,340" fill="#F1F5F9" stroke="#94A3B8" />
          <polygon points="40,340 680,340 540,278 180,278" fill="#E7E5E4" stroke="#94A3B8" />
          <rect
            x={backLeft}
            y={backTop}
            width={backWidth}
            height={backHeight}
            fill="#F8FAFC"
            stroke="#94A3B8"
          />

          {northOpenings.map(renderNorthOpening)}

          {sideOpenings.map((opening, index) => {
            const isWest = opening.wall === 'west';
            const x = isWest ? 120 + index * 16 : 600 - index * 16;
            return (
              <rect
                key={opening.id}
                x={x}
                y={150}
                width={22}
                height={70}
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth={1.5}
                rx={2}
              />
            );
          })}

          {furniture.map((item, index) => {
            const x = backLeft + (item.x - currentRoom.x) / Math.max(currentRoom.width, 0.1) * backWidth;
            const y = backBottom - (item.y - currentRoom.y) / Math.max(currentRoom.height, 0.1) * 52;
            const width = clamp(
              (item.width / Math.max(currentRoom.width, 0.1)) * backWidth,
              14,
              140
            );
            const height = clamp(
              (item.depth / Math.max(currentRoom.height, 0.1)) * 52,
              8,
              26
            );
            return (
              <g key={item.id}>
                <rect
                  x={x}
                  y={y - height - index * 0.2}
                  width={width}
                  height={height}
                  fill={item.color}
                  stroke="#64748B"
                  strokeWidth={1}
                  rx={2}
                />
                <text
                  x={x + width / 2}
                  y={y - height / 2 - index * 0.2 + 2}
                  textAnchor="middle"
                  fontSize={7}
                  fill="#334155"
                  style={{ pointerEvents: 'none' }}
                >
                  {item.label}
                </text>
              </g>
            );
          })}

          <line
            x1={backLeft}
            y1={eyeLevelY}
            x2={backRight}
            y2={eyeLevelY}
            stroke="#DC2626"
            strokeDasharray="5 4"
            strokeWidth={1}
          />
          <text x={backRight + 8} y={eyeLevelY + 3} fontSize={8} fill="#B91C1C">
            eye 1.6 m
          </text>

          <g transform="translate(640, 60)">
            <circle cx={0} cy={0} r={20} fill="#FFFFFF" stroke="#94A3B8" />
            <polygon points="0,-13 5,2 0,-1 -5,2" fill="#DC2626" />
            <text x={0} y={15} textAnchor="middle" fontSize={8} fill="#475569">
              N
            </text>
          </g>

          <text x={backLeft + backWidth / 2} y={backTop - 12} textAnchor="middle" fontSize={10} fill="#475569">
            {currentRoom.name} · {currentRoom.width.toFixed(1)} × {currentRoom.height.toFixed(1)} m
          </text>
          {roomErrors.length > 0 && (
            <text x={backLeft + backWidth / 2} y={backBottom + 16} textAnchor="middle" fontSize={8} fill="#B91C1C">
              {roomErrors.length} validation error(s) in this room
            </text>
          )}
        </svg>
      </div>

      <div className="px-5 py-3 border-t border-slate-200 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-700">Move to an adjacent room</span>
          <span className="text-xs text-slate-500 tabular-nums">
            {neighbors.length} connected · {roomOpenings.length} openings
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {neighbors.length === 0 && (
            <span className="text-xs text-slate-500">No adjacent rooms detected.</span>
          )}
          {neighbors.map((neighbor) => (
            <button
              key={neighbor.room.id}
              type="button"
              onClick={() => onSelectRoom(neighbor.room.id)}
              className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors"
            >
              {neighbor.label} → {neighbor.room.name}
            </button>
          ))}
          {stairs.map((stair) => (
            <button
              key={stair.id}
              type="button"
              onClick={() => {
                const targetFloor = stair.floorTo;
                onSelectFloor(targetFloor);
                const targetRoom =
                  model.rooms.find(
                    (room) => room.floorIndex === targetFloor && room.kind === 'stairwell'
                  ) ?? model.rooms.find((room) => room.floorIndex === targetFloor);
                onSelectRoom(targetRoom?.id ?? null);
              }}
              className="px-3 py-1.5 border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-800 text-xs font-medium rounded-md transition-colors"
            >
              Take stairs → Upper {stair.floorTo} · {stair.headroomClearanceM.toFixed(2)} m headroom
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
