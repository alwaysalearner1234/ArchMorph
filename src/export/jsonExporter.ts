import {
  CanonicalProjectModel,
  DiagnosticCategory,
  DiagnosticFinding,
  ValidationReport,
} from '../contracts/canonicalModel';
import { cloneAdvisory } from './advisory';
import { sanitizeModel, slugify } from './sanitize';
import { ExportBundle, ExportOptions } from './types';

const DIAGNOSTIC_CATEGORIES: DiagnosticCategory[] = [
  'geometry',
  'staircase',
  'setback',
  'egress',
  'daylighting',
  'cross-ventilation',
  'privacy-zoning',
  'accessibility',
  'climate-orientation',
];

const groupFindings = (
  findings: DiagnosticFinding[]
): Record<DiagnosticCategory, DiagnosticFinding[]> => {
  const grouped = Object.fromEntries(
    DIAGNOSTIC_CATEGORIES.map((category) => [category, [] as DiagnosticFinding[]])
  ) as Record<DiagnosticCategory, DiagnosticFinding[]>;

  for (const finding of findings) {
    grouped[finding.category].push(finding);
  }
  return grouped;
};

export function buildCanonicalExportPayload(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  generatedAt: string = new Date().toISOString()
): Record<string, unknown> {
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();

  return {
    schema: 'archmorph.canonical-export/v1',
    schemaVersion: 1,
    generatedAt,
    advisory,
    warnings,
    project: {
      id: safeModel.id,
      name: safeModel.name,
      version: safeModel.version,
      units: 'meters',
      plot: safeModel.plot,
    },
    model: {
      rooms: safeModel.rooms,
      openings: safeModel.openings,
      stairs: safeModel.stairs,
    },
    validation: report
      ? {
          isValid: report.isValid,
          snappedWallCount: report.snappedWallCount,
          metrics: report.metrics,
          errorCount: report.errorCount,
          warningCount: report.warningCount,
          passCount: report.passCount,
          findingsByCategory: groupFindings(report.findings),
        }
      : {
          isValid: null,
          note: 'No validation report was supplied with this export.',
        },
  };
}

/**
 * Exports the canonical model plus validation diagnostics and advisory metadata
 * as a single machine-readable JSON document.
 */
export function exportJson(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const payload = buildCanonicalExportPayload(model, report, generatedAt);
  const warnings = Array.isArray(payload.warnings) ? (payload.warnings as string[]) : [];
  const safeName = (payload.project as { name: string }).name;

  return {
    format: 'json',
    generatedAt,
    artifacts: [
      {
        filename: `${slugify(safeName)}-canonical.json`,
        mimeType: 'application/json',
        content: JSON.stringify(payload, null, 2),
      },
    ],
    warnings,
    advisory: cloneAdvisory(),
  };
}
