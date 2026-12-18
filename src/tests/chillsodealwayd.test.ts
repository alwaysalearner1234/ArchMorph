import test from 'node:test';
import assert from 'node:assert/strict';
import { alignEdges, detectRoomOverlaps } from '../geometry/edgeAlignment.ts';
import {
  computeSiteMetrics,
  evaluateDeeperDiagnostics,
  validateModel,
  validateStaircases,
} from '../validation/habitabilityEngine.ts';
import {
  DEFAULT_INTAKE_PARAMS,
  generateStartingDesign,
} from '../generator/startingDesignGenerator.ts';

test('alignEdges eliminates small wall slivers within 0.25m tolerance', () => {
  const result = alignEdges([
    {
      id: 'r1',
      name: 'Living',
      kind: 'living',
      floorIndex: 0,
      x: 1,
      y: 2,
      width: 4,
      height: 5,
      isPrivateZone: false,
    },
    {
      id: 'r2',
      name: 'Hall',
      kind: 'corridor',
      floorIndex: 0,
      x: 5.12, // 0.12m sliver gap from r1.x + r1.width (= 5.0)
      y: 2,
      width: 1.2,
      height: 5,
      isPrivateZone: false,
    },
  ]);

  assert.equal(result.snappedCount, 1);
  assert.equal(result.rooms[1].x, 5);
  assert.equal(result.sliversEliminated[0].gapM, 0.12);
});

test('detectRoomOverlaps catches intersecting rooms on the same floor', () => {
  const overlaps = detectRoomOverlaps([
    {
      id: 'a',
      name: 'Living',
      kind: 'living',
      floorIndex: 0,
      x: 1,
      y: 2,
      width: 4,
      height: 4,
      isPrivateZone: false,
    },
    {
      id: 'b',
      name: 'Kitchen',
      kind: 'kitchen',
      floorIndex: 0,
      x: 4.5,
      y: 2,
      width: 3,
      height: 4,
      isPrivateZone: false,
    },
  ]);

  assert.equal(overlaps.length, 1);
  assert.equal(overlaps[0].overlapAreaSqM, 2);
});

test('validateStaircases rejects headroom below 2.0m and missing landings', () => {
  const findings = validateStaircases([
    {
      id: 's1',
      roomId: 'stair-1',
      floorFrom: 0,
      floorTo: 1,
      riserHeightM: 0.175,
      treadDepthM: 0.27,
      stepCount: 16,
      widthM: 1.0,
      hasBottomLanding: false,
      hasTopLanding: true,
      headroomClearanceM: 1.82,
    },
  ]);

  const ids = findings.map((f) => f.id);
  assert.ok(ids.includes('stair-landing-s1'));
  assert.ok(ids.includes('stair-headroom-s1'));
});

test('generateStartingDesign generates a valid multi-floor canonical model and computes metrics', () => {
  const generated = generateStartingDesign(DEFAULT_INTAKE_PARAMS);

  assert.equal(generated.ok, true);
  assert.equal(generated.validation.isValid, true);
  assert.equal(generated.validation.errorCount, 0);
  assert.ok(generated.model.rooms.length >= 10);
  assert.ok(generated.model.stairs.length === 1);

  const metrics = computeSiteMetrics(generated.model.plot, generated.model.rooms);
  assert.ok(metrics.grossCoveredAreaSqM > 0);
  assert.ok(metrics.plotCoveragePct > 0 && metrics.plotCoveragePct < 100);
  assert.ok(metrics.floorAreaRatio > 0);
});

test('generateStartingDesign atomically rejects impossible plot sizes without corrupting canonical state', () => {
  const safe = generateStartingDesign(DEFAULT_INTAKE_PARAMS);
  const rejected = generateStartingDesign(
    {
      ...DEFAULT_INTAKE_PARAMS,
      plotWidthM: 4.5,
      plotDepthM: 5.0,
    },
    safe.model
  );

  assert.equal(rejected.ok, false);
  assert.ok(rejected.rejectionReason);
  assert.equal(rejected.model.version, safe.model.version);
  assert.equal(rejected.model.rooms.length, safe.model.rooms.length);
  assert.equal(rejected.validation.isValid, true);
});

test('evaluateDeeperDiagnostics covers all 5 deeper habitability, accessibility & climate categories', () => {
  const safe = generateStartingDesign(DEFAULT_INTAKE_PARAMS);
  const findings = evaluateDeeperDiagnostics(safe.model, 'hot-dry');
  const categories = new Set(findings.map((f) => f.category));

  assert.ok(categories.has('daylighting'));
  assert.ok(categories.has('cross-ventilation'));
  assert.ok(categories.has('privacy-zoning'));
  assert.ok(categories.has('accessibility'));
  assert.ok(categories.has('climate-orientation'));

  const { report } = validateModel(safe.model, 'hot-dry');
  assert.equal(report.isValid, true);
});
