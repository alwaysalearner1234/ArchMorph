import React from 'react';
import { Download, FileJson, FileText, Layers, Package } from 'lucide-react';
import { CanonicalProjectModel, ValidationReport } from '../../contracts/canonicalModel';
import {
  ExportBundle,
  exportArchitectHandoff,
  exportCadBim,
  exportJson,
  exportSvg,
} from '../../export';

interface ExportPanelProps {
  model: CanonicalProjectModel;
  report: ValidationReport;
}

interface LastExport {
  label: string;
  filenames: string[];
  warnings: string[];
  at: string;
}

function downloadArtifact(artifact: ExportBundle['artifacts'][number]): void {
  const blob = new Blob([artifact.content], { type: artifact.mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = artifact.filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ model, report }) => {
  const [lastExport, setLastExport] = React.useState<LastExport | null>(null);

  const runExport = (label: string, factory: () => ExportBundle) => {
    try {
      const bundle = factory();
      for (const artifact of bundle.artifacts) {
        downloadArtifact(artifact);
      }
      setLastExport({
        label,
        filenames: bundle.artifacts.map((artifact) => artifact.filename),
        warnings: bundle.warnings,
        at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    } catch (error) {
      setLastExport({
        label,
        filenames: [],
        warnings: [error instanceof Error ? error.message : String(error)],
        at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
    }
  };

  const buttons: Array<{
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
    factory: () => ExportBundle;
    emphasis: boolean;
  }> = [
    {
      label: 'SVG Floor Plan',
      detail: 'Advisory-stamped, per-level plan drawing',
      icon: FileText,
      factory: () => exportSvg(model),
      emphasis: true,
    },
    {
      label: 'JSON Canonical',
      detail: 'Full model, metrics and grouped diagnostics',
      icon: FileJson,
      factory: () => exportJson(model, report),
      emphasis: true,
    },
    {
      label: 'CAD / BIM Handoff',
      detail: 'DXF drawing + structured BIM metadata',
      icon: Layers,
      factory: () => exportCadBim(model, report),
      emphasis: true,
    },
    {
      label: 'Full Architect Bundle',
      detail: 'JSON + SVG + DXF/BIM in one click',
      icon: Package,
      factory: () => exportArchitectHandoff(model, report),
      emphasis: false,
    },
  ];

  return (
    <section aria-label="Structured export controls" className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Structured Architect Handoff</h2>
        <p className="text-xs text-slate-500">
          Export from the single canonical model. Every artifact carries the advisory boundary.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {buttons.map((button) => {
          const Icon = button.icon;
          return (
            <button
              key={button.label}
              type="button"
              onClick={() => runExport(button.label, button.factory)}
              className={`text-left rounded-lg border px-3 py-2.5 transition-colors ${
                button.emphasis
                  ? 'border-slate-300 bg-white hover:bg-slate-50'
                  : 'border-blue-200 bg-blue-50/60 hover:bg-blue-50'
              }`}
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Icon className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                {button.label}
                <Download className="w-3 h-3 ml-auto text-slate-400" aria-hidden="true" />
              </span>
              <span className="mt-1 block text-[10px] text-slate-500 leading-snug">
                {button.detail}
              </span>
            </button>
          );
        })}
      </div>

      {lastExport && (
        <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] text-slate-600 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-slate-800">Last export · {lastExport.label}</span>
            <span className="font-mono tabular-nums">{lastExport.at}</span>
          </div>
          {lastExport.filenames.length > 0 ? (
            <ul className="font-mono text-[10px] text-slate-600 space-y-0.5">
              {lastExport.filenames.map((filename) => (
                <li key={filename} className="truncate">
                  {filename}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-red-700">No artifacts were generated.</p>
          )}
          {lastExport.warnings.length > 0 && (
            <div className="text-amber-700">
              <p className="font-semibold">Export warnings</p>
              <ul className="list-disc list-inside space-y-0.5">
                {lastExport.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
