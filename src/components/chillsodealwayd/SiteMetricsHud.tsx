import React from 'react';
import { SiteEnvelopeMetrics, ValidationReport } from '../../contracts/canonicalModel';

interface SiteMetricsHudProps {
  metrics: SiteEnvelopeMetrics;
  report: ValidationReport;
  modelVersion: number;
}

export const SiteMetricsHud: React.FC<SiteMetricsHudProps> = ({
  metrics,
  report,
  modelVersion,
}) => {
  return (
    <section
      aria-label="Live Site and Envelope Metrics"
      className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
    >
      <div className="p-4">
        <div className="text-xs text-slate-500">Gross Covered Area</div>
        <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
          {metrics.grossCoveredAreaSqM.toFixed(1)} m²
        </div>
        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
          Plot: {metrics.plotAreaSqM.toFixed(0)} m²
        </div>
      </div>

      <div className="p-4">
        <div className="text-xs text-slate-500">Plot Coverage</div>
        <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
          {metrics.plotCoveragePct.toFixed(1)}%
        </div>
        <div className="mt-0.5 text-xs text-slate-500">Ground footprint ratio</div>
      </div>

      <div className="p-4">
        <div className="text-xs text-slate-500">Floor-Area Ratio (FAR)</div>
        <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
          {metrics.floorAreaRatio.toFixed(2)}
        </div>
        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
          Total: {metrics.totalFloorAreaSqM.toFixed(1)} m²
        </div>
      </div>

      <div className="p-4">
        <div className="text-xs text-slate-500">Geometry &amp; Edge Snap</div>
        <div
          className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
            report.errorCount === 0 ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {report.errorCount === 0 ? 'Valid' : `${report.errorCount} Errors`}
        </div>
        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {report.snappedWallCount} walls auto-snapped
        </div>
      </div>

      <div className="p-4 col-span-2 lg:col-span-1">
        <div className="text-xs text-slate-500">Canonical Model</div>
        <div className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
          v{modelVersion}
        </div>
        <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {report.passCount} checks passed · {report.warningCount} advisories
        </div>
      </div>
    </section>
  );
};
