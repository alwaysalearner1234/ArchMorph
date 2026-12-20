import React from 'react';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Download,
  Footprints,
  PenTool,
  ShieldCheck,
  Sparkles,
  Undo2,
} from 'lucide-react';
import {
  CanonicalProjectModel,
  ClimateZone,
  GeneratorIntakeParams,
  GeneratorStepEvent,
  RoomPolygon,
} from '../../contracts/canonicalModel';
import { DEFAULT_INTAKE_PARAMS } from '../../generator/startingDesignGenerator';
import { canonicalProjectStore } from '../../state/canonicalProjectStore';
import { useCanonicalProject } from '../../state/useCanonicalProject';
import { architecturalToolRouter } from '../../tools/architecturalToolRouter';
import { FloorPlan2DCanvas } from '../chillsodealwayd/FloorPlan2DCanvas';
import { SiteMetricsHud } from '../chillsodealwayd/SiteMetricsHud';
import { AdvisoryBoundaryNotice } from '../bloom/AdvisoryBoundaryNotice';
import { ExportPanel } from '../bloom/ExportPanel';
import { InspectorDiagnostics } from '../bloom/InspectorDiagnostics';
import { Orbit3DView } from '../bloom/Orbit3DView';
import { WalkModeView } from '../bloom/WalkModeView';
import { DesignBriefPanel } from './DesignBriefPanel';
import { RoomInspector } from './RoomInspector';

export type StudioView = 'plan' | 'orbit' | 'walk';
type PanelTab = 'design' | 'inspect' | 'export';

interface StudioWorkspaceProps {
  view: StudioView;
  onViewChange: (view: StudioView) => void;
  onOpenProject: () => void;
}

interface ToastState {
  kind: 'success' | 'info' | 'error';
  message: string;
}

const STORAGE_KEY = 'archmorph_studio_project_v1';

const VIEW_TABS: Array<{
  id: StudioView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'plan', label: 'Plan', icon: PenTool },
  { id: 'orbit', label: '3D Orbit', icon: Box },
  { id: 'walk', label: 'Walk Mode', icon: Footprints },
];

const PANEL_TABS: Array<{
  id: PanelTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'design', label: 'Design', icon: PenTool },
  { id: 'inspect', label: 'Inspect', icon: ShieldCheck },
  { id: 'export', label: 'Export', icon: Download },
];

const round = (value: number): number => Math.round(value * 100) / 100;

export const StudioWorkspace: React.FC<StudioWorkspaceProps> = ({
  view,
  onViewChange,
  onOpenProject,
}) => {
  const snapshot = useCanonicalProject(canonicalProjectStore);
  const { model, report, climate } = snapshot;

  const [selectedRoomId, setSelectedRoomId] = React.useState<string | null>(
    model.rooms[0]?.id ?? null
  );
  const [activeFloor, setActiveFloor] = React.useState<number>(0);
  const [panel, setPanel] = React.useState<PanelTab>('design');
  const [intake, setIntake] = React.useState<GeneratorIntakeParams>(DEFAULT_INTAKE_PARAMS);
  const [steps, setSteps] = React.useState<GeneratorStepEvent[]>([]);
  const [rejectionReason, setRejectionReason] = React.useState<string | undefined>(undefined);
  const [projectName, setProjectName] = React.useState(model.name);
  const [toast, setToast] = React.useState<ToastState | null>(null);
  const [hydrated, setHydrated] = React.useState(false);
  const hydratedRef = React.useRef(false);
  const historyRef = React.useRef<CanonicalProjectModel[]>([]);
  const [canUndo, setCanUndo] = React.useState(false);

  const floors = React.useMemo(
    () => Array.from(new Set(model.rooms.map((room) => room.floorIndex))).sort((a, b) => a - b),
    [model.rooms]
  );

  const selectedRoom = model.rooms.find((room) => room.id === selectedRoomId) ?? null;

  React.useEffect(() => {
    if (!hydratedRef.current) {
      hydratedRef.current = true;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as {
            model?: CanonicalProjectModel;
            climate?: ClimateZone;
          };
          if (saved.model) {
            const result = canonicalProjectStore.commitDraft(
              saved.model,
              saved.climate ?? 'temperate'
            );
            if (result.applied) {
              setSelectedRoomId(result.snapshot.model.rooms[0]?.id ?? null);
              setProjectName(result.snapshot.model.name);
              if (result.snapshot.report.errorCount > 0) {
                setToast({
                  kind: 'info',
                  message: 'Loaded a saved draft with validation issues. Regenerate to recover.',
                });
              }
            }
          }
        }
      } catch {
        // Corrupt or unavailable local storage should not block the studio.
      }
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ model, climate }));
    } catch {
      // Ignore storage quota errors.
    }
  }, [climate, hydrated, model]);

  React.useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  React.useEffect(() => {
    if (selectedRoomId && !model.rooms.some((room) => room.id === selectedRoomId)) {
      setSelectedRoomId(model.rooms[0]?.id ?? null);
    }
    if (!floors.includes(activeFloor)) {
      setActiveFloor(floors[0] ?? 0);
    }
  }, [activeFloor, floors, model.rooms, selectedRoomId]);

  React.useEffect(() => {
    setProjectName(model.name);
  }, [model.name]);

  const pushHistory = () => {
    if (report.errorCount > 0) return;
    const last = historyRef.current[historyRef.current.length - 1];
    if (last?.version === model.version) return;
    historyRef.current.push(JSON.parse(JSON.stringify(model)) as CanonicalProjectModel);
    if (historyRef.current.length > 30) historyRef.current.shift();
    setCanUndo(true);
  };

  const commitDraft = (candidate: CanonicalProjectModel, successMessage: string) => {
    pushHistory();
    const result = canonicalProjectStore.commitDraft(candidate, climate);
    if (!result.applied) {
      setToast({
        kind: 'error',
        message: result.rejectionReason ?? 'That change could not be applied.',
      });
      return false;
    }
    if (result.ok) {
      setToast({ kind: 'success', message: successMessage });
    } else {
      setToast({
        kind: 'info',
        message: result.rejectionReason ?? 'Saved with validation warnings.',
      });
    }
    return true;
  };

  const handleUndo = () => {
    const previous = historyRef.current.pop();
    if (!previous) return;
    canonicalProjectStore.commitDraft(previous, climate);
    setCanUndo(historyRef.current.length > 0);
    setToast({ kind: 'success', message: 'Last change undone.' });
  };

  const handleSelectRoom = (roomId: string | null) => {
    setSelectedRoomId(roomId);
    const room = model.rooms.find((candidate) => candidate.id === roomId);
    if (room) setActiveFloor(room.floorIndex);
  };

  const handleSelectFloor = (floor: number) => {
    setActiveFloor(floor);
    const firstRoom = model.rooms.find((room) => room.floorIndex === floor);
    setSelectedRoomId(firstRoom?.id ?? null);
  };

  const handleMoveRoom = (roomId: string, dx: number, dy: number) => {
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: model.rooms.map((room) =>
        room.id === roomId ? { ...room, x: round(room.x + dx), y: round(room.y + dy) } : room
      ),
    };
    commitDraft(candidate, 'Room moved.');
  };

  const handleResizeRoom = (roomId: string, dw: number, dh: number) => {
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: model.rooms.map((room) =>
        room.id === roomId
          ? {
              ...room,
              width: Math.max(1, round(room.width + dw)),
              height: Math.max(1, round(room.height + dh)),
            }
          : room
      ),
    };
    commitDraft(candidate, 'Room resized.');
  };

  const handleApplyRoom = (
    patch: Partial<Pick<RoomPolygon, 'name' | 'width' | 'height' | 'x' | 'y'>>
  ) => {
    if (!selectedRoom) return;
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: model.rooms.map((room) =>
        room.id === selectedRoom.id
          ? {
              ...room,
              ...patch,
              width: Math.max(1, round(patch.width ?? room.width)),
              height: Math.max(1, round(patch.height ?? room.height)),
              x: round(patch.x ?? room.x),
              y: round(patch.y ?? room.y),
            }
          : room
      ),
    };
    commitDraft(candidate, 'Room updated.');
  };

  const handleDuplicateRoom = () => {
    if (!selectedRoom) return;
    const id = `${selectedRoom.id}-copy-${Date.now()}`;
    const copy: RoomPolygon = {
      ...selectedRoom,
      id,
      name: `${selectedRoom.name} copy`,
      x: round(selectedRoom.x + 0.5),
      y: round(selectedRoom.y + 0.5),
    };
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: [...model.rooms, copy],
    };
    if (commitDraft(candidate, 'Room duplicated.')) {
      setSelectedRoomId(id);
    }
  };

  const handleAddRoom = () => {
    const width = 3;
    const height = 3;
    const minX = model.plot.sideSetbackM;
    const maxX = Math.max(minX, model.plot.widthM - model.plot.sideSetbackM - width);
    const minY = model.plot.frontSetbackM;
    const maxY = Math.max(minY, model.plot.depthM - model.plot.rearSetbackM - height);
    const otherFloors = Array.from(new Set(model.rooms.map((room) => room.floorIndex)))
      .filter((floor) => floor !== activeFloor)
      .sort((a, b) => a - b);
    const floorCandidates = [activeFloor, ...otherFloors];
    let spot = { x: minX, y: minY };
    let floorForRoom = activeFloor;
    let found = false;
    for (const floor of floorCandidates) {
      for (let y = minY; y <= maxY + 0.001 && !found; y += 0.5) {
        for (let x = minX; x <= maxX + 0.001 && !found; x += 0.5) {
          const overlaps = model.rooms.some(
            (room) =>
              room.floorIndex === floor &&
              x < room.x + room.width + 0.05 &&
              x + width > room.x - 0.05 &&
              y < room.y + room.height + 0.05 &&
              y + height > room.y - 0.05
          );
          if (!overlaps) {
            spot = { x, y };
            floorForRoom = floor;
            found = true;
          }
        }
      }
      if (found) break;
    }
    if (!found) {
      setToast({
        kind: 'info',
        message: 'No free 3 × 3 m space. Move, resize, or delete a room first.',
      });
      return;
    }
    const id = `room-new-${Date.now().toString(36)}`;
    const room: RoomPolygon = {
      id,
      name: 'New room',
      kind: 'bedroom',
      floorIndex: floorForRoom,
      x: round(spot.x),
      y: round(spot.y),
      width,
      height,
      isPrivateZone: true,
    };
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: [...model.rooms, room],
    };
    if (
      commitDraft(
        candidate,
        floorForRoom === activeFloor
          ? 'Room added.'
          : `Room added on level ${floorForRoom + 1}.`
      )
    ) {
      setActiveFloor(floorForRoom);
      setSelectedRoomId(id);
    }
  };

  const handleDeleteRoom = () => {
    if (!selectedRoom) return;
    const candidate: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: model.rooms.filter((room) => room.id !== selectedRoom.id),
      openings: model.openings.filter((opening) => opening.roomId !== selectedRoom.id),
      stairs: model.stairs.filter((stair) => stair.roomId !== selectedRoom.id),
    };
    if (commitDraft(candidate, `${selectedRoom.name} deleted.`)) {
      setSelectedRoomId(null);
    }
  };

  const handleSnapWalls = () => {
    pushHistory();
    const preview = canonicalProjectStore.preview(model, climate);
    const result = canonicalProjectStore.commitDraft(preview.alignedModel, climate);
    const snapped = result.snapshot.report.snappedWallCount;
    setToast({
      kind: snapped > 0 ? 'success' : 'info',
      message:
        snapped > 0 ? `Aligned ${snapped} wall edge(s).` : 'No wall edges needed alignment.',
    });
  };

  const runGenerate = (params: GeneratorIntakeParams) => {
    const result = architecturalToolRouter.invoke('design.generate', { intake: params });
    if (!result.ok) {
      const message = result.error ?? 'The generator rejected this brief.';
      setRejectionReason(message);
      setToast({ kind: 'error', message });
      return;
    }
    const output = result.output as {
      model: CanonicalProjectModel;
      steps: GeneratorStepEvent[];
    };
    pushHistory();
    setSteps(output.steps);
    setRejectionReason(undefined);
    setSelectedRoomId(output.model.rooms[0]?.id ?? null);
    setActiveFloor(0);
    setProjectName(output.model.name);
    setToast({ kind: 'success', message: 'New concept generated and validated.' });
  };

  const handleRenameProject = () => {
    const name = projectName.trim();
    if (!name || name === model.name) {
      setProjectName(model.name);
      return;
    }
    const candidate: CanonicalProjectModel = { ...model, name, version: model.version + 1 };
    commitDraft(candidate, 'Project renamed.');
  };

  const handleFocus3D = () => {
    if (selectedRoom) setActiveFloor(selectedRoom.floorIndex);
    onViewChange('orbit');
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-stone-200 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-teal-700">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Concept studio
          </div>
          <input
            value={projectName}
            onChange={(event) => setProjectName(event.target.value)}
            onBlur={handleRenameProject}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            className="mt-1 w-full max-w-2xl border-0 bg-transparent p-0 font-display text-2xl font-semibold tracking-tight text-stone-900 outline-none focus:ring-0 sm:text-3xl"
            aria-label="Project name"
          />
          <p className="mt-1 text-xs text-stone-500">
            {model.plot.widthM} m × {model.plot.depthM} m plot · {model.rooms.length} rooms ·{' '}
            {floors.length} level{floors.length === 1 ? '' : 's'} · saved locally
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium ${
              report.errorCount === 0
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
          >
            {report.errorCount === 0 ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {report.errorCount === 0 ? 'All checks pass' : `${report.errorCount} issue(s)`}
          </span>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo
          </button>
          <button
            type="button"
            onClick={() => setPanel('export')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Export
          </button>
          <button
            type="button"
            onClick={onOpenProject}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50"
          >
            Project
          </button>
        </div>
      </header>

      <SiteMetricsHud metrics={report.metrics} report={report} modelVersion={model.version} />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white p-1 shadow-sm">
              {VIEW_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = view === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onViewChange(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-stone-500">
              {view === 'plan'
                ? 'Drag rooms to move. Use the corner handle to resize.'
                : view === 'orbit'
                ? 'Rotate the model, switch levels, and toggle the cutaway.'
                : 'Move between adjacent rooms and follow the stairs.'}
            </p>
          </div>

          {view === 'plan' && (
            <FloorPlan2DCanvas
              model={model}
              report={report}
              activeFloor={activeFloor}
              selectedRoomId={selectedRoomId}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
              onMoveRoom={handleMoveRoom}
              onResizeRoom={handleResizeRoom}
              onInjectSliverAndSnap={handleSnapWalls}
            />
          )}

          {view === 'orbit' && (
            <Orbit3DView
              model={model}
              report={report}
              activeFloor={activeFloor}
              selectedRoomId={selectedRoomId}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
            />
          )}

          {view === 'walk' && (
            <WalkModeView
              model={model}
              report={report}
              activeFloor={activeFloor}
              activeRoomId={selectedRoomId}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
            />
          )}
        </div>

        <aside className="space-y-4">
          <div className="inline-flex w-full items-center gap-1 rounded-xl border border-stone-200 bg-white p-1 shadow-sm">
            {PANEL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = panel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPanel(tab.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {panel === 'design' && (
            <>
              <DesignBriefPanel
                intake={intake}
                steps={steps}
                rejectionReason={rejectionReason}
                onChangeIntake={(patch) => setIntake((prev) => ({ ...prev, ...patch }))}
                onGenerate={() => runGenerate(intake)}
              />
              <RoomInspector
                room={selectedRoom}
                onApply={handleApplyRoom}
                onAddRoom={handleAddRoom}
                onDeleteRoom={handleDeleteRoom}
                onFocus3D={handleFocus3D}
                onDuplicate={handleDuplicateRoom}
              />
            </>
          )}

          {panel === 'inspect' && (
            <>
              <AdvisoryBoundaryNotice />
              <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <InspectorDiagnostics report={report} />
              </div>
            </>
          )}

          {panel === 'export' && (
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <ExportPanel model={model} report={report} />
            </div>
          )}
        </aside>
      </div>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2 rounded-xl border px-4 py-3 text-xs shadow-lg ${
            toast.kind === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : toast.kind === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {toast.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-relaxed">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
