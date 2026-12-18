import React from 'react';
import {
  CanonicalProjectModel,
  GeneratorIntakeParams,
  GeneratorStepEvent,
} from '../../contracts/canonicalModel';
import {
  DEFAULT_INTAKE_PARAMS,
  generateStartingDesign,
} from '../../generator/startingDesignGenerator';
import { validateModel } from '../../validation/habitabilityEngine';
import { FloorPlan2DCanvas } from './FloorPlan2DCanvas';
import { SiteMetricsHud } from './SiteMetricsHud';
import { StartingDesignIntake } from './StartingDesignIntake';

export const ChillsodealwaydStudioView: React.FC = () => {
  const initialGen = React.useMemo(() => generateStartingDesign(DEFAULT_INTAKE_PARAMS), []);

  const [intake, setIntake] = React.useState<GeneratorIntakeParams>(DEFAULT_INTAKE_PARAMS);
  const [model, setModel] = React.useState<CanonicalProjectModel>(initialGen.model);
  const [steps, setSteps] = React.useState<GeneratorStepEvent[]>(initialGen.steps);
  const [rejectionReason, setRejectionReason] = React.useState<string | undefined>(undefined);
  const [activeFloor, setActiveFloor] = React.useState<number>(0);
  const [selectedRoomId, setSelectedRoomId] = React.useState<string | null>(
    initialGen.model.rooms[0]?.id ?? null
  );

  const { report } = React.useMemo(
    () => validateModel(model, intake.climate),
    [model, intake.climate]
  );

  const handleGenerate = (customIntake?: GeneratorIntakeParams) => {
    const target = customIntake ?? intake;
    const res = generateStartingDesign(target, model);
    setSteps(res.steps);
    if (!res.ok) {
      setRejectionReason(res.rejectionReason);
      return;
    }
    setRejectionReason(undefined);
    setModel(res.model);
    if (!res.model.rooms.some((r) => r.floorIndex === activeFloor)) {
      setActiveFloor(0);
    }
    setSelectedRoomId(res.model.rooms[0]?.id ?? null);
  };

  const handleTestInvalidPlot = () => {
    const invalidIntake: GeneratorIntakeParams = {
      ...intake,
      plotWidthM: 4.5,
      plotDepthM: 5.5,
    };
    handleGenerate(invalidIntake);
  };

  const handleMoveRoom = (roomId: string, dx: number, dy: number) => {
    setModel((prev) => ({
      ...prev,
      version: prev.version + 1,
      rooms: prev.rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              x: Math.round((r.x + dx) * 100) / 100,
              y: Math.round((r.y + dy) * 100) / 100,
            }
          : r
      ),
    }));
  };

  const handleResizeRoom = (roomId: string, dw: number, dh: number) => {
    setModel((prev) => ({
      ...prev,
      version: prev.version + 1,
      rooms: prev.rooms.map((r) =>
        r.id === roomId
          ? {
              ...r,
              width: Math.max(1.0, Math.round((r.width + dw) * 100) / 100),
              height: Math.max(1.0, Math.round((r.height + dh) * 100) / 100),
            }
          : r
      ),
    }));
  };

  const handleInjectSliverAndSnap = () => {
    const withSliver: CanonicalProjectModel = {
      ...model,
      version: model.version + 1,
      rooms: model.rooms.map((r) =>
        r.id === 'gf-corridor' ? { ...r, x: Math.round((r.x + 0.14) * 100) / 100 } : r
      ),
    };
    const { alignedModel } = validateModel(withSliver, intake.climate);
    setModel(alignedModel);
  };

  return (
    <div className="space-y-6">
      <section className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            chillsodealwayd Scope (#3 · #7 · #9 · #11 · #12) · Zero-Collision Contract
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            2D Floor Plan, Starting-Design Intake &amp; Validation Engine
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            Implements only <span className="font-mono text-slate-800">chillsodealwayd</span>{' '}
            modules (2D Canvas, Site Metrics HUD, 6-Parameter Generator, Edge Alignment, Staircase
            &amp; Deeper Diagnostic Evaluators). Bloom&apos;s 3D Orbit, Walk Mode, Inspector Badges UI,
            and Exporters remain untouched.
          </p>
        </div>
      </section>

      <SiteMetricsHud metrics={report.metrics} report={report} modelVersion={model.version} />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          <FloorPlan2DCanvas
            model={model}
            report={report}
            activeFloor={activeFloor}
            selectedRoomId={selectedRoomId}
            onSelectFloor={setActiveFloor}
            onSelectRoom={setSelectedRoomId}
            onMoveRoom={handleMoveRoom}
            onResizeRoom={handleResizeRoom}
            onInjectSliverAndSnap={handleInjectSliverAndSnap}
          />
        </div>

        <div className="xl:col-span-5 space-y-6">
          <StartingDesignIntake
            intake={intake}
            steps={steps}
            rejectionReason={rejectionReason}
            onChangeIntake={(patch) => setIntake((prev) => ({ ...prev, ...patch }))}
            onGenerate={() => handleGenerate()}
            onTestInvalidPlot={handleTestInvalidPlot}
          />

          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Engine Diagnostics Output (#7 &amp; #12)
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {report.findings.length} checks
              </span>
            </div>
            <div className="divide-y divide-slate-200 max-h-[340px] overflow-y-auto">
              {report.findings.map((f) => (
                <div key={f.id} className="px-5 py-3 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-900">{f.title}</span>
                    <span
                      className={`font-mono uppercase text-[11px] font-semibold ${
                        f.severity === 'error'
                          ? 'text-red-700'
                          : f.severity === 'warning'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }`}
                    >
                      {f.severity}
                    </span>
                  </div>
                  <p className="text-slate-600">{f.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
