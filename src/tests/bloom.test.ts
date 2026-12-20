import test from 'node:test';
import assert from 'node:assert/strict';
import { CanonicalProjectModel } from '../contracts/canonicalModel.ts';
import {
  ADVISORY_METADATA,
  exportArchitectHandoff,
  exportCadBim,
  exportJson,
  exportSvg,
} from '../export/index.ts';
import {
  DEFAULT_INTAKE_PARAMS,
  generateStartingDesign,
} from '../generator/startingDesignGenerator.ts';
import { createCanonicalProjectStore } from '../state/canonicalProjectStore.ts';
import { createArchitecturalToolRouter } from '../tools/architecturalToolRouter.ts';

const buildSafeModel = (): CanonicalProjectModel => generateStartingDesign(DEFAULT_INTAKE_PARAMS).model;

const buildBrokenModel = (): CanonicalProjectModel => {
  const broken = JSON.parse(JSON.stringify(buildSafeModel())) as CanonicalProjectModel;
  broken.rooms[0].width = Number.NaN;
  broken.rooms.push({
    id: 'invalid-room',
    name: 'Invalid Room',
    kind: 'living',
    floorIndex: 0,
    x: 0,
    y: 0,
    width: -2,
    height: 3,
    isPrivateZone: false,
  });
  broken.openings.push({
    id: 'orphan-opening',
    roomId: 'missing-room',
    kind: 'window',
    wall: 'north',
    offsetM: 0,
    widthM: 1,
    operable: true,
  });
  broken.stairs.push({
    id: 'orphan-stair',
    roomId: 'missing-room',
    floorFrom: 0,
    floorTo: 1,
    riserHeightM: 0.175,
    treadDepthM: 0.27,
    stepCount: 16,
    widthM: 1,
    hasBottomLanding: true,
    hasTopLanding: true,
    headroomClearanceM: 2.1,
  });
  return broken;
};

test('canonical store rejects non-finite geometry atomically', () => {
  const store = createCanonicalProjectStore(buildSafeModel());
  const before = store.getSnapshot();

  const broken = JSON.parse(JSON.stringify(before.model)) as CanonicalProjectModel;
  broken.rooms[0].width = Number.NaN;
  const result = store.commit(broken);

  assert.equal(result.ok, false);
  assert.match(result.rejectionReason ?? '', /non-finite|non-positive/i);
  assert.equal(store.getSnapshot().model.version, before.model.version);
  assert.equal(store.getSnapshot().model.rooms[0].width, before.model.rooms[0].width);
});

test('SVG, JSON and CAD/BIM exporters sanitize invalid geometry without mutating the model', () => {
  const broken = buildBrokenModel();
  const originalWidth = broken.rooms[0].width;

  const svg = exportSvg(broken);
  const json = exportJson(broken);
  const cad = exportCadBim(broken);

  assert.equal(svg.artifacts.length, 1);
  assert.ok(svg.artifacts[0].content.includes('<svg'));
  assert.ok(svg.artifacts[0].content.includes('ADVISORY'));
  assert.ok(svg.warnings.length > 0);

  const jsonPayload = JSON.parse(json.artifacts[0].content) as {
    schema: string;
    advisory: { nonCertifiedAreas: string[] };
    warnings: string[];
  };
  assert.equal(jsonPayload.schema, 'archmorph.canonical-export/v1');
  assert.equal(jsonPayload.advisory.nonCertifiedAreas.length, 4);
  assert.ok(jsonPayload.warnings.length > 0);

  assert.equal(cad.artifacts.length, 2);
  const dxf = cad.artifacts.find((artifact) => artifact.filename.endsWith('.dxf'));
  const bim = cad.artifacts.find((artifact) => artifact.filename.endsWith('.json'));
  assert.ok(dxf && dxf.content.includes('SECTION') && dxf.content.includes('EOF'));
  const bimPayload = JSON.parse(bim!.content) as {
    schema: string;
    units: { length: string };
    nonCertification: string[];
    spaces: unknown[];
  };
  assert.equal(bimPayload.schema, 'archmorph.bim-handoff/v1');
  assert.equal(bimPayload.units.length, 'meter');
  assert.equal(bimPayload.nonCertification.length, 4);
  assert.ok(bimPayload.spaces.length > 0);

  assert.ok(Number.isNaN(originalWidth));
  assert.ok(Number.isNaN(broken.rooms[0].width));
});

test('architect handoff bundle includes JSON, SVG, DXF and BIM artifacts with advisory metadata', () => {
  const model = buildSafeModel();
  const bundle = exportArchitectHandoff(model);

  assert.ok(bundle.artifacts.length >= 4);
  const filenames = bundle.artifacts.map((artifact) => artifact.filename);
  assert.ok(filenames.some((filename) => filename.endsWith('.svg')));
  assert.ok(filenames.some((filename) => filename.endsWith('-canonical.json')));
  assert.ok(filenames.some((filename) => filename.endsWith('.dxf')));
  assert.ok(filenames.some((filename) => filename.endsWith('-bim-handoff.json')));
  assert.equal(bundle.advisory.nonCertifiedAreas.length, 4);
});

test('typed tool router exposes 57 operations across all five categories', () => {
  const router = createArchitecturalToolRouter(createCanonicalProjectStore(buildSafeModel()));
  const catalog = router.catalogByCategory();

  assert.equal(router.count(), 57);
  assert.equal(catalog.inspect.length, 12);
  assert.equal(catalog.design.length, 12);
  assert.equal(catalog.measure.length, 10);
  assert.equal(catalog.validate.length, 13);
  assert.equal(catalog.export.length, 10);

  for (const descriptor of router.listTools()) {
    assert.equal(descriptor.inputSchema.type, 'object');
    assert.ok(descriptor.description.length > 0);
  }
});

test('typed tool router executes inspect, measure, validate and export operations', () => {
  const router = createArchitecturalToolRouter(createCanonicalProjectStore(buildSafeModel()));

  const summary = router.invoke('inspect.project.summary');
  assert.equal(summary.ok, true);
  assert.ok((summary.output as { roomCount: number }).roomCount >= 10);

  const metrics = router.invoke('measure.siteMetrics');
  assert.equal(metrics.ok, true);
  assert.ok((metrics.output as { plotCoveragePct: number }).plotCoveragePct > 0);

  const daylight = router.invoke('validate.daylighting');
  assert.equal(daylight.ok, true);
  assert.ok(Array.isArray(daylight.output));

  const svg = router.invoke('export.svg');
  assert.equal(svg.ok, true);
  assert.equal((svg.output as { artifacts: unknown[] }).artifacts.length, 1);

  const cad = router.invoke('export.cadBim');
  assert.equal(cad.ok, true);
  assert.equal((cad.output as { artifacts: unknown[] }).artifacts.length, 2);

  const handoff = router.invoke('export.architectHandoff');
  assert.equal(handoff.ok, true);
  assert.ok((handoff.output as { artifacts: unknown[] }).artifacts.length >= 4);
});

test('design tools mutate canonical state and reject invalid mutations atomically', () => {
  const store = createCanonicalProjectStore(buildSafeModel());
  const router = createArchitecturalToolRouter(store);
  const startVersion = store.getSnapshot().model.version;

  const renamed = router.invoke('design.room.update', {
    roomId: 'gf-living',
    name: 'Great Room',
  });
  assert.equal(renamed.ok, true);
  assert.equal(store.getSnapshot().model.version, startVersion + 1);
  assert.equal(
    store.getSnapshot().model.rooms.find((room) => room.id === 'gf-living')?.name,
    'Great Room'
  );

  const versionAfterRename = store.getSnapshot().model.version;
  const impossible = router.invoke('design.generate', {
    intake: { plotWidthM: 4.5, plotDepthM: 5.0 },
  });
  assert.equal(impossible.ok, false);
  assert.ok(impossible.error);
  assert.equal(store.getSnapshot().model.version, versionAfterRename);

  const setbackBreach = router.invoke('design.room.move', {
    roomId: 'gf-living',
    dx: 100,
    dy: 0,
  });
  assert.equal(setbackBreach.ok, false);
  assert.equal(store.getSnapshot().model.version, versionAfterRename);
  assert.equal(
    store.getSnapshot().model.rooms.find((room) => room.id === 'gf-living')?.name,
    'Great Room'
  );
});

test('tool router surfaces all five deeper diagnostic categories', () => {
  const router = createArchitecturalToolRouter(createCanonicalProjectStore(buildSafeModel()));
  const tools: Array<[string, string]> = [
    ['validate.daylighting', 'daylighting'],
    ['validate.crossVentilation', 'cross-ventilation'],
    ['validate.privacyZoning', 'privacy-zoning'],
    ['validate.accessibility', 'accessibility'],
    ['validate.climateOrientation', 'climate-orientation'],
  ];

  for (const [tool, category] of tools) {
    const result = router.invoke(tool);
    assert.equal(result.ok, true);
    const findings = result.output as Array<{ category: string }>;
    assert.ok(findings.length > 0);
    assert.ok(findings.every((finding) => finding.category === category));
  }
});

test('every exporter carries the four non-certification boundaries', () => {
  const model = buildSafeModel();
  for (const bundle of [exportSvg(model), exportJson(model), exportCadBim(model)]) {
    assert.deepEqual(bundle.advisory.nonCertifiedAreas, ADVISORY_METADATA.nonCertifiedAreas);
    assert.equal(bundle.advisory.nonCertifiedAreas.length, 4);
    assert.ok(bundle.advisory.notice.toLowerCase().includes('early-stage'));
  }
});
