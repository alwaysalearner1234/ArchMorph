import React from 'react';
import {
  CanonicalProjectModel,
  RoomPolygon,
  ValidationReport,
} from '../../contracts/canonicalModel';
import { getStarterFurniture } from './starterInteriors';

interface Orbit3DViewProps {
  model: CanonicalProjectModel;
  report: ValidationReport;
  activeFloor: number;
  selectedRoomId: string | null;
  onSelectFloor: (floor: number) => void;
  onSelectRoom: (roomId: string | null) => void;
}

const WALL_HEIGHT_M = 2.8;
const FLOOR_TO_FLOOR_M = 3.0;
const SCALE = 13;
const COS30 = Math.sqrt(3) / 2;

const ROOM_COLOR: Record<RoomPolygon['kind'], string> = {
  living: '#BFDBFE',
  kitchen: '#BBF7D0',
  bedroom: '#E2E8F0',
  bathroom: '#CBD5E1',
  study: '#DDD6FE',
  corridor: '#FEF08A',
  stairwell: '#FED7AA',
  entry: '#E2E8F0',
};

const project = (
  x: number,
  y: number,
  z: number,
  centerX: number,
  centerY: number,
  rotationDeg: number
): { x: number; y: number } => {
  const rad = (rotationDeg * Math.PI) / 180;
  const dx = x - centerX;
  const dy = y - centerY;
  const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
  const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
  return {
    x: (rx - ry) * COS30 * SCALE,
    y: ((rx + ry) * 0.5 - z) * SCALE,
  };
};

const pointsToPolygon = (points: Array<{ x: number; y: number }>): string =>
  points.map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(' ');

const shade = (hex: string, factor: number): string => {
  const value = hex.replace('#', '');
  const r = Math.round(parseInt(value.slice(0, 2), 16) * factor);
  const g = Math.round(parseInt(value.slice(2, 4), 16) * factor);
  const b = Math.round(parseInt(value.slice(4, 6), 16) * factor);
  return `rgb(${Math.min(255, r)}, ${Math.min(255, g)}, ${Math.min(255, b)})`;
};

export const Orbit3DView: React.FC<Orbit3DViewProps> = ({
  model,
  report,
  activeFloor,
  selectedRoomId,
  onSelectFloor,
  onSelectRoom,
}) => {
  const [rotation, setRotation] = React.useState<number>(35);
  const [zoom, setZoom] = React.useState<number>(1.35);
  const [cutaway, setCutaway] = React.useState<boolean>(true);
  const [showInteriors, setShowInteriors] = React.useState<boolean>(true);

  const floors = React.useMemo(
    () =>
      Array.from(new Set(model.rooms.map((room) => room.floorIndex))).sort((a, b) => a - b),
    [model.rooms]
  );
  const renderedFloors = cutaway ? floors.filter((floor) => floor <= activeFloor) : floors;

  const centerX = model.plot.widthM / 2;
  const centerY = model.plot.depthM / 2;
  const highestRenderedFloor = renderedFloors.length > 0 ? Math.max(...renderedFloors) : 0;
  const topZ = (highestRenderedFloor + 1) * FLOOR_TO_FLOOR_M + WALL_HEIGHT_M;

  const viewBox = React.useMemo(() => {
    const corners = [
      [0, 0],
      [model.plot.widthM, 0],
      [model.plot.widthM, model.plot.depthM],
      [0, model.plot.depthM],
    ];
    const projected: Array<{ x: number; y: number }> = [];
    for (const z of [0, topZ]) {
      for (const [x, y] of corners) {
        projected.push(project(x, y, z, centerX, centerY, rotation));
      }
    }
    const xs = projected.map((point) => point.x);
    const ys = projected.map((point) => point.y);
    const pad = 36;
    const minX = Math.min(...xs) - pad;
    const minY = Math.min(...ys) - pad;
    const width = Math.max(240, Math.max(...xs) - minX + pad);
    const height = Math.max(220, Math.max(...ys) - minY + pad);
    const centerXView = minX + width / 2;
    const centerYView = minY + height / 2;
    const zoomedWidth = width / zoom;
    const zoomedHeight = height / zoom;
    return `${(centerXView - zoomedWidth / 2).toFixed(1)} ${(
      centerYView -
      zoomedHeight / 2
    ).toFixed(1)} ${zoomedWidth.toFixed(1)} ${zoomedHeight.toFixed(1)}`;
  }, [centerX, centerY, model.plot.depthM, model.plot.widthM, rotation, topZ, zoom]);

  const errorRoomIds = new Set(
    report.findings
      .filter((finding) => finding.severity === 'error' && finding.roomId)
      .map((finding) => finding.roomId!)
  );

  const labelRoomIds = React.useMemo(() => {
    const accepted: Array<{ x: number; y: number }> = [];
    const ids = new Set<string>();
    const sorted = [...model.rooms].sort(
      (a, b) => b.width * b.height - a.width * a.height
    );
    for (const room of sorted) {
      const point = project(
        room.x + room.width / 2,
        room.y + room.height / 2,
        room.floorIndex * FLOOR_TO_FLOOR_M + WALL_HEIGHT_M + 0.1,
        centerX,
        centerY,
        rotation
      );
      const clear =
        room.id === selectedRoomId ||
        accepted.every(
          (other) => Math.hypot(point.x - other.x, point.y - other.y) > 30
        );
      if (clear) {
        accepted.push(point);
        ids.add(room.id);
      }
    }
    return ids;
  }, [centerX, centerY, model.rooms, rotation, selectedRoomId]);

  const renderRoom = (room: RoomPolygon) => {
    const baseZ = room.floorIndex * FLOOR_TO_FLOOR_M;
    const roomTopZ = baseZ + WALL_HEIGHT_M;
    const base = [
      project(room.x, room.y, baseZ, centerX, centerY, rotation),
      project(room.x + room.width, room.y, baseZ, centerX, centerY, rotation),
      project(room.x + room.width, room.y + room.height, baseZ, centerX, centerY, rotation),
      project(room.x, room.y + room.height, baseZ, centerX, centerY, rotation),
    ];
    const top = [
      project(room.x, room.y, roomTopZ, centerX, centerY, rotation),
      project(room.x + room.width, room.y, roomTopZ, centerX, centerY, rotation),
      project(room.x + room.width, room.y + room.height, roomTopZ, centerX, centerY, rotation),
      project(room.x, room.y + room.height, roomTopZ, centerX, centerY, rotation),
    ];
    const color = ROOM_COLOR[room.kind];
    const isSelected = room.id === selectedRoomId;
    const hasError = errorRoomIds.has(room.id);
    const stroke = hasError ? '#DC2626' : isSelected ? '#1D4ED8' : '#475569';
    const strokeWidth = hasError || isSelected ? 2 : 0.8;
    const topOpacity = cutaway && room.floorIndex === activeFloor ? 0.32 : 0.94;
    const labelPoint = project(
      room.x + room.width / 2,
      room.y + room.height / 2,
      roomTopZ + 0.1,
      centerX,
      centerY,
      rotation
    );

    return (
      <g
        key={`${room.id}-${room.floorIndex}`}
        onClick={() => onSelectRoom(room.id)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`Select ${room.name}`}
      >
        {[0, 1, 2, 3].map((index) => {
          const next = (index + 1) % 4;
          return (
            <polygon
              key={index}
              points={pointsToPolygon([base[index], base[next], top[next], top[index]])}
              fill={shade(color, index === 1 || index === 2 ? 0.82 : 0.92)}
              stroke={stroke}
              strokeWidth={strokeWidth}
              opacity={0.92}
            />
          );
        })}
        <polygon
          points={pointsToPolygon(top)}
          fill={color}
          stroke={stroke}
          strokeWidth={strokeWidth}
          opacity={topOpacity}
        />
        {labelRoomIds.has(room.id) && (
          <text
            x={labelPoint.x}
            y={labelPoint.y - (room.name.includes('/') ? 4 : 0)}
            textAnchor="middle"
            fontSize={9}
            fontWeight={600}
            fill="#0F172A"
            stroke="#FFFFFF"
            strokeWidth={2.4}
            paintOrder="stroke"
            style={{ pointerEvents: 'none' }}
          >
            {room.name.split(/\s*\/\s*/).map((line, index) => (
              <tspan key={`${line}-${index}`} x={labelPoint.x} dy={index === 0 ? 0 : 8}>
                {line}
              </tspan>
            ))}
          </text>
        )}
      </g>
    );
  };

  const renderFurniture = (room: RoomPolygon) => {
    const baseZ = room.floorIndex * FLOOR_TO_FLOOR_M + 0.03;
    return getStarterFurniture(room).map((furniture) => {
      if (furniture.kind === 'light') {
        const point = project(
          furniture.x + furniture.width / 2,
          furniture.y + furniture.depth / 2,
          room.floorIndex * FLOOR_TO_FLOOR_M + 2.55,
          centerX,
          centerY,
          rotation
        );
        return (
          <circle
            key={furniture.id}
            cx={point.x}
            cy={point.y}
            r={3.2}
            fill="#FDE047"
            stroke="#CA8A04"
            strokeWidth={0.6}
            opacity={0.9}
          />
        );
      }

      const topZ = baseZ + Math.max(0.06, furniture.heightM);
      const footprint = [
        project(furniture.x, furniture.y, topZ, centerX, centerY, rotation),
        project(furniture.x + furniture.width, furniture.y, topZ, centerX, centerY, rotation),
        project(
          furniture.x + furniture.width,
          furniture.y + furniture.depth,
          topZ,
          centerX,
          centerY,
          rotation
        ),
        project(furniture.x, furniture.y + furniture.depth, topZ, centerX, centerY, rotation),
      ];
      return (
        <polygon
          key={furniture.id}
          points={pointsToPolygon(footprint)}
          fill={furniture.color}
          stroke="#64748B"
          strokeWidth={0.5}
          opacity={0.95}
        />
      );
    });
  };

  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">3D orbit</h2>
          <p className="text-xs text-slate-500">
            {renderedFloors.length}/{floors.length} levels shown · drag the rotation slider to orbit
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
            {floors.map((floor) => (
              <button
                key={floor}
                type="button"
                onClick={() => onSelectFloor(floor)}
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
          <button
            type="button"
            onClick={() => setCutaway((value) => !value)}
            aria-pressed={cutaway}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              cutaway
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cutaway ? 'Cutaway On' : 'Cutaway Off'}
          </button>
          <button
            type="button"
            onClick={() => setShowInteriors((value) => !value)}
            aria-pressed={showInteriors}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
              showInteriors
                ? 'bg-blue-50 border-blue-300 text-blue-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {showInteriors ? 'Interiors On' : 'Interiors Off'}
          </button>
        </div>
      </div>

      <div className="px-5 py-2 border-b border-slate-200 flex items-center gap-3">
        <label htmlFor="orbit-rotation" className="text-xs text-slate-500 whitespace-nowrap">
          Orbit rotation
        </label>
        <input
          id="orbit-rotation"
          type="range"
          min={0}
          max={360}
          step={5}
          value={rotation}
          onChange={(event) => setRotation(Number(event.target.value))}
          className="flex-1 accent-blue-600"
        />
        <span className="text-xs font-mono text-slate-600 tabular-nums w-12 text-right">
          {rotation}°
        </span>
        <div className="flex items-center gap-1 border-l border-slate-200 pl-3">
          <button
            type="button"
            onClick={() => setZoom((value) => Math.max(0.7, Math.round((value - 0.1) * 10) / 10))}
            className="w-7 h-7 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm leading-none"
            aria-label="Zoom out"
          >
            −
          </button>
          <span className="text-xs font-mono text-slate-600 tabular-nums w-12 text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((value) => Math.min(1.8, Math.round((value + 0.1) * 10) / 10))}
            className="w-7 h-7 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm leading-none"
            aria-label="Zoom in"
          >
            +
          </button>
        </div>
      </div>

      <div className="bg-slate-50/40 p-3 overflow-hidden">
        <svg
          viewBox={viewBox}
          className="w-full h-auto max-h-[520px] bg-slate-100 rounded border border-slate-200"
          role="img"
          aria-label={`3D orbit view of ${model.name}`}
        >
          <polygon
            points={pointsToPolygon([
              project(0, 0, 0, centerX, centerY, rotation),
              project(model.plot.widthM, 0, 0, centerX, centerY, rotation),
              project(model.plot.widthM, model.plot.depthM, 0, centerX, centerY, rotation),
              project(0, model.plot.depthM, 0, centerX, centerY, rotation),
            ])}
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth={1.2}
          />
          <polygon
            points={pointsToPolygon([
              project(
                model.plot.sideSetbackM,
                model.plot.frontSetbackM,
                0.01,
                centerX,
                centerY,
                rotation
              ),
              project(
                model.plot.widthM - model.plot.sideSetbackM,
                model.plot.frontSetbackM,
                0.01,
                centerX,
                centerY,
                rotation
              ),
              project(
                model.plot.widthM - model.plot.sideSetbackM,
                model.plot.depthM - model.plot.rearSetbackM,
                0.01,
                centerX,
                centerY,
                rotation
              ),
              project(
                model.plot.sideSetbackM,
                model.plot.depthM - model.plot.rearSetbackM,
                0.01,
                centerX,
                centerY,
                rotation
              ),
            ])}
            fill="none"
            stroke="#CBD5E1"
            strokeDasharray="5 4"
            strokeWidth={1}
          />

          {renderedFloors.map((floor) =>
            model.rooms
              .filter((room) => room.floorIndex === floor)
              .sort((a, b) => a.x + a.y - (b.x + b.y))
              .map((room) => (
                <g key={room.id}>
                  {renderRoom(room)}
                  {showInteriors && renderFurniture(room)}
                </g>
              ))
          )}

          {model.stairs.map((stair) => {
            const host = model.rooms.find((room) => room.id === stair.roomId);
            if (!host || !renderedFloors.includes(host.floorIndex)) return null;
            const baseZ = host.floorIndex * FLOOR_TO_FLOOR_M;
            const top = baseZ + WALL_HEIGHT_M;
            const start = project(host.x + 0.15, host.y + 0.15, baseZ, centerX, centerY, rotation);
            const end = project(
              host.x + host.width - 0.15,
              host.y + host.height - 0.15,
              top,
              centerX,
              centerY,
              rotation
            );
            return (
              <g key={stair.id}>
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke="#C2410C"
                  strokeWidth={2}
                  strokeDasharray="4 2"
                />
                {host.id === selectedRoomId && (
                  <text
                    x={end.x}
                    y={end.y - 4}
                    textAnchor="middle"
                    fontSize={8}
                    fill="#9A3412"
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    paintOrder="stroke"
                    style={{ pointerEvents: 'none' }}
                  >
                    stair · {stair.headroomClearanceM.toFixed(2)} m headroom
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="px-5 py-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          {selectedRoomId
            ? `Selected: ${
                model.rooms.find((room) => room.id === selectedRoomId)?.name ?? selectedRoomId
              }`
            : 'Click a room to inspect it in Walk Mode.'}
        </span>
        <span className="font-mono tabular-nums">
          {model.rooms.length} rooms · {model.openings.length} openings · {model.stairs.length} stair
        </span>
      </div>
    </section>
  );
};
