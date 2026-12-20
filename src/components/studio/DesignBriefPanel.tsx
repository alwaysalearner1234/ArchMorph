import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import {
  BudgetTier,
  ClimateZone,
  GeneratorIntakeParams,
  GeneratorStepEvent,
  LifestyleMode,
  PrivacyPreference,
} from '../../contracts/canonicalModel';

interface DesignBriefPanelProps {
  intake: GeneratorIntakeParams;
  steps: GeneratorStepEvent[];
  rejectionReason?: string;
  onChangeIntake: (patch: Partial<GeneratorIntakeParams>) => void;
  onGenerate: () => void;
}

const fieldClass =
  'w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15';

const labelClass = 'mb-1.5 block text-[11px] font-medium uppercase tracking-wide text-stone-500';

export const DesignBriefPanel: React.FC<DesignBriefPanelProps> = ({
  intake,
  steps,
  rejectionReason,
  onChangeIntake,
  onGenerate,
}) => {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="border-b border-stone-100 px-5 py-4">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Design brief</h2>
            <p className="text-xs text-stone-500">
              Describe how you live. We will generate a rule-checked starting plan.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className={labelClass}>Family size</span>
            <input
              type="number"
              min={1}
              max={10}
              value={intake.familySize}
              onChange={(event) =>
                onChangeIntake({ familySize: Math.max(1, Number(event.target.value) || 1) })
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>Stories</span>
            <select
              value={intake.floors}
              onChange={(event) =>
                onChangeIntake({ floors: Number(event.target.value) as 1 | 2 })
              }
              className={fieldClass}
            >
              <option value={1}>Single storey</option>
              <option value={2}>Two storeys</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Plot width (m)</span>
            <input
              type="number"
              min={5}
              max={40}
              step={0.5}
              value={intake.plotWidthM}
              onChange={(event) =>
                onChangeIntake({ plotWidthM: Math.max(5, Number(event.target.value) || 5) })
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>Plot depth (m)</span>
            <input
              type="number"
              min={5}
              max={50}
              step={0.5}
              value={intake.plotDepthM}
              onChange={(event) =>
                onChangeIntake({ plotDepthM: Math.max(5, Number(event.target.value) || 5) })
              }
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>Lifestyle</span>
            <select
              value={intake.lifestyle}
              onChange={(event) =>
                onChangeIntake({ lifestyle: event.target.value as LifestyleMode })
              }
              className={fieldClass}
            >
              <option value="compact-family">Compact family</option>
              <option value="work-from-home">Work from home</option>
              <option value="multi-generational">Multi-generational</option>
              <option value="entertaining">Open entertaining</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Privacy</span>
            <select
              value={intake.privacyNeeds}
              onChange={(event) =>
                onChangeIntake({ privacyNeeds: event.target.value as PrivacyPreference })
              }
              className={fieldClass}
            >
              <option value="open-social">Open social</option>
              <option value="balanced-zoning">Balanced zoning</option>
              <option value="high-privacy">High privacy</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Climate</span>
            <select
              value={intake.climate}
              onChange={(event) =>
                onChangeIntake({ climate: event.target.value as ClimateZone })
              }
              className={fieldClass}
            >
              <option value="temperate">Temperate</option>
              <option value="hot-dry">Hot &amp; dry</option>
              <option value="warm-humid">Warm &amp; humid</option>
              <option value="cold">Cold</option>
            </select>
          </label>
          <label>
            <span className={labelClass}>Budget</span>
            <select
              value={intake.budget}
              onChange={(event) =>
                onChangeIntake({ budget: event.target.value as BudgetTier })
              }
              className={fieldClass}
            >
              <option value="economy">Economy</option>
              <option value="standard">Standard</option>
              <option value="custom">Custom</option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Generate concept
        </button>

        {rejectionReason && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-900"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <div className="font-semibold">That brief could not be built</div>
              <p className="mt-0.5 leading-relaxed">{rejectionReason}</p>
            </div>
          </div>
        )}

        {steps.length > 0 && (
          <details className="group rounded-lg border border-stone-200 bg-stone-50/70">
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs font-medium text-stone-700">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                How this concept was built
              </span>
              <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <ol className="space-y-2 border-t border-stone-200 px-3 py-2.5">
              {steps.map((step) => (
                <li key={step.step} className="flex items-start gap-2 text-[11px] leading-snug">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${
                      step.accepted
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {step.step}
                  </span>
                  <div>
                    <span className="font-medium text-stone-800">{step.label}</span>
                    <p className="text-stone-500">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </section>
  );
};
