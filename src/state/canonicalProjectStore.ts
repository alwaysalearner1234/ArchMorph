import {
  CanonicalProjectModel,
  ClimateZone,
  ValidationReport,
} from '../contracts/canonicalModel';
import { DEFAULT_INTAKE_PARAMS, generateStartingDesign } from '../generator/startingDesignGenerator';
import { validateModel } from '../validation/habitabilityEngine';

export interface CanonicalSnapshot {
  model: CanonicalProjectModel;
  report: ValidationReport;
  climate: ClimateZone;
  revision: number;
}

export interface CommitResult {
  ok: boolean;
  applied: boolean;
  snapshot: CanonicalSnapshot;
  rejectionReason?: string;
}

export type SnapshotListener = () => void;

function hasFiniteGeometry(model: CanonicalProjectModel): boolean {
  if (!model || !model.plot || !Array.isArray(model.rooms)) {
    return false;
  }
  const plotValues = [
    model.plot.widthM,
    model.plot.depthM,
    model.plot.frontSetbackM,
    model.plot.sideSetbackM,
    model.plot.rearSetbackM,
  ];
  if (!plotValues.every((value) => Number.isFinite(value) && value >= 0)) {
    return false;
  }
  return model.rooms.every(
    (room) =>
      Number.isFinite(room.x) &&
      Number.isFinite(room.y) &&
      Number.isFinite(room.width) &&
      Number.isFinite(room.height) &&
      room.width > 0 &&
      room.height > 0 &&
      Number.isFinite(room.floorIndex) &&
      room.floorIndex >= 0
  );
}

/**
 * Single source of truth for the canonical project model.
 * Commits are validated atomically: an invalid candidate never replaces the
 * last valid snapshot, so 2D, 3D, walk mode and exports cannot drift apart.
 */
export class CanonicalProjectStore {
  private snapshot: CanonicalSnapshot;
  private readonly listeners = new Set<SnapshotListener>();

  constructor(model: CanonicalProjectModel, climate: ClimateZone = 'temperate') {
    const { alignedModel, report } = validateModel(model, climate);
    this.snapshot = { model: alignedModel, report, climate, revision: 0 };
  }

  getSnapshot = (): CanonicalSnapshot => this.snapshot;

  subscribe = (listener: SnapshotListener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  commit(candidate: CanonicalProjectModel, climate: ClimateZone = this.snapshot.climate): CommitResult {
    if (!hasFiniteGeometry(candidate)) {
      return {
        ok: false,
        applied: false,
        snapshot: this.snapshot,
        rejectionReason:
          'Candidate model contains non-finite or non-positive geometry; prior canonical state preserved.',
      };
    }

    const { alignedModel, report } = validateModel(candidate, climate);

    if (report.errorCount > 0) {
      return {
        ok: false,
        applied: false,
        snapshot: this.snapshot,
        rejectionReason:
          report.findings.find((finding) => finding.severity === 'error')?.detail ??
          'Candidate model failed validation; prior canonical state preserved.',
      };
    }

    this.snapshot = {
      model: alignedModel,
      report,
      climate,
      revision: this.snapshot.revision + 1,
    };
    this.emit();
    return { ok: true, applied: true, snapshot: this.snapshot };
  }

  /**
   * Interactive editing commit. Unlike `commit`, validation errors do not block
   * the update, so dragging a room can leave a visible, actionable warning.
   * Non-finite geometry is still rejected atomically.
   */
  commitDraft(
    candidate: CanonicalProjectModel,
    climate: ClimateZone = this.snapshot.climate
  ): CommitResult {
    if (!hasFiniteGeometry(candidate)) {
      return {
        ok: false,
        applied: false,
        snapshot: this.snapshot,
        rejectionReason:
          'Candidate model contains non-finite or non-positive geometry; prior canonical state preserved.',
      };
    }

    const { alignedModel, report } = validateModel(candidate, climate);
    this.snapshot = {
      model: alignedModel,
      report,
      climate,
      revision: this.snapshot.revision + 1,
    };
    this.emit();

    return {
      ok: report.errorCount === 0,
      applied: true,
      snapshot: this.snapshot,
      rejectionReason:
        report.errorCount > 0
          ? report.findings.find((finding) => finding.severity === 'error')?.detail
          : undefined,
    };
  }

  preview(
    candidate: CanonicalProjectModel,
    climate: ClimateZone = this.snapshot.climate
  ): { alignedModel: CanonicalProjectModel; report: ValidationReport } {
    return validateModel(candidate, climate);
  }

  setClimate(climate: ClimateZone): CommitResult {
    const { alignedModel, report } = validateModel(this.snapshot.model, climate);
    this.snapshot = {
      model: alignedModel,
      report,
      climate,
      revision: this.snapshot.revision + 1,
    };
    this.emit();
    return { ok: report.errorCount === 0, applied: true, snapshot: this.snapshot };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export function createInitialCanonicalModel(): CanonicalProjectModel {
  return generateStartingDesign(DEFAULT_INTAKE_PARAMS).model;
}

export function createCanonicalProjectStore(
  model: CanonicalProjectModel = createInitialCanonicalModel(),
  climate: ClimateZone = 'temperate'
): CanonicalProjectStore {
  return new CanonicalProjectStore(model, climate);
}

/** Shared workspace instance consumed by every Bloom surface and tool handler. */
export const canonicalProjectStore = createCanonicalProjectStore();
