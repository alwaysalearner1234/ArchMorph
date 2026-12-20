import {
  CanonicalProjectModel,
  GeneratorIntakeParams,
  GeneratorResult,
  GeneratorStepEvent,
  OpeningSpec,
  RoomPolygon,
  StaircaseSpec,
} from '../contracts/canonicalModel';
import { validateModel } from '../validation/habitabilityEngine';

const round2 = (n: number): number => Math.round(n * 100) / 100;

export const DEFAULT_INTAKE_PARAMS: GeneratorIntakeParams = {
  familySize: 4,
  plotWidthM: 12,
  plotDepthM: 16,
  lifestyle: 'work-from-home',
  privacyNeeds: 'balanced-zoning',
  climate: 'temperate',
  budget: 'standard',
  floors: 2,
};

/**
 * Translates structured 6-parameter homeowner intake into a rule-checked canonical model.
 * If geometry or plot constraints cannot satisfy architectural rules, rejects atomically
 * and preserves the prior safe canonical model.
 */
export function generateStartingDesign(
  intake: GeneratorIntakeParams,
  previousSafeModel?: CanonicalProjectModel
): GeneratorResult {
  const steps: GeneratorStepEvent[] = [];

  const frontSetbackM = 2.0;
  const sideSetbackM = 1.2;
  const rearSetbackM = 2.0;
  const buildableW = round2(intake.plotWidthM - sideSetbackM * 2);
  const buildableD = round2(intake.plotDepthM - frontSetbackM - rearSetbackM);

  const minReqWidth = 7.4;
  const minReqDepth = 8.4;

  steps.push({
    step: 1,
    tool: 'Inspect',
    label: 'Inspect plot envelope & setbacks',
    detail: `Plot ${intake.plotWidthM}x${intake.plotDepthM} m yields ${Math.max(0, buildableW)}x${Math.max(0, buildableD)} m buildable zone.`,
    accepted: buildableW >= minReqWidth && buildableD >= minReqDepth,
  });

  if (buildableW < minReqWidth || buildableD < minReqDepth) {
    const fallbackModel = previousSafeModel ?? buildFallbackSafeModel();
    const { report } = validateModel(fallbackModel, intake.climate);
    return {
      ok: false,
      model: fallbackModel,
      validation: report,
      steps,
      rejectionReason: `Buildable footprint (${buildableW.toFixed(1)}x${buildableD.toFixed(1)} m) is too narrow for minimum ${minReqWidth}x${minReqDepth} m habitable rooms and setbacks. Prior canonical model preserved.`,
    };
  }

  const footprintW = round2(Math.min(buildableW, intake.budget === 'economy' ? 8.2 : 9.4));
  const footprintD = round2(Math.min(buildableD, intake.budget === 'economy' ? 9.2 : 10.6));
  const originX = sideSetbackM;
  const originY = frontSetbackM;

  const leftColW = round2(footprintW * 0.56);
  const corridorW = 1.2;
  const rightColW = round2(footprintW - leftColW - corridorW);
  const frontDepth = round2(footprintD * 0.48);
  const rearDepth = round2(footprintD - frontDepth);

  const rooms: RoomPolygon[] = [
    {
      id: 'gf-living',
      name: 'Living & Dining',
      kind: 'living',
      floorIndex: 0,
      x: originX,
      y: originY,
      width: leftColW,
      height: frontDepth,
      isPrivateZone: false,
    },
    {
      id: 'gf-kitchen',
      name: 'Kitchen',
      kind: 'kitchen',
      floorIndex: 0,
      x: originX,
      y: round2(originY + frontDepth),
      width: leftColW,
      height: rearDepth,
      isPrivateZone: false,
    },
    {
      id: 'gf-corridor',
      name: 'Central Hall',
      kind: 'corridor',
      floorIndex: 0,
      x: round2(originX + leftColW),
      y: originY,
      width: corridorW,
      height: footprintD,
      isPrivateZone: false,
    },
    {
      id: 'gf-bedroom-1',
      name: intake.lifestyle === 'work-from-home' ? 'Study / Guest Room' : 'Ground Bedroom',
      kind: 'bedroom',
      floorIndex: 0,
      x: round2(originX + leftColW + corridorW),
      y: originY,
      width: rightColW,
      height: frontDepth,
      isPrivateZone: true,
    },
    {
      id: 'gf-bath',
      name: 'Ground Bath',
      kind: 'bathroom',
      floorIndex: 0,
      x: round2(originX + leftColW + corridorW),
      y: round2(originY + frontDepth),
      width: rightColW,
      height: round2(rearDepth * 0.52),
      isPrivateZone: true,
    },
    {
      id: 'gf-stair',
      name: intake.floors === 2 ? 'Stairwell' : 'Utility / Mudroom',
      kind: intake.floors === 2 ? 'stairwell' : 'entry',
      floorIndex: 0,
      x: round2(originX + leftColW + corridorW),
      y: round2(originY + frontDepth + round2(rearDepth * 0.52)),
      width: rightColW,
      height: round2(rearDepth - round2(rearDepth * 0.52)),
      isPrivateZone: false,
    },
  ];

  steps.push({
    step: 2,
    tool: 'Design',
    label: 'Place ground-floor social & buffered private zones',
    detail: `Placed ${rooms.length} snapped ground-floor rooms (${intake.privacyNeeds} privacy zoning).`,
    accepted: true,
  });

  const openings: OpeningSpec[] = [
    {
      id: 'op-main-door',
      roomId: 'gf-corridor',
      kind: 'exterior-door',
      wall: 'north',
      offsetM: 0.15,
      widthM: 0.95,
      operable: true,
    },
    {
      id: 'op-living-north',
      roomId: 'gf-living',
      kind: 'window',
      wall: 'north',
      offsetM: 0.6,
      widthM: 2.0,
      operable: true,
    },
    {
      id: 'op-living-west',
      roomId: 'gf-living',
      kind: 'window',
      wall: 'west',
      offsetM: 0.8,
      widthM: 1.6,
      operable: true,
    },
    {
      id: 'op-kitchen-south',
      roomId: 'gf-kitchen',
      kind: 'window',
      wall: 'south',
      offsetM: 0.6,
      widthM: 1.6,
      operable: true,
    },
    {
      id: 'op-kitchen-west',
      roomId: 'gf-kitchen',
      kind: 'window',
      wall: 'west',
      offsetM: 0.8,
      widthM: 1.2,
      operable: true,
    },
    {
      id: 'op-br1-north',
      roomId: 'gf-bedroom-1',
      kind: 'egress-window',
      wall: 'north',
      offsetM: 0.5,
      widthM: 1.1,
      operable: true,
    },
    {
      id: 'op-br1-east',
      roomId: 'gf-bedroom-1',
      kind: 'window',
      wall: 'east',
      offsetM: 0.8,
      widthM: 1.1,
      operable: true,
    },
    {
      id: 'op-bath-east',
      roomId: 'gf-bath',
      kind: 'window',
      wall: 'east',
      offsetM: 0.4,
      widthM: 0.7,
      operable: true,
    },
  ];

  const stairs: StaircaseSpec[] = [];

  if (intake.floors === 2) {
    const upperRooms: RoomPolygon[] = [
      {
        id: 'uf-primary-br',
        name: 'Primary Bedroom',
        kind: 'bedroom',
        floorIndex: 1,
        x: originX,
        y: originY,
        width: leftColW,
        height: frontDepth,
        isPrivateZone: true,
      },
      {
        id: 'uf-bedroom-2',
        name: intake.familySize >= 4 ? 'Family Bedroom 2' : 'Upper Study',
        kind: intake.familySize >= 4 ? 'bedroom' : 'study',
        floorIndex: 1,
        x: originX,
        y: round2(originY + frontDepth),
        width: leftColW,
        height: rearDepth,
        isPrivateZone: true,
      },
      {
        id: 'uf-corridor',
        name: 'Upper Gallery',
        kind: 'corridor',
        floorIndex: 1,
        x: round2(originX + leftColW),
        y: originY,
        width: corridorW,
        height: footprintD,
        isPrivateZone: false,
      },
      {
        id: 'uf-bath',
        name: 'Upper Bath',
        kind: 'bathroom',
        floorIndex: 1,
        x: round2(originX + leftColW + corridorW),
        y: originY,
        width: rightColW,
        height: frontDepth,
        isPrivateZone: true,
      },
      {
        id: 'uf-stair',
        name: 'Upper Stairwell',
        kind: 'stairwell',
        floorIndex: 1,
        x: round2(originX + leftColW + corridorW),
        y: round2(originY + frontDepth),
        width: rightColW,
        height: rearDepth,
        isPrivateZone: false,
      },
    ];

    rooms.push(...upperRooms);
    openings.push(
      {
        id: 'op-uf-br1-n',
        roomId: 'uf-primary-br',
        kind: 'egress-window',
        wall: 'north',
        offsetM: 0.6,
        widthM: 1.4,
        operable: true,
      },
      {
        id: 'op-uf-br1-w',
        roomId: 'uf-primary-br',
        kind: 'window',
        wall: 'west',
        offsetM: 0.8,
        widthM: 1.2,
        operable: true,
      },
      {
        id: 'op-uf-br2-s',
        roomId: 'uf-bedroom-2',
        kind: 'egress-window',
        wall: 'south',
        offsetM: 0.6,
        widthM: 1.2,
        operable: true,
      },
      {
        id: 'op-uf-br2-w',
        roomId: 'uf-bedroom-2',
        kind: 'window',
        wall: 'west',
        offsetM: 0.8,
        widthM: 1.1,
        operable: true,
      },
      {
        id: 'op-uf-bath-e',
        roomId: 'uf-bath',
        kind: 'window',
        wall: 'east',
        offsetM: 0.6,
        widthM: 0.7,
        operable: true,
      }
    );

    stairs.push({
      id: 'main-stair',
      roomId: 'gf-stair',
      floorFrom: 0,
      floorTo: 1,
      riserHeightM: 0.175,
      treadDepthM: 0.27,
      stepCount: 16,
      widthM: 1.0,
      hasBottomLanding: true,
      hasTopLanding: true,
      headroomClearanceM: 2.15,
    });

    steps.push({
      step: 3,
      tool: 'Design',
      label: 'Add upper floor & 2.15 m headroom stairwell',
      detail: 'Placed upper bedrooms, gallery corridor, and stair landings.',
      accepted: true,
    });
  }

  const candidate: CanonicalProjectModel = {
    id: 'archmorph-starter-home',
    name: `${intake.familySize}-person ${intake.climate.replace('-', ' ')} home`,
    version: (previousSafeModel?.version ?? 0) + 1,
    plot: {
      widthM: intake.plotWidthM,
      depthM: intake.plotDepthM,
      frontSetbackM,
      sideSetbackM,
      rearSetbackM,
      frontOrientation: 'north',
    },
    rooms,
    openings,
    stairs,
  };

  const { alignedModel, report } = validateModel(candidate, intake.climate);

  steps.push({
    step: steps.length + 1,
    tool: 'Measure/Validate',
    label: report.isValid ? 'Canonical model passed all checks' : 'Validation rejected candidate',
    detail: `Coverage ${report.metrics.plotCoveragePct}% · FAR ${report.metrics.floorAreaRatio} · ${report.errorCount} errors.`,
    accepted: report.isValid,
  });

  if (!report.isValid && previousSafeModel) {
    return {
      ok: false,
      model: previousSafeModel,
      validation: validateModel(previousSafeModel, intake.climate).report,
      steps,
      rejectionReason: report.findings.find((f) => f.severity === 'error')?.detail ?? 'Invalid geometry rejected.',
    };
  }

  return {
    ok: report.isValid,
    model: alignedModel,
    validation: report,
    steps,
  };
}

function buildFallbackSafeModel(): CanonicalProjectModel {
  return generateStartingDesign(DEFAULT_INTAKE_PARAMS).model;
}
