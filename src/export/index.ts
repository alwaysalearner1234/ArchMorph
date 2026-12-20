import { CanonicalProjectModel, ValidationReport } from '../contracts/canonicalModel';
import { cloneAdvisory } from './advisory';
import { exportCadBim } from './cadBimExporter';
import { exportJson } from './jsonExporter';
import { exportSvg } from './svgExporter';
import { ExportBundle, ExportOptions } from './types';

export * from './types';
export { ADVISORY_METADATA, cloneAdvisory } from './advisory';
export { sanitizeModel, slugify } from './sanitize';
export { exportSvg } from './svgExporter';
export { buildCanonicalExportPayload, exportJson } from './jsonExporter';
export { buildBimHandoffMetadata, buildDxf, exportCadBim } from './cadBimExporter';
export {
  exportManifest,
  exportOpeningSchedule,
  exportRoomSchedule,
  exportStairSchedule,
  exportSummaryMarkdown,
  exportValidationReport,
} from './scheduleExporter';

export function exportArchitectHandoff(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const svg = exportSvg(model, { generatedAt });
  const json = exportJson(model, report, { generatedAt });
  const cad = exportCadBim(model, report, { generatedAt });

  return {
    format: 'cad-bim',
    generatedAt,
    artifacts: [...json.artifacts, ...svg.artifacts, ...cad.artifacts],
    warnings: Array.from(new Set([...svg.warnings, ...json.warnings, ...cad.warnings])),
    advisory: cloneAdvisory(),
  };
}
