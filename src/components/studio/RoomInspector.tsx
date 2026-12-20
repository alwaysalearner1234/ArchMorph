import React from 'react';
import { Box, Copy, Move, Ruler, Save } from 'lucide-react';
import { RoomPolygon } from '../../contracts/canonicalModel';

interface RoomInspectorProps {
  room: RoomPolygon | null;
  onApply: (patch: Partial<Pick<RoomPolygon, 'name' | 'width' | 'height' | 'x' | 'y'>>) => void;
  onFocus3D: () => void;
  onDuplicate: () => void;
}

const fieldClass =
  'w-full rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15';

const labelClass = 'mb-1 block text-[10px] font-medium uppercase tracking-wide text-stone-500';

export const RoomInspector: React.FC<RoomInspectorProps> = ({
  room,
  onApply,
  onFocus3D,
  onDuplicate,
}) => {
  const [draft, setDraft] = React.useState({
    name: room?.name ?? '',
    width: room?.width ?? 0,
    height: room?.height ?? 0,
    x: room?.x ?? 0,
    y: room?.y ?? 0,
  });

  React.useEffect(() => {
    if (!room) return;
    setDraft({
      name: room.name,
      width: room.width,
      height: room.height,
      x: room.x,
      y: room.y,
    });
  }, [room]);

  if (!room) {
    return (
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-stone-900">Room inspector</h2>
        <p className="mt-1 text-xs text-stone-500">
          Select a room on the plan to edit its name, size, and position.
        </p>
      </section>
    );
  }

  const area = Math.max(0, draft.width) * Math.max(0, draft.height);

  return (
    <section className="rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-2 border-b border-stone-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-stone-900">Room inspector</h2>
          <p className="text-xs text-stone-500">
            {room.kind} · level {room.floorIndex + 1}
          </p>
        </div>
        <span className="rounded-full bg-stone-100 px-2 py-1 font-mono text-[10px] text-stone-600">
          {area.toFixed(1)} m²
        </span>
      </div>

      <div className="space-y-3 p-5">
        <label>
          <span className={labelClass}>Room name</span>
          <input
            type="text"
            value={draft.name}
            onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))}
            className={fieldClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          <label>
            <span className={labelClass}>
              <Ruler className="mr-1 inline h-3 w-3" aria-hidden="true" />
              Width (m)
            </span>
            <input
              type="number"
              min={1}
              step={0.1}
              value={draft.width}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, width: Number(event.target.value) || 1 }))
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>
              <Ruler className="mr-1 inline h-3 w-3" aria-hidden="true" />
              Depth (m)
            </span>
            <input
              type="number"
              min={1}
              step={0.1}
              value={draft.height}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, height: Number(event.target.value) || 1 }))
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>
              <Move className="mr-1 inline h-3 w-3" aria-hidden="true" />
              X (m)
            </span>
            <input
              type="number"
              step={0.1}
              value={draft.x}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, x: Number(event.target.value) || 0 }))
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>
              <Move className="mr-1 inline h-3 w-3" aria-hidden="true" />
              Y (m)
            </span>
            <input
              type="number"
              step={0.1}
              value={draft.y}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, y: Number(event.target.value) || 0 }))
              }
              className={fieldClass}
            />
          </label>
        </div>

        <button
          type="button"
          onClick={() =>
            onApply({
              name: draft.name.trim() || room.name,
              width: Math.max(1, draft.width),
              height: Math.max(1, draft.height),
              x: draft.x,
              y: draft.y,
            })
          }
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Apply room changes
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onFocus3D}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-medium text-stone-700 transition hover:bg-stone-50"
          >
            <Box className="h-3.5 w-3.5" aria-hidden="true" />
            View in 3D
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-[11px] font-medium text-stone-700 transition hover:bg-stone-50"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Duplicate
          </button>
        </div>
      </div>
    </section>
  );
};
