import React from 'react';
import {
  Compass,
  MoveHorizontal,
  Shield,
  Sun,
  Wind,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  DiagnosticCategory,
  DiagnosticFinding,
  ValidationReport,
} from '../../contracts/canonicalModel';

interface InspectorDiagnosticsProps {
  report: ValidationReport;
}

interface DeeperCategorySpec {
  category: DiagnosticCategory;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEEPER_CATEGORIES: DeeperCategorySpec[] = [
  {
    category: 'daylighting',
    label: 'Deeper Daylighting',
    description: 'Window-to-floor aperture ratio and room depth reach.',
    icon: Sun,
  },
  {
    category: 'cross-ventilation',
    label: 'Cross-Ventilation',
    description: 'Dual-aspect operable openings for passive cooling.',
    icon: Wind,
  },
  {
    category: 'privacy-zoning',
    label: 'Privacy Zoning',
    description: 'Buffers between public social zones and private rooms.',
    icon: Shield,
  },
  {
    category: 'accessibility',
    label: 'Accessibility Clearances',
    description: 'Corridor and entry-door clear widths for step-free access.',
    icon: MoveHorizontal,
  },
  {
    category: 'climate-orientation',
    label: 'Climate Orientation',
    description: 'Climate-responsive glazing and massing guidance.',
    icon: Compass,
  },
];

const severityOf = (findings: DiagnosticFinding[]): 'error' | 'warning' | 'pass' => {
  if (findings.some((finding) => finding.severity === 'error')) return 'error';
  if (findings.some((finding) => finding.severity === 'warning')) return 'warning';
  return 'pass';
};

const severityStyles: Record<'error' | 'warning' | 'pass', string> = {
  error: 'bg-red-50 text-red-700 border-red-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  pass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const SeverityIcon: React.FC<{ severity: 'error' | 'warning' | 'pass' }> = ({ severity }) => {
  if (severity === 'error') return <XCircle className="w-3 h-3" aria-hidden="true" />;
  if (severity === 'warning') return <AlertTriangle className="w-3 h-3" aria-hidden="true" />;
  return <CheckCircle2 className="w-3 h-3" aria-hidden="true" />;
};

export const InspectorDiagnostics: React.FC<InspectorDiagnosticsProps> = ({ report }) => {
  const findingsByCategory = React.useMemo(() => {
    const map = new Map<DiagnosticCategory, DiagnosticFinding[]>();
    for (const finding of report.findings) {
      const list = map.get(finding.category) ?? [];
      list.push(finding);
      map.set(finding.category, list);
    }
    return map;
  }, [report.findings]);

  const structuralCounts = {
    geometry: report.findings.filter((finding) => finding.category === 'geometry').length,
    staircase: report.findings.filter((finding) => finding.category === 'staircase').length,
    setback: report.findings.filter((finding) => finding.category === 'setback').length,
    egress: report.findings.filter((finding) => finding.category === 'egress').length,
  };

  return (
    <section aria-label="Inspector diagnostic badges" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Inspector Diagnostics</h2>
          <p className="text-xs text-slate-500">
            Deeper habitability, accessibility and climate badges with remediation hints.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px] font-mono tabular-nums">
          <span className="px-2 py-1 rounded border border-red-200 bg-red-50 text-red-700">
            {report.errorCount} errors
          </span>
          <span className="px-2 py-1 rounded border border-amber-200 bg-amber-50 text-amber-700">
            {report.warningCount} warnings
          </span>
          <span className="px-2 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-700">
            {report.passCount} passed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {DEEPER_CATEGORIES.map((spec) => {
          const findings = findingsByCategory.get(spec.category) ?? [];
          const severity = severityOf(findings);
          const Icon = spec.icon;
          return (
            <div
              key={spec.category}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <Icon className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {spec.label}
                    </div>
                    <div className="text-[10px] text-slate-500 leading-snug">
                      {spec.description}
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold uppercase shrink-0 ${severityStyles[severity]}`}
                >
                  <SeverityIcon severity={severity} />
                  {severity}
                </span>
              </div>

              {findings.length === 0 ? (
                <p className="text-[10px] text-slate-500">No findings recorded for this category.</p>
              ) : (
                <ul className="space-y-1">
                  {findings.map((finding) => (
                    <li key={finding.id} className="text-[10px] leading-snug text-slate-600">
                      <span className="font-medium text-slate-800">{finding.title}.</span>{' '}
                      {finding.detail}
                      {finding.remediation && (
                        <span className="block text-[10px] text-blue-700">
                          Fix: {finding.remediation}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            ['Geometry', structuralCounts.geometry],
            ['Staircase', structuralCounts.staircase],
            ['Setback', structuralCounts.setback],
            ['Egress', structuralCounts.egress],
          ] as const
        ).map(([label, count]) => (
          <div
            key={label}
            className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 flex items-center justify-between"
          >
            <span className="text-[10px] text-slate-500">{label}</span>
            <span className="text-[10px] font-mono text-slate-700 tabular-nums">{count}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
