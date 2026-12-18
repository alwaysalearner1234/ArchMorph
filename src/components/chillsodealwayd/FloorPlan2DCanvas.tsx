import React from 'react';
import {
  CanonicalProjectModel,
  OpeningSpec,
  RoomPolygon,
  ValidationReport,
} from '../../contracts/canonicalModel';

interface FloorPlan2DCanvasProps {
  model: CanonicalProjectModel;
  report: ValidationReport;
  activeFloor: number;
  selectedRoomId: string | null;
  onSelectFloor: (floor: number) => void;
  onSelectRoom: (roomId: string | null) => void;
  onMoveRoom: (roomId: string, dx: number, dy: number) => void;
  onResizeRoom: (roomId: string, dw: number, dh: number) => void;
  onInjectSliverAndSnap: () => void;
}

const ROOM_FILL: Record<RoomPolygon['kind'], string> = {
  living: '#EFF6FF',
  kitchen: '#F0FDF4',
  bedroom: '#F8FAFC',
  bathroom: '#F1F5F9',
  study: '#F5F3FF',
  corridor: '#FEFCE8',
  stairwell: '#FFF7ED',
  entry: '#F8FAFC',
};

export const FloorPlan2DCanvas: React.FC<FloorPlan2DCanvasProps> = ({
  model,
  report,
  activeFloor,
  selectedRoomId,
  onSelectFloor,
  onSelectRoom,
  onMoveRoom,
  onResizeRoom,
  onInjectSliverAndSnap,
}) => {
  const floors = Array.from(new Set(model.rooms.map((r) => r.floorIndex))).sort((a, b) => a - b);
  const floorRooms = model.rooms.filter((r) => r.floorIndex === activeFloor);
  const selectedRoom = floorRooms.find((r) => r.id === selectedRoomId) ?? floorRooms[0] ?? null;

  const errorRoomIds = new Set(
    report.findings.filter((f) => f.severity === 'error' && f.roomId).map((f) => f.roomId!)
  );

  const scale = 34;
  const pad = 36;
  const svgW = model.plot.widthM * scale + pad * 2;
  const svgH = model.plot.depthM * scale + pad * 2;

  const renderOpening = (op: OpeningSpec, room: RoomPolygon) => {
    const rx = pad + room.x * scale;
    const ry = pad + room.y * scale;
    const rw = room.width * scale;
    const rh = room.height * scale;
    const len = op.widthM * scale;
    const off = op.offsetM * scale;

    const strokeColor =
      op.kind === 'egress-window'
        ? '#0369A1'
        : op.kind === 'exterior-door'
        ? '#1D4ED8'
        : '#0EA5E9';

    if (op.wall === 'north') {
      return (
        <line
          key={op.id}
          x1={rx + off}
          y1={ry}
          x2={rx + off + len}
          y2={ry}
          stroke={strokeColor}
          strokeWidth={5}
          strokeLinecap="butt"
        />
      );
    }
    if (op.wall === 'south') {
      return (
        <line
          key={op.id}
          x1={rx + off}
          y1={ry + rh}
          x2={rx + off + len}
          y2={ry + rh}
          stroke={strokeColor}
          strokeWidth={5}
          strokeLinecap="butt"
        />
      );
    }
    if (op.wall === 'west') {
      return (
        <line
          key={op.id}
          x1={rx}
          y1={ry + off}
          x2={rx}
          y2={ry + off + len}
          stroke={strokeColor}
          strokeWidth={5}
          strokeLinecap="butt"
        />
      );
    }
    return (
      <line
        key={op.id}
        x1={rx + rw}
        y1={ry + off}
        x2={rx + rw}
        y2={ry + off + len}
        stroke={strokeColor}
        strokeWidth={5}
        strokeLinecap="butt"
      />
    );
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Floor Plan (2D) · Canonical Canvas
          </h2>
          <p className="text-xs text-slate-500 tabular-nums">
            Plot {model.plot.widthM} m x {model.plot.depthM} m · Setbacks {model.plot.frontSetbackM}/
            {model.plot.sideSetbackM}/{model.plot.rearSetbackM} m
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
            {floors.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => onSelectFloor(fl)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  activeFloor === fl
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fl === 0 ? 'Ground (0)' : `Upper (${fl})`}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onInjectSliverAndSnap}
            className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            Test Sliver Snap
          </button>
        </div>
      </div>

      <div className="p-4 bg-slate-50/30 flex flex-col items-center overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="w-full max-w-[680px] h-auto select-none bg-white border border-slate-200 rounded"
          role="img"
          aria-label={`2D architectural floor plan for ${model.name}`}
        >
          {/* Plot outer boundary */}
          <rect
            x={pad}
            y={pad}
            width={model.plot.widthM * scale}
            height={model.plot.depthM * scale}
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth={1.5}
          />

          {/* Buildable setback dashed envelope */}
          <rect
            x={pad + model.plot.sideSetbackM * scale}
            y={pad + model.plot.frontSetbackM * scale}
            width={(model.plot.widthM - model.plot.sideSetbackM * 2) * scale}
            height={(model.plot.depthM - model.plot.frontSetbackM - model.plot.rearSetbackM) * scale}
            fill="none"
            stroke="#CBD5E1"
            strokeWidth={1}
            strokeDasharray="4 4"
          />

          <text
            x={pad + (model.plot.widthM * scale) / 2}
            y={pad - 12}
            textAnchor="middle"
            fontSize={11}
            fill="#64748B"
            fontFamily="JetBrains Mono, monospace"
          >
            NORTH / FRONT ({model.plot.widthM} m)
          </text>

          {/* Rooms */}
          {floorRooms.map((room) => {
            const x = pad + room.x * scale;
            const y = pad + room.y * scale;
            const w = room.width * scale;
            const h = room.height * scale;
            const isSelected = selectedRoom?.id === room.id;
            const hasErr = errorRoomIds.has(room.id);

            return (
              <g
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                className="cursor-pointer"
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={hasErr ? '#FEF2F2' : ROOM_FILL[room.kind]}
                  stroke={hasErr ? '#DC2626' : isSelected ? '#1D4ED8' : '#334155'}
                  strokeWidth={isSelected || hasErr ? 2.5 : 1.5}
                />

                {room.kind === 'stairwell' && (
                  <g stroke="#9A3412" strokeWidth={1} opacity={0.65}>
                    {[0.2, 0.35, 0.5, 0.65, 0.8].map((t, idx) => (
                      <line
                        key={idx}
                        x1={x + 6}
                        y1={y + h * t}
                        x2={x + w - 6}
                        y2={y + h * t}
                      />
                    ))}
                  </g>
                )}

                <text
                  x={x + w / 2}
                  y={y + h / 2 - 4}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="#0F172A"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {room.name}
                </text>
                <text
                  x={x + w / 2}
                  y={y + h / 2 + 11}
                  textAnchor="middle"
                  fontSize={9.5}
                  fill="#475569"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {room.width.toFixed(1)}x{room.height.toFixed(1)}m
                </text>
              </g>
            );
          })}

          {/* Doors & Windows */}
          {floorRooms.flatMap((room) =>
            model.openings
              .filter((op) => op.roomId === room.id)
              .map((op) => renderOpening(op, room))
          )}
        </svg>
      </div>

      {selectedRoom && (
        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-semibold text-slate-900">
              Selected: {selectedRoom.name} ({selectedRoom.kind})
            </div>
            <div className="font-mono text-slate-500 tabular-nums">
              Origin ({selectedRoom.x.toFixed(2)}, {selectedRoom.y.toFixed(2)}) · Size{' '}
              {selectedRoom.width.toFixed(2)} x {selectedRoom.height.toFixed(2)} m · Area{' '}
              {(selectedRoom.width * selectedRoom.height).toFixed(2)} m²
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onMoveRoom(selectedRoom.id, -0.25, 0)}
              className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded font-mono text-slate-700"
            >
              X -0.25m
            </button>
            <button
              type="button"
              onClick={() => onMoveRoom(selectedRoom.id, 0.25, 0)}
              className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded font-mono text-slate-700"
            >
              X +0.25m
            </button>
            <button
              type="button"
              onClick={() => onResizeRoom(selectedRoom.id, 0.25, 0)}
              className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded font-mono text-slate-700"
            >
              W +0.25m
            </button>
            <button
              type="button"
              onClick={() => onResizeRoom(selectedRoom.id, -0.25, 0)}
              className="px-2.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded font-mono text-slate-700"
            >
              W -0.25m
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
