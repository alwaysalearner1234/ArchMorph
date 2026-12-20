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

const splitRoomLabel = (name: string, narrow: boolean): string[] => {
  if (!narrow && name.length <= 12) return [name];
  const words = name.split(' ').filter(Boolean);
  if (words.length <= 1) return [name];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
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

  const svgRef = React.useRef<SVGSVGElement>(null);
  const [drag, setDrag] = React.useState<{
    roomId: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    dx: number;
    dy: number;
  } | null>(null);

  const toSvgPoint = (event: React.PointerEvent<SVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const matrix = svg.getScreenCTM();
    if (!matrix) return { x: 0, y: 0 };
    const transformed = point.matrixTransform(matrix.inverse());
    return { x: transformed.x, y: transformed.y };
  };

  const handlePointerDown = (
    event: React.PointerEvent<SVGElement>,
    room: RoomPolygon,
    mode: 'move' | 'resize'
  ) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    onSelectRoom(room.id);
    const point = toSvgPoint(event);
    setDrag({ roomId: room.id, mode, startX: point.x, startY: point.y, dx: 0, dy: 0 });
    svgRef.current?.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const point = toSvgPoint(event);
    const rawDx = (point.x - drag.startX) / scale;
    const rawDy = (point.y - drag.startY) / scale;
    const dx = Math.round(rawDx * 20) / 20;
    const dy = Math.round(rawDy * 20) / 20;
    setDrag((prev) => (prev ? { ...prev, dx, dy } : prev));
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    svgRef.current?.releasePointerCapture(event.pointerId);
    if (drag.mode === 'move' && (drag.dx !== 0 || drag.dy !== 0)) {
      onMoveRoom(drag.roomId, drag.dx, drag.dy);
    }
    if (drag.mode === 'resize' && (drag.dx !== 0 || drag.dy !== 0)) {
      onResizeRoom(drag.roomId, drag.dx, drag.dy);
    }
    setDrag(null);
  };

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
          <h2 className="text-sm font-semibold text-slate-900">Floor plan</h2>
          <p className="text-xs text-slate-500 tabular-nums">
            Drag rooms to move · corner handle to resize · Plot {model.plot.widthM} m x{' '}
            {model.plot.depthM} m · Setbacks {model.plot.frontSetbackM}/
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
            Snap walls
          </button>
        </div>
      </div>

      <div className="p-4 bg-slate-50/30 flex flex-col items-center overflow-x-auto">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-auto max-h-[72vh] w-full max-w-[720px] select-none rounded border border-slate-200 bg-white"
          role="img"
          aria-label={`2D architectural floor plan for ${model.name}`}
          style={{ touchAction: 'none' }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => setDrag(null)}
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
            const activeDrag = drag?.roomId === room.id ? drag : null;
            const displayRoom = activeDrag
              ? {
                  ...room,
                  x: room.x + (activeDrag.mode === 'move' ? activeDrag.dx : 0),
                  y: room.y + (activeDrag.mode === 'move' ? activeDrag.dy : 0),
                  width: Math.max(1, room.width + (activeDrag.mode === 'resize' ? activeDrag.dx : 0)),
                  height: Math.max(1, room.height + (activeDrag.mode === 'resize' ? activeDrag.dy : 0)),
                }
              : room;
            const x = pad + displayRoom.x * scale;
            const y = pad + displayRoom.y * scale;
            const w = displayRoom.width * scale;
            const h = displayRoom.height * scale;
            const isSelected = selectedRoom?.id === room.id;
            const hasErr = errorRoomIds.has(room.id);
            const labelSize = Math.min(12, Math.max(7.5, Math.min(w, h) / 8));
            const labelLines = splitRoomLabel(displayRoom.name, w < 92);
            const lineHeight = labelSize + 1;
            const blockHeight = labelLines.length * lineHeight;
            const firstLineY = y + h / 2 - blockHeight / 2 + labelSize;

            return (
              <g
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                onPointerDown={(event) => handlePointerDown(event, room, 'move')}
                className="cursor-grab active:cursor-grabbing"
                role="button"
                tabIndex={0}
                aria-label={`Select and drag ${room.name}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectRoom(room.id);
                  }
                }}
              >
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill={hasErr ? '#FEF2F2' : ROOM_FILL[room.kind]}
                  stroke={hasErr ? '#DC2626' : isSelected ? '#1D4ED8' : '#334155'}
                  strokeWidth={isSelected || hasErr ? 2.5 : 1.5}
                  rx={2}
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

                {labelLines.map((line, index) => (
                  <text
                    key={`${line}-${index}`}
                    x={x + w / 2}
                    y={firstLineY + index * lineHeight}
                    textAnchor="middle"
                    fontSize={labelSize}
                    fontWeight={600}
                    fill="#0F172A"
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    paintOrder="stroke"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    style={{ pointerEvents: 'none' }}
                  >
                    {line}
                  </text>
                ))}
                {h > blockHeight + 18 && (
                  <text
                    x={x + w / 2}
                    y={firstLineY + blockHeight + 2}
                    textAnchor="middle"
                    fontSize={Math.max(8, labelSize - 1.5)}
                    fill="#475569"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    paintOrder="stroke"
                    fontFamily="JetBrains Mono, monospace"
                    style={{ pointerEvents: 'none' }}
                  >
                    {displayRoom.width.toFixed(1)}x{displayRoom.height.toFixed(1)}m
                  </text>
                )}

                {isSelected && (
                  <rect
                    x={x + w - 7}
                    y={y + h - 7}
                    width={14}
                    height={14}
                    rx={3}
                    fill="#FFFFFF"
                    stroke="#1D4ED8"
                    strokeWidth={1.5}
                    className="cursor-nwse-resize"
                    onPointerDown={(event) => handlePointerDown(event, room, 'resize')}
                    aria-label={`Resize ${room.name}`}
                  />
                )}
              </g>
            );
          })}

          {/* Doors & Windows */}
          {floorRooms.flatMap((room) => {
            const activeDrag = drag?.roomId === room.id ? drag : null;
            const displayRoom = activeDrag
              ? {
                  ...room,
                  x: room.x + (activeDrag.mode === 'move' ? activeDrag.dx : 0),
                  y: room.y + (activeDrag.mode === 'move' ? activeDrag.dy : 0),
                  width: Math.max(1, room.width + (activeDrag.mode === 'resize' ? activeDrag.dx : 0)),
                  height: Math.max(1, room.height + (activeDrag.mode === 'resize' ? activeDrag.dy : 0)),
                }
              : room;
            return model.openings
              .filter((op) => op.roomId === room.id)
              .map((op) => renderOpening(op, displayRoom));
          })}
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
