import React from 'react';
import { Play, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  BudgetTier,
  ClimateZone,
  GeneratorIntakeParams,
  GeneratorStepEvent,
  LifestyleMode,
  PrivacyPreference,
} from '../../contracts/canonicalModel';

interface StartingDesignIntakeProps {
  intake: GeneratorIntakeParams;
  steps: GeneratorStepEvent[];
  rejectionReason?: string;
  onChangeIntake: (patch: Partial<GeneratorIntakeParams>) => void;
  onGenerate: () => void;
  onTestInvalidPlot: () => void;
}

export const StartingDesignIntake: React.FC<StartingDesignIntakeProps> = ({
  intake,
  steps,
  rejectionReason,
  onChangeIntake,
  onGenerate,
  onTestInvalidPlot,
}) => {
  return (
    <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Starting-Design Generator (6-Parameter Intake)
          </h2>
          <p className="text-xs text-slate-500">
            Prompt-to-canonical-model intake driving Inspect &amp; Design steps safely.
          </p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="intake-family" className="block text-xs font-medium text-slate-700 mb-1">
              Family Size
            </label>
            <input
              id="intake-family"
              type="number"
              min={1}
              max={10}
              value={intake.familySize}
              onChange={(e) => onChangeIntake({ familySize: Number(e.target.value) || 1 })}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-200 rounded-md tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="intake-width" className="block text-xs font-medium text-slate-700 mb-1">
              Plot Width (m)
            </label>
            <input
              id="intake-width"
              type="number"
              min={4}
              max={40}
              step={0.5}
              value={intake.plotWidthM}
              onChange={(e) => onChangeIntake({ plotWidthM: Number(e.target.value) || 10 })}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-200 rounded-md tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="intake-depth" className="block text-xs font-medium text-slate-700 mb-1">
              Plot Depth (m)
            </label>
            <input
              id="intake-depth"
              type="number"
              min={4}
              max={50}
              step={0.5}
              value={intake.plotDepthM}
              onChange={(e) => onChangeIntake({ plotDepthM: Number(e.target.value) || 12 })}
              className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-200 rounded-md tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="intake-lifestyle" className="block text-xs font-medium text-slate-700 mb-1">
              Lifestyle
            </label>
            <select
              id="intake-lifestyle"
              value={intake.lifestyle}
              onChange={(e) => onChangeIntake({ lifestyle: e.target.value as LifestyleMode })}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="compact-family">Compact Family</option>
              <option value="work-from-home">Work From Home</option>
              <option value="multi-generational">Multi-Generational</option>
              <option value="entertaining">Open Entertaining</option>
            </select>
          </div>

          <div>
            <label htmlFor="intake-privacy" className="block text-xs font-medium text-slate-700 mb-1">
              Privacy Needs
            </label>
            <select
              id="intake-privacy"
              value={intake.privacyNeeds}
              onChange={(e) => onChangeIntake({ privacyNeeds: e.target.value as PrivacyPreference })}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="open-social">Open Social</option>
              <option value="balanced-zoning">Balanced Zoning</option>
              <option value="high-privacy">High Privacy</option>
            </select>
          </div>

          <div>
            <label htmlFor="intake-climate" className="block text-xs font-medium text-slate-700 mb-1">
              Climate
            </label>
            <select
              id="intake-climate"
              value={intake.climate}
              onChange={(e) => onChangeIntake({ climate: e.target.value as ClimateZone })}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="temperate">Temperate</option>
              <option value="hot-dry">Hot &amp; Dry</option>
              <option value="warm-humid">Warm &amp; Humid</option>
              <option value="cold">Cold</option>
            </select>
          </div>

          <div>
            <label htmlFor="intake-budget" className="block text-xs font-medium text-slate-700 mb-1">
              Budget Tier
            </label>
            <select
              id="intake-budget"
              value={intake.budget}
              onChange={(e) => onChangeIntake({ budget: e.target.value as BudgetTier })}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value="economy">Economy</option>
              <option value="standard">Standard</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          <div>
            <label htmlFor="intake-floors" className="block text-xs font-medium text-slate-700 mb-1">
              Stories
            </label>
            <select
              id="intake-floors"
              value={intake.floors}
              onChange={(e) => onChangeIntake({ floors: Number(e.target.value) as 1 | 2 })}
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-md"
            >
              <option value={1}>1 Floor</option>
              <option value={2}>2 Floors (Stairwell)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onGenerate}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Generate Starting Plan</span>
          </button>

          <button
            type="button"
            onClick={onTestInvalidPlot}
            className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
          >
            Test Atomic Rejection (4.5m Plot)
          </button>
        </div>

        {rejectionReason && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-md px-4 py-3 text-xs text-red-900 flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <div className="font-semibold">Generative Step Rejected Safely</div>
              <p className="mt-0.5 leading-relaxed">{rejectionReason}</p>
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-slate-200 space-y-2">
          <div className="text-xs font-medium text-slate-700">Live Generation Step Feed</div>
          <ol className="space-y-1.5 text-xs">
            {steps.map((s) => (
              <li
                key={s.step}
                className="flex items-start justify-between gap-3 py-1.5 border-b border-slate-100 last:border-b-0"
              >
                <div className="flex items-start gap-2">
                  {s.accepted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div>
                    <span className="font-mono text-slate-500">[{s.tool}]</span>{' '}
                    <span className="font-medium text-slate-900">{s.label}</span>
                    <div className="text-slate-500">{s.detail}</div>
                  </div>
                </div>
                <span
                  className={`font-mono tabular-nums shrink-0 ${
                    s.accepted ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  Step {s.step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};
