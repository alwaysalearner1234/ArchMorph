import {
  CanonicalProjectModel,
  DiagnosticFinding,
  ValidationReport,
} from '../contracts/canonicalModel';
import { cloneAdvisory } from './advisory';
import { sanitizeModel, slugify } from './sanitize';
import { ExportBundle, ExportOptions } from './types';

const csvCell = (value: string | number | boolean): string => {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const csvRows = (rows: Array<Array<string | number | boolean>>): string =>
  rows.map((row) => row.map(csvCell).join(',')).join('\n') + '\n';

const singleArtifact = (
  format: ExportBundle['format'],
  filename: string,
  mimeType: string,
  content: string,
  warnings: string[],
  generatedAt: string
): ExportBundle => ({
  format,
  generatedAt,
  artifacts: [{ filename, mimeType, content }],
  warnings,
  advisory: cloneAdvisory(),
});

export function exportValidationReport(
  model: CanonicalProjectModel,
  report: ValidationReport,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();

  const payload = {
    schema: 'archmorph.validation-report/v1',
    generatedAt,
    project: { id: safeModel.id, name: safeModel.name, version: safeModel.version },
    advisory,
    validation: {
      isValid: report.isValid,
      snappedWallCount: report.snappedWallCount,
      metrics: report.metrics,
      errorCount: report.errorCount,
      warningCount: report.warningCount,
      passCount: report.passCount,
      findings: report.findings,
    },
    exportWarnings: warnings,
  };

  return singleArtifact(
    'json',
    `${slugify(safeModel.name)}-validation-report.json`,
    'application/json',
    JSON.stringify(payload, null, 2),
    warnings,
    generatedAt
  );
}

export function exportRoomSchedule(
  model: CanonicalProjectModel,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const rows: Array<Array<string | number | boolean>> = [
    ['room_id', 'name', 'kind', 'level', 'x_m', 'y_m', 'width_m', 'height_m', 'area_sqm', 'private_zone'],
    ...safeModel.rooms.map((room) => [
      room.id,
      room.name,
      room.kind,
      room.floorIndex,
      room.x,
      room.y,
      room.width,
      room.height,
      Number((room.width * room.height).toFixed(2)),
      room.isPrivateZone,
    ]),
  ];

  return singleArtifact(
    'json',
    `${slugify(safeModel.name)}-room-schedule.csv`,
    'text/csv',
    csvRows(rows),
    warnings,
    generatedAt
  );
}

export function exportOpeningSchedule(
  model: CanonicalProjectModel,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const rows: Array<Array<string | number | boolean>> = [
    ['opening_id', 'host_room_id', 'kind', 'wall', 'offset_m', 'width_m', 'operable'],
    ...safeModel.openings.map((opening) => [
      opening.id,
      opening.roomId,
      opening.kind,
      opening.wall,
      opening.offsetM,
      opening.widthM,
      opening.operable,
    ]),
  ];

  return singleArtifact(
    'json',
    `${slugify(safeModel.name)}-opening-schedule.csv`,
    'text/csv',
    csvRows(rows),
    warnings,
    generatedAt
  );
}

export function exportStairSchedule(
  model: CanonicalProjectModel,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const rows: Array<Array<string | number | boolean>> = [
    [
      'stair_id',
      'host_room_id',
      'floor_from',
      'floor_to',
      'riser_m',
      'tread_m',
      'steps',
      'width_m',
      'bottom_landing',
      'top_landing',
      'headroom_m',
    ],
    ...safeModel.stairs.map((stair) => [
      stair.id,
      stair.roomId,
      stair.floorFrom,
      stair.floorTo,
      stair.riserHeightM,
      stair.treadDepthM,
      stair.stepCount,
      stair.widthM,
      stair.hasBottomLanding,
      stair.hasTopLanding,
      stair.headroomClearanceM,
    ]),
  ];

  return singleArtifact(
    'json',
    `${slugify(safeModel.name)}-stair-schedule.csv`,
    'text/csv',
    csvRows(rows),
    warnings,
    generatedAt
  );
}

export function exportSummaryMarkdown(
  model: CanonicalProjectModel,
  report?: ValidationReport,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();

  const findings = report?.findings ?? [];
  const byCategory = new Map<string, DiagnosticFinding[]>();
  for (const finding of findings) {
    const list = byCategory.get(finding.category) ?? [];
    list.push(finding);
    byCategory.set(finding.category, list);
  }

  const lines: string[] = [
    `# ${safeModel.name}`,
    '',
    `Version ${safeModel.version} · Generated ${generatedAt}`,
    '',
    '> **Advisory:** ' + advisory.notice,
    '',
    '## Site Envelope',
    '',
    report
      ? `- Plot area: ${report.metrics.plotAreaSqM} m²
- Gross covered area: ${report.metrics.grossCoveredAreaSqM} m²
- Total floor area: ${report.metrics.totalFloorAreaSqM} m²
- Plot coverage: ${report.metrics.plotCoveragePct}%
- Floor area ratio: ${report.metrics.floorAreaRatio}`
      : '- No validation metrics supplied.',
    '',
    '## Rooms',
    '',
    '| Room | Level | Size (m) | Area (m²) | Zone |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...safeModel.rooms.map(
      (room) =>
        `| ${room.name} | ${room.floorIndex} | ${room.width} × ${room.height} | ${(
          room.width * room.height
        ).toFixed(2)} | ${room.isPrivateZone ? 'Private' : 'Public'} |`
    ),
    '',
    '## Diagnostics',
    '',
  ];

  if (byCategory.size === 0) {
    lines.push('No diagnostics supplied.');
  } else {
    for (const [category, categoryFindings] of byCategory) {
      lines.push(`### ${category}`, '');
      for (const finding of categoryFindings) {
        lines.push(
          `- **${finding.severity.toUpperCase()}** — ${finding.title}: ${finding.detail}${
            finding.remediation ? ` _Remediation:_ ${finding.remediation}` : ''
          }`
        );
      }
      lines.push('');
    }
  }

  lines.push('## Not Covered By This Export', '');
  for (const area of advisory.nonCertifiedAreas) {
    lines.push(`- ${area}`);
  }
  lines.push('');

  return singleArtifact(
    'json',
    `${slugify(safeModel.name)}-summary.md`,
    'text/markdown',
    lines.join('\n'),
    warnings,
    generatedAt
  );
}

export function exportManifest(
  model: CanonicalProjectModel,
  options: ExportOptions = {}
): ExportBundle {
  const generatedAt = options.generatedAt ?? new Date().toISOString();
  const { model: safeModel, warnings } = sanitizeModel(model);
  const advisory = cloneAdvisory();
  const base = slugify(safeModel.name);

  const payload = {
    schema: 'archmorph.export-manifest/v1',
    generatedAt,
    project: { id: safeModel.id, name: safeModel.name, version: safeModel.version },
    advisory,
    artifacts: [
      { format: 'svg', filename: `${base}-floor-plan.svg`, mimeType: 'image/svg+xml' },
      { format: 'json', filename: `${base}-canonical.json`, mimeType: 'application/json' },
      { format: 'dxf', filename: `${base}-handoff.dxf`, mimeType: 'application/dxf' },
      { format: 'bim-json', filename: `${base}-bim-handoff.json`, mimeType: 'application/json' },
      { format: 'validation', filename: `${base}-validation-report.json`, mimeType: 'application/json' },
      { format: 'room-schedule', filename: `${base}-room-schedule.csv`, mimeType: 'text/csv' },
      { format: 'opening-schedule', filename: `${base}-opening-schedule.csv`, mimeType: 'text/csv' },
      { format: 'stair-schedule', filename: `${base}-stair-schedule.csv`, mimeType: 'text/csv' },
      { format: 'summary', filename: `${base}-summary.md`, mimeType: 'text/markdown' },
    ],
    warnings,
  };

  return singleArtifact(
    'json',
    `${base}-export-manifest.json`,
    'application/json',
    JSON.stringify(payload, null, 2),
    warnings,
    generatedAt
  );
}
