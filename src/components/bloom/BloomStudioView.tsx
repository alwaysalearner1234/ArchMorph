import React from 'react';
import {
  Box,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Footprints,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  ClimateZone,
  GeneratorIntakeParams,
} from '../../contracts/canonicalModel';
import { DEFAULT_INTAKE_PARAMS } from '../../generator/startingDesignGenerator';
import { canonicalProjectStore } from '../../state/canonicalProjectStore';
import { useCanonicalProject } from '../../state/useCanonicalProject';
import { architecturalToolRouter } from '../../tools/architecturalToolRouter';
import { SiteMetricsHud } from '../chillsodealwayd/SiteMetricsHud';
import { AdvisoryBoundaryNotice } from './AdvisoryBoundaryNotice';
import { ExportPanel } from './ExportPanel';
import { InspectorDiagnostics } from './InspectorDiagnostics';
import { Orbit3DView } from './Orbit3DView';
import { WalkModeView } from './WalkModeView';

type StudioView = 'orbit' | 'walk';

interface ToolFeedback {
  ok: boolean;
  message: string;
}

const CLIMATES: ClimateZone[] = ['temperate', 'hot-dry', 'warm-humid', 'cold'];

export const BloomStudioView: React.FC = () => {
  const snapshot = useCanonicalProject(canonicalProjectStore);
  const { model, report, climate, revision } = snapshot;

  const [view, setView] = React.useState<StudioView>('orbit');
  const [activeFloor, setActiveFloor] = React.useState<number>(0);
  const [selectedRoomId, setSelectedRoomId] = React.useState<string | null>(
    model.rooms[0]?.id ?? null
  );
  const [intake, setIntake] = React.useState<GeneratorIntakeParams>(DEFAULT_INTAKE_PARAMS);
  const [feedback, setFeedback] = React.useState<ToolFeedback | null>(null);

  const floors = React.useMemo(
    () =>
      Array.from(new Set(model.rooms.map((room) => room.floorIndex))).sort((a, b) => a - b),
    [model.rooms]
  );

  React.useEffect(() => {
    if (selectedRoomId && !model.rooms.some((room) => room.id === selectedRoomId)) {
      setSelectedRoomId(model.rooms[0]?.id ?? null);
    }
    if (!floors.includes(activeFloor)) {
      setActiveFloor(floors[0] ?? 0);
    }
  }, [activeFloor, floors, model.rooms, selectedRoomId]);

  const handleSelectRoom = (roomId: string | null) => {
    setSelectedRoomId(roomId);
    const room = model.rooms.find((candidate) => candidate.id === roomId);
    if (room) {
      setActiveFloor(room.floorIndex);
    }
  };

  const handleSelectFloor = (floor: number) => {
    setActiveFloor(floor);
    const roomOnFloor = model.rooms.find((room) => room.floorIndex === floor);
    if (roomOnFloor) {
      setSelectedRoomId(roomOnFloor.id);
    }
  };

  const runGenerate = (params: GeneratorIntakeParams) => {
    const result = architecturalToolRouter.invoke('design.generate', { intake: params });
    if (!result.ok) {
      setFeedback({
        ok: false,
        message: result.error ?? 'The generator rejected this intake; prior canonical state preserved.',
      });
      return;
    }
    const output = result.output as {
      model: typeof model;
      steps: Array<{ label: string; detail: string; accepted: boolean }>;
    };
    setFeedback({
      ok: true,
      message:
        output.steps[output.steps.length - 1]?.detail ??
        'Canonical model regenerated and validated.',
    });
    setActiveFloor(0);
    setSelectedRoomId(output.model.rooms[0]?.id ?? null);
  };

  const handleTestInvalidPlot = () => {
    runGenerate({ ...intake, plotWidthM: 4.5, plotDepthM: 5.0 });
  };

  const catalog = architecturalToolRouter.catalogByCategory();
  const toolCount = architecturalToolRouter.count();

  return (
    <div className="space-y-6">
      <section className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Bloom Scope (#5 · #6 · #10 · #13 · #14) · Zero-Collision Contract
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            3D Orbit, Walk Mode, Inspector Diagnostics &amp; Structured Export
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Consumes the shared canonical project model read-only, then renders multi-floor 3D
            orbit, first-person walk mode, starter interiors, actionable diagnostic badges and
            SVG / JSON / CAD-BIM handoff exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-slate-700">
            canonical v{model.version} · rev {revision}
          </span>
          <span
            className={`px-2.5 py-1.5 rounded-md border ${
              report.isValid
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {report.isValid ? 'valid' : `${report.errorCount} errors`}
          </span>
          <span className="px-2.5 py-1.5 rounded-md border border-blue-200 bg-blue-50 text-blue-700">
            {toolCount} typed tools
          </span>
        </div>
      </section>

      <SiteMetricsHud metrics={report.metrics} report={report} modelVersion={model.version} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-4">
          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md w-fit">
            <button
              type="button"
              onClick={() => setView('orbit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                view === 'orbit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Box className="w-3.5 h-3.5" aria-hidden="true" />
              3D Orbit
            </button>
            <button
              type="button"
              onClick={() => setView('walk')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                view === 'walk'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
              Walk Mode
            </button>
          </div>

          {view === 'orbit' ? (
            <Orbit3DView
              model={model}
              report={report}
              activeFloor={activeFloor}
              selectedRoomId={selectedRoomId}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
            />
          ) : (
            <WalkModeView
              model={model}
              report={report}
              activeFloor={activeFloor}
              activeRoomId={selectedRoomId}
              onSelectFloor={handleSelectFloor}
              onSelectRoom={handleSelectRoom}
            />
          )}

          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Starting-Design Intake · WebMCP Tool Wiring
                </h2>
                <p className="text-xs text-slate-500">
                  Calls <span className="font-mono">design.generate</span> through the typed router;
                  invalid plots are rejected atomically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => runGenerate(intake)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Generate Starter Design
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              <label className="text-[10px] text-slate-500 space-y-1">
                <span className="block font-medium">Family size</span>
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={intake.familySize}
                  onChange={(event) =>
                    setIntake((prev) => ({ ...prev, familySize: Number(event.target.value) }))
                  }
                  className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs text-slate-800"
                />
              </label>
              <label className="text-[10px] text-slate-500 space-y-1">
                <span className="block font-medium">Plot width (m)</span>
                <input
                  type="number"
                  min={5}
                  step={0.5}
                  value={intake.plotWidthM}
                  onChange={(event) =>
                    setIntake((prev) => ({ ...prev, plotWidthM: Number(event.target.value) }))
                  }
                  className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs text-slate-800"
                />
              </label>
              <label className="text-[10px] text-slate-500 space-y-1">
                <span className="block font-medium">Plot depth (m)</span>
                <input
                  type="number"
                  min={5}
                  step={0.5}
                  value={intake.plotDepthM}
                  onChange={(event) =>
                    setIntake((prev) => ({ ...prev, plotDepthM: Number(event.target.value) }))
                  }
                  className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs text-slate-800"
                />
              </label>
              <label className="text-[10px] text-slate-500 space-y-1">
                <span className="block font-medium">Floors</span>
                <select
                  value={intake.floors}
                  onChange={(event) =>
                    setIntake((prev) => ({ ...prev, floors: Number(event.target.value) as 1 | 2 }))
                  }
                  className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs text-slate-800"
                >
                  <option value={1}>1 floor</option>
                  <option value={2}>2 floors</option>
                </select>
              </label>
              <label className="text-[10px] text-slate-500 space-y-1">
                <span className="block font-medium">Climate</span>
                <select
                  value={intake.climate}
                  onChange={(event) =>
                    setIntake((prev) => ({ ...prev, climate: event.target.value as ClimateZone }))
                  }
                  className="w-full px-2 py-1.5 border border-slate-200 rounded text-xs text-slate-800"
                >
                  {CLIMATES.map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleTestInvalidPlot}
                  className="w-full px-2 py-1.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-medium rounded transition-colors"
                >
                  Test invalid plot
                </button>
              </div>
            </div>

            {feedback && (
              <div
                className={`flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${
                  feedback.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
                }`}
              >
                {feedback.ok ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </section>
        </div>

        <div className="xl:col-span-4 space-y-4">
          <AdvisoryBoundaryNotice />

          <InspectorDiagnostics report={report} />

          <ExportPanel model={model} report={report} />

          <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">WebMCP Tool Router</h2>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              {toolCount} typed operations across Inspect, Design, Measure, Validate and Export.
              Every call reads or writes the same canonical store.
            </p>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {(
                [
                  ['Inspect', catalog.inspect.length],
                  ['Design', catalog.design.length],
                  ['Measure', catalog.measure.length],
                  ['Validate', catalog.validate.length],
                  ['Export', catalog.export.length],
                ] as const
              ).map(([label, count]) => (
                <div key={label} className="rounded border border-slate-200 bg-slate-50 py-1.5">
                  <div className="text-sm font-mono font-semibold text-slate-800 tabular-nums">
                    {count}
                  </div>
                  <div className="text-[9px] text-slate-500">{label}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 pt-1">
              <ClipboardCheck className="w-3 h-3" aria-hidden="true" />
              Climate: <span className="font-mono text-slate-700">{climate}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
