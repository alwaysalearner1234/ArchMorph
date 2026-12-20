import {
  CanonicalProjectModel,
  DiagnosticCategory,
  GeneratorIntakeParams,
  OpeningSpec,
  RoomPolygon,
  StaircaseSpec,
} from '../contracts/canonicalModel';
import {
  detectRoomOverlaps,
  validatePlotSetbacks,
  validateTopologyAndOpenings,
} from '../geometry/edgeAlignment';
import { DEFAULT_INTAKE_PARAMS, generateStartingDesign } from '../generator/startingDesignGenerator';
import {
  CanonicalProjectStore,
  canonicalProjectStore,
} from '../state/canonicalProjectStore';
import {
  computeSiteMetrics,
  evaluateDeeperDiagnostics,
  validateModel,
  validateStaircases,
} from '../validation/habitabilityEngine';
import {
  ExportBundle,
  exportArchitectHandoff,
  exportCadBim,
  exportJson,
  exportManifest,
  exportOpeningSchedule,
  exportRoomSchedule,
  exportStairSchedule,
  exportSummaryMarkdown,
  exportSvg,
  exportValidationReport,
} from '../export';

export type ToolCategory = 'inspect' | 'design' | 'measure' | 'validate' | 'export';

export type ToolInput = Record<string, unknown>;

export interface ToolParameterSchema {
  type: 'string' | 'number' | 'integer' | 'boolean' | 'object' | 'array';
  description: string;
  enum?: string[];
}

export interface ToolInputSchema {
  type: 'object';
  properties: Record<string, ToolParameterSchema>;
  required?: string[];
}

export interface ToolDescriptor {
  name: string;
  category: ToolCategory;
  description: string;
  inputSchema: ToolInputSchema;
}

export interface ToolContext {
  store: CanonicalProjectStore;
}

export interface ArchitecturalTool extends ToolDescriptor {
  handler: (input: ToolInput, context: ToolContext) => unknown;
}

export interface ToolInvocationResult {
  ok: boolean;
  tool: string;
  category: ToolCategory;
  output?: unknown;
  error?: string;
}

export interface ArchitecturalToolRouter {
  listTools: () => ToolDescriptor[];
  getTool: (name: string) => ToolDescriptor | undefined;
  invoke: (name: string, input?: ToolInput) => ToolInvocationResult;
  catalogByCategory: () => Record<ToolCategory, ToolDescriptor[]>;
  count: () => number;
}

const asString = (input: ToolInput, key: string): string => {
  const value = input[key];
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`Expected "${key}" to be a non-empty string.`);
  }
  return value;
};

const asOptionalString = (input: ToolInput, key: string): string | undefined => {
  const value = input[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new Error(`Expected "${key}" to be a string.`);
  }
  return value;
};

const asNumber = (input: ToolInput, key: string): number => {
  const value = input[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Expected "${key}" to be a finite number.`);
  }
  return value;
};

const asOptionalNumber = (input: ToolInput, key: string): number | undefined => {
  const value = input[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Expected "${key}" to be a finite number.`);
  }
  return value;
};

const asObject = <T extends object>(input: ToolInput, key: string): T => {
  const value = input[key];
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Expected "${key}" to be an object.`);
  }
  return value as T;
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

function currentModel(context: ToolContext): CanonicalProjectModel {
  return context.store.getSnapshot().model;
}

function commitCandidate(
  context: ToolContext,
  candidate: CanonicalProjectModel
): CanonicalProjectModel {
  const result = context.store.commit({ ...candidate, version: candidate.version + 1 });
  if (!result.ok) {
    throw new Error(result.rejectionReason ?? 'Canonical state rejected the mutation.');
  }
  return result.snapshot.model;
}

function requireRoom(model: CanonicalProjectModel, roomId: string): RoomPolygon {
  const room = model.rooms.find((candidate) => candidate.id === roomId);
  if (!room) {
    throw new Error(`Unknown room "${roomId}".`);
  }
  return room;
}

function replaceRoom(
  model: CanonicalProjectModel,
  roomId: string,
  updater: (room: RoomPolygon) => RoomPolygon
): CanonicalProjectModel {
  requireRoom(model, roomId);
  return {
    ...model,
    rooms: model.rooms.map((room) => (room.id === roomId ? updater(room) : room)),
  };
}

const findCategoryFindings = (
  context: ToolContext,
  category: DiagnosticCategory
) => {
  const { model, climate } = context.store.getSnapshot();
  return evaluateDeeperDiagnostics(model, climate).filter(
    (finding) => finding.category === category
  );
};

const requireReport = (context: ToolContext) => context.store.getSnapshot().report;

const exportWith = (
  context: ToolContext,
  exporter: (model: CanonicalProjectModel, report: ReturnType<typeof requireReport>) => ExportBundle
): ExportBundle => {
  const { model } = context.store.getSnapshot();
  return exporter(model, requireReport(context));
};

const stringParam = (description: string, enumValues?: string[]): ToolParameterSchema => ({
  type: 'string',
  description,
  ...(enumValues ? { enum: enumValues } : {}),
});

const numberParam = (description: string): ToolParameterSchema => ({
  type: 'number',
  description,
});

const booleanParam = (description: string): ToolParameterSchema => ({
  type: 'boolean',
  description,
});

const objectParam = (description: string): ToolParameterSchema => ({
  type: 'object',
  description,
});

const defineTool = (
  name: string,
  category: ToolCategory,
  description: string,
  schemaProperties: Record<string, ToolParameterSchema>,
  handler: (input: ToolInput, context: ToolContext) => unknown,
  required: string[] = []
): ArchitecturalTool => ({
  name,
  category,
  description,
  inputSchema: { type: 'object', properties: schemaProperties, required },
  handler,
});

const ROOM_INPUT_PROPERTIES = {
  id: stringParam('Stable room identifier.'),
  name: stringParam('Human-readable room name.'),
  kind: stringParam('Room kind.', [
    'living',
    'kitchen',
    'bedroom',
    'bathroom',
    'study',
    'corridor',
    'stairwell',
    'entry',
  ]),
  floorIndex: { type: 'integer', description: 'Zero-based floor index.' } as ToolParameterSchema,
  x: numberParam('Room origin X in metres.'),
  y: numberParam('Room origin Y in metres.'),
  width: numberParam('Room width in metres.'),
  height: numberParam('Room depth in metres.'),
  isPrivateZone: booleanParam('Whether the room belongs to the private zone.'),
};

const OPENING_INPUT_PROPERTIES = {
  id: stringParam('Stable opening identifier.'),
  roomId: stringParam('Host room identifier.'),
  kind: stringParam('Opening kind.', ['door', 'window', 'egress-window', 'exterior-door']),
  wall: stringParam('Host wall.', ['north', 'east', 'south', 'west']),
  offsetM: numberParam('Offset along the host wall in metres.'),
  widthM: numberParam('Opening width in metres.'),
  operable: booleanParam('Whether the opening is operable.'),
};

const STAIR_INPUT_PROPERTIES = {
  id: stringParam('Stable staircase identifier.'),
  roomId: stringParam('Host stairwell room identifier.'),
  floorFrom: { type: 'integer', description: 'Lower floor index.' } as ToolParameterSchema,
  floorTo: { type: 'integer', description: 'Upper floor index.' } as ToolParameterSchema,
  riserHeightM: numberParam('Riser height in metres.'),
  treadDepthM: numberParam('Tread depth in metres.'),
  stepCount: { type: 'integer', description: 'Number of steps.' } as ToolParameterSchema,
  widthM: numberParam('Stair width in metres.'),
  hasBottomLanding: booleanParam('Whether a bottom landing exists.'),
  hasTopLanding: booleanParam('Whether a top landing exists.'),
  headroomClearanceM: numberParam('Headroom clearance in metres.'),
};

const INSPECT_TOOLS: ArchitecturalTool[] = [
  defineTool(
    'inspect.project.get',
    'inspect',
    'Return the canonical project model and validation summary.',
    {},
    (_input, context) => {
      const snapshot = context.store.getSnapshot();
      return {
        model: snapshot.model,
        summary: {
          isValid: snapshot.report.isValid,
          errorCount: snapshot.report.errorCount,
          warningCount: snapshot.report.warningCount,
        },
        revision: snapshot.revision,
      };
    }
  ),
  defineTool(
    'inspect.project.summary',
    'inspect',
    'Return counts and identity for the canonical project.',
    {},
    (_input, context) => {
      const { model, report, revision } = context.store.getSnapshot();
      return {
        id: model.id,
        name: model.name,
        version: model.version,
        revision,
        roomCount: model.rooms.length,
        openingCount: model.openings.length,
        stairCount: model.stairs.length,
        floors: Array.from(new Set(model.rooms.map((room) => room.floorIndex))).sort(),
        isValid: report.isValid,
      };
    }
  ),
  defineTool('inspect.plot.get', 'inspect', 'Return the plot and setback specification.', {}, (_input, context) => currentModel(context).plot),
  defineTool(
    'inspect.rooms.list',
    'inspect',
    'List rooms, optionally filtered by floor.',
    { floorIndex: { type: 'integer', description: 'Optional floor index filter.' } },
    (input, context) => {
      const floor = asOptionalNumber(input, 'floorIndex');
      const rooms = currentModel(context).rooms;
      return floor === undefined ? rooms : rooms.filter((room) => room.floorIndex === floor);
    }
  ),
  defineTool(
    'inspect.rooms.get',
    'inspect',
    'Return a single room by identifier.',
    { roomId: stringParam('Room identifier.') },
    (input, context) => requireRoom(currentModel(context), asString(input, 'roomId')),
    ['roomId']
  ),
  defineTool(
    'inspect.openings.list',
    'inspect',
    'List openings, optionally filtered by host room.',
    { roomId: stringParam('Optional host room identifier.') },
    (input, context) => {
      const roomId = asOptionalString(input, 'roomId');
      const openings = currentModel(context).openings;
      return roomId ? openings.filter((opening) => opening.roomId === roomId) : openings;
    }
  ),
  defineTool('inspect.stairs.list', 'inspect', 'List staircase assemblies.', {}, (_input, context) => currentModel(context).stairs),
  defineTool('inspect.metrics.get', 'inspect', 'Return live site envelope metrics.', {}, (_input, context) => requireReport(context).metrics),
  defineTool(
    'inspect.findings.list',
    'inspect',
    'List diagnostic findings, optionally filtered by severity or category.',
    {
      severity: stringParam('Optional severity filter.', ['pass', 'warning', 'error']),
      category: stringParam('Optional diagnostic category filter.'),
    },
    (input, context) => {
      const severity = asOptionalString(input, 'severity');
      const category = asOptionalString(input, 'category');
      return requireReport(context).findings.filter(
        (finding) =>
          (!severity || finding.severity === severity) &&
          (!category || finding.category === category)
      );
    }
  ),
  defineTool('inspect.findings.byCategory', 'inspect', 'Group diagnostic findings by category.', {}, (_input, context) => {
    const grouped: Record<string, unknown[]> = {};
    for (const finding of requireReport(context).findings) {
      const list = grouped[finding.category] ?? [];
      list.push(finding);
      grouped[finding.category] = list;
    }
    return grouped;
  }),
  defineTool('inspect.floors.list', 'inspect', 'List floors with their room identifiers.', {}, (_input, context) => {
    const rooms = currentModel(context).rooms;
    return Array.from(new Set(rooms.map((room) => room.floorIndex)))
      .sort((a, b) => a - b)
      .map((floorIndex) => ({
        floorIndex,
        roomIds: rooms.filter((room) => room.floorIndex === floorIndex).map((room) => room.id),
      }));
  }),
  defineTool('inspect.canonical.snapshot', 'inspect', 'Return the complete canonical snapshot.', {}, (_input, context) => context.store.getSnapshot()),
];

const DESIGN_TOOLS: ArchitecturalTool[] = [
  defineTool(
    'design.generate',
    'design',
    'Generate a validated starting design from structured intake parameters.',
    { intake: objectParam('Partial GeneratorIntakeParams merged over defaults.') },
    (input, context) => {
      const intake = {
        ...DEFAULT_INTAKE_PARAMS,
        ...(input.intake ? asObject<Partial<GeneratorIntakeParams>>(input, 'intake') : {}),
      } as GeneratorIntakeParams;
      const result = generateStartingDesign(intake, currentModel(context));
      if (!result.ok) {
        throw new Error(result.rejectionReason ?? 'Starting design was rejected.');
      }
      const commit = context.store.commit(result.model);
      if (!commit.ok) {
        throw new Error(commit.rejectionReason ?? 'Generated model was rejected.');
      }
      return { steps: result.steps, model: commit.snapshot.model, metrics: commit.snapshot.report.metrics };
    }
  ),
  defineTool(
    'design.room.add',
    'design',
    'Add a room to the canonical model and validate the mutation atomically.',
    ROOM_INPUT_PROPERTIES,
    (input, context) => {
      const room: RoomPolygon = {
        id: asString(input, 'id'),
        name: asString(input, 'name'),
        kind: asString(input, 'kind') as RoomPolygon['kind'],
        floorIndex: asNumber(input, 'floorIndex'),
        x: asNumber(input, 'x'),
        y: asNumber(input, 'y'),
        width: asNumber(input, 'width'),
        height: asNumber(input, 'height'),
        isPrivateZone: Boolean(input.isPrivateZone),
      };
      const model = currentModel(context);
      if (model.rooms.some((candidate) => candidate.id === room.id)) {
        throw new Error(`Room "${room.id}" already exists.`);
      }
      return commitCandidate(context, { ...model, rooms: [...model.rooms, room] });
    },
    ['id', 'name', 'kind', 'floorIndex', 'x', 'y', 'width', 'height']
  ),
  defineTool(
    'design.room.update',
    'design',
    'Update non-geometric room metadata (name, kind, privacy).',
    {
      roomId: stringParam('Room identifier.'),
      name: stringParam('Optional new name.'),
      kind: stringParam('Optional new room kind.'),
      isPrivateZone: booleanParam('Optional new privacy flag.'),
    },
    (input, context) => {
      const roomId = asString(input, 'roomId');
      const patch = {
        ...(typeof input.name === 'string' ? { name: input.name } : {}),
        ...(typeof input.kind === 'string' ? { kind: input.kind as RoomPolygon['kind'] } : {}),
        ...(typeof input.isPrivateZone === 'boolean' ? { isPrivateZone: input.isPrivateZone } : {}),
      };
      return commitCandidate(context, replaceRoom(currentModel(context), roomId, (room) => ({ ...room, ...patch })));
    },
    ['roomId']
  ),
  defineTool(
    'design.room.move',
    'design',
    'Move a room by a delta in metres.',
    { roomId: stringParam('Room identifier.'), dx: numberParam('Delta X in metres.'), dy: numberParam('Delta Y in metres.') },
    (input, context) => {
      const roomId = asString(input, 'roomId');
      const dx = asNumber(input, 'dx');
      const dy = asNumber(input, 'dy');
      return commitCandidate(
        context,
        replaceRoom(currentModel(context), roomId, (room) => ({
          ...room,
          x: round2(room.x + dx),
          y: round2(room.y + dy),
        }))
      );
    },
    ['roomId', 'dx', 'dy']
  ),
  defineTool(
    'design.room.resize',
    'design',
    'Resize a room by deltas in metres.',
    { roomId: stringParam('Room identifier.'), dw: numberParam('Delta width in metres.'), dh: numberParam('Delta height in metres.') },
    (input, context) => {
      const roomId = asString(input, 'roomId');
      const dw = asNumber(input, 'dw');
      const dh = asNumber(input, 'dh');
      return commitCandidate(
        context,
        replaceRoom(currentModel(context), roomId, (room) => ({
          ...room,
          width: Math.max(0.5, round2(room.width + dw)),
          height: Math.max(0.5, round2(room.height + dh)),
        }))
      );
    },
    ['roomId', 'dw', 'dh']
  ),
  defineTool(
    'design.room.remove',
    'design',
    'Remove a room and its dependent openings and stairs.',
    { roomId: stringParam('Room identifier.') },
    (input, context) => {
      const roomId = asString(input, 'roomId');
      const model = currentModel(context);
      requireRoom(model, roomId);
      return commitCandidate(context, {
        ...model,
        rooms: model.rooms.filter((room) => room.id !== roomId),
        openings: model.openings.filter((opening) => opening.roomId !== roomId),
        stairs: model.stairs.filter((stair) => stair.roomId !== roomId),
      });
    },
    ['roomId']
  ),
  defineTool(
    'design.opening.add',
    'design',
    'Add a door or window opening to a room.',
    OPENING_INPUT_PROPERTIES,
    (input, context) => {
      const opening: OpeningSpec = {
        id: asString(input, 'id'),
        roomId: asString(input, 'roomId'),
        kind: asString(input, 'kind') as OpeningSpec['kind'],
        wall: asString(input, 'wall') as OpeningSpec['wall'],
        offsetM: asNumber(input, 'offsetM'),
        widthM: asNumber(input, 'widthM'),
        operable: Boolean(input.operable),
      };
      const model = currentModel(context);
      if (model.openings.some((candidate) => candidate.id === opening.id)) {
        throw new Error(`Opening "${opening.id}" already exists.`);
      }
      return commitCandidate(context, { ...model, openings: [...model.openings, opening] });
    },
    ['id', 'roomId', 'kind', 'wall', 'offsetM', 'widthM']
  ),
  defineTool(
    'design.opening.update',
    'design',
    'Update an opening offset, width, wall or operability.',
    {
      openingId: stringParam('Opening identifier.'),
      offsetM: numberParam('Optional new offset in metres.'),
      widthM: numberParam('Optional new width in metres.'),
      wall: stringParam('Optional new host wall.'),
      operable: booleanParam('Optional new operability.'),
    },
    (input, context) => {
      const openingId = asString(input, 'openingId');
      const model = currentModel(context);
      if (!model.openings.some((opening) => opening.id === openingId)) {
        throw new Error(`Unknown opening "${openingId}".`);
      }
      return commitCandidate(context, {
        ...model,
        openings: model.openings.map((opening) =>
          opening.id === openingId
            ? {
                ...opening,
                ...(typeof input.offsetM === 'number' ? { offsetM: input.offsetM } : {}),
                ...(typeof input.widthM === 'number' ? { widthM: input.widthM } : {}),
                ...(typeof input.wall === 'string' ? { wall: input.wall as OpeningSpec['wall'] } : {}),
                ...(typeof input.operable === 'boolean' ? { operable: input.operable } : {}),
              }
            : opening
        ),
      });
    },
    ['openingId']
  ),
  defineTool(
    'design.opening.remove',
    'design',
    'Remove an opening.',
    { openingId: stringParam('Opening identifier.') },
    (input, context) => {
      const openingId = asString(input, 'openingId');
      const model = currentModel(context);
      if (!model.openings.some((opening) => opening.id === openingId)) {
        throw new Error(`Unknown opening "${openingId}".`);
      }
      return commitCandidate(context, {
        ...model,
        openings: model.openings.filter((opening) => opening.id !== openingId),
      });
    },
    ['openingId']
  ),
  defineTool(
    'design.stair.add',
    'design',
    'Add a staircase assembly.',
    STAIR_INPUT_PROPERTIES,
    (input, context) => {
      const stair: StaircaseSpec = {
        id: asString(input, 'id'),
        roomId: asString(input, 'roomId'),
        floorFrom: asNumber(input, 'floorFrom'),
        floorTo: asNumber(input, 'floorTo'),
        riserHeightM: asNumber(input, 'riserHeightM'),
        treadDepthM: asNumber(input, 'treadDepthM'),
        stepCount: asNumber(input, 'stepCount'),
        widthM: asNumber(input, 'widthM'),
        hasBottomLanding: Boolean(input.hasBottomLanding),
        hasTopLanding: Boolean(input.hasTopLanding),
        headroomClearanceM: asNumber(input, 'headroomClearanceM'),
      };
      const model = currentModel(context);
      if (model.stairs.some((candidate) => candidate.id === stair.id)) {
        throw new Error(`Staircase "${stair.id}" already exists.`);
      }
      return commitCandidate(context, { ...model, stairs: [...model.stairs, stair] });
    },
    ['id', 'roomId', 'floorFrom', 'floorTo', 'riserHeightM', 'treadDepthM', 'stepCount', 'widthM', 'headroomClearanceM']
  ),
  defineTool(
    'design.stair.update',
    'design',
    'Update staircase geometry or landing/headroom flags.',
    {
      stairId: stringParam('Staircase identifier.'),
      riserHeightM: numberParam('Optional new riser height.'),
      treadDepthM: numberParam('Optional new tread depth.'),
      stepCount: { type: 'integer', description: 'Optional new step count.' },
      hasBottomLanding: booleanParam('Optional bottom landing flag.'),
      hasTopLanding: booleanParam('Optional top landing flag.'),
      headroomClearanceM: numberParam('Optional new headroom clearance.'),
    },
    (input, context) => {
      const stairId = asString(input, 'stairId');
      const model = currentModel(context);
      if (!model.stairs.some((stair) => stair.id === stairId)) {
        throw new Error(`Unknown staircase "${stairId}".`);
      }
      return commitCandidate(context, {
        ...model,
        stairs: model.stairs.map((stair) =>
          stair.id === stairId
            ? {
                ...stair,
                ...(typeof input.riserHeightM === 'number' ? { riserHeightM: input.riserHeightM } : {}),
                ...(typeof input.treadDepthM === 'number' ? { treadDepthM: input.treadDepthM } : {}),
                ...(typeof input.stepCount === 'number' ? { stepCount: input.stepCount } : {}),
                ...(typeof input.hasBottomLanding === 'boolean' ? { hasBottomLanding: input.hasBottomLanding } : {}),
                ...(typeof input.hasTopLanding === 'boolean' ? { hasTopLanding: input.hasTopLanding } : {}),
                ...(typeof input.headroomClearanceM === 'number' ? { headroomClearanceM: input.headroomClearanceM } : {}),
              }
            : stair
        ),
      });
    },
    ['stairId']
  ),
  defineTool(
    'design.plot.setbacks.update',
    'design',
    'Update plot setback distances.',
    {
      frontSetbackM: numberParam('Optional front setback.'),
      sideSetbackM: numberParam('Optional side setback.'),
      rearSetbackM: numberParam('Optional rear setback.'),
      frontOrientation: stringParam('Optional front orientation.', ['north', 'east', 'south', 'west']),
    },
    (input, context) => {
      const model = currentModel(context);
      return commitCandidate(context, {
        ...model,
        plot: {
          ...model.plot,
          ...(typeof input.frontSetbackM === 'number' ? { frontSetbackM: input.frontSetbackM } : {}),
          ...(typeof input.sideSetbackM === 'number' ? { sideSetbackM: input.sideSetbackM } : {}),
          ...(typeof input.rearSetbackM === 'number' ? { rearSetbackM: input.rearSetbackM } : {}),
          ...(typeof input.frontOrientation === 'string'
            ? { frontOrientation: input.frontOrientation as CanonicalProjectModel['plot']['frontOrientation'] }
            : {}),
        },
      });
    }
  ),
];

const MEASURE_TOOLS: ArchitecturalTool[] = [
  defineTool('measure.siteMetrics', 'measure', 'Compute plot area, coverage, total floor area and FAR.', {}, (_input, context) => {
    const model = currentModel(context);
    return computeSiteMetrics(model.plot, model.rooms);
  }),
  defineTool(
    'measure.roomArea',
    'measure',
    'Compute a single room area.',
    { roomId: stringParam('Room identifier.') },
    (input, context) => {
      const room = requireRoom(currentModel(context), asString(input, 'roomId'));
      return { roomId: room.id, areaSqM: round2(room.width * room.height) };
    },
    ['roomId']
  ),
  defineTool(
    'measure.floorArea',
    'measure',
    'Compute total floor area for one floor or all floors.',
    { floorIndex: { type: 'integer', description: 'Optional floor index.' } },
    (input, context) => {
      const floor = asOptionalNumber(input, 'floorIndex');
      const rooms = currentModel(context).rooms;
      const filtered = floor === undefined ? rooms : rooms.filter((room) => room.floorIndex === floor);
      return { floorIndex: floor ?? 'all', areaSqM: round2(filtered.reduce((sum, room) => sum + room.width * room.height, 0)) };
    }
  ),
  defineTool('measure.plotCoverage', 'measure', 'Compute plot coverage percentage.', {}, (_input, context) => {
    const model = currentModel(context);
    return { plotCoveragePct: computeSiteMetrics(model.plot, model.rooms).plotCoveragePct };
  }),
  defineTool('measure.floorAreaRatio', 'measure', 'Compute the floor area ratio.', {}, (_input, context) => {
    const model = currentModel(context);
    return { floorAreaRatio: computeSiteMetrics(model.plot, model.rooms).floorAreaRatio };
  }),
  defineTool('measure.corridorClearance', 'measure', 'Measure corridor clear widths against the 1.05 m target.', {}, (_input, context) => {
    const corridors = currentModel(context).rooms.filter((room) => room.kind === 'corridor');
    return corridors.map((room) => ({
      roomId: room.id,
      name: room.name,
      clearWidthM: round2(Math.min(room.width, room.height)),
      meetsTarget: Math.min(room.width, room.height) >= 1.05,
    }));
  }),
  defineTool('measure.doorClearance', 'measure', 'Measure exterior door widths against the 0.90 m target.', {}, (_input, context) => {
    return currentModel(context)
      .openings.filter((opening) => opening.kind === 'exterior-door')
      .map((opening) => ({
        openingId: opening.id,
        widthM: opening.widthM,
        meetsTarget: opening.widthM >= 0.9,
      }));
  }),
  defineTool('measure.stairPitch', 'measure', 'Compute staircase pitch in degrees.', {}, (_input, context) => {
    return currentModel(context).stairs.map((stair) => ({
      stairId: stair.id,
      pitchDeg: round2((Math.atan2(stair.riserHeightM, stair.treadDepthM) * 180) / Math.PI),
      meetsTarget: (Math.atan2(stair.riserHeightM, stair.treadDepthM) * 180) / Math.PI <= 42,
    }));
  }),
  defineTool('measure.stairHeadroom', 'measure', 'Measure staircase headroom clearances.', {}, (_input, context) => {
    return currentModel(context).stairs.map((stair) => ({
      stairId: stair.id,
      headroomClearanceM: stair.headroomClearanceM,
      meetsTarget: stair.headroomClearanceM >= 2.0,
    }));
  }),
  defineTool('measure.glazingRatio', 'measure', 'Estimate glazing-to-floor ratios for habitable rooms.', {}, (_input, context) => {
    const model = currentModel(context);
    return model.rooms
      .filter((room) => room.kind === 'living' || room.kind === 'kitchen' || room.kind === 'bedroom' || room.kind === 'study')
      .map((room) => {
        const glazing = model.openings
          .filter((opening) => opening.roomId === room.id && (opening.kind === 'window' || opening.kind === 'egress-window'))
          .reduce((sum, opening) => sum + opening.widthM * 1.4, 0);
        const floorArea = room.width * room.height;
        const ratio = floorArea > 0 ? glazing / floorArea : 0;
        return {
          roomId: room.id,
          name: room.name,
          glazingToFloorRatio: round2(ratio),
          meetsTarget: ratio >= 0.1,
        };
      });
  }),
];

const VALIDATE_TOOLS: ArchitecturalTool[] = [
  defineTool('validate.model', 'validate', 'Run the full validation pipeline on the canonical model.', {}, (_input, context) => requireReport(context)),
  defineTool('validate.geometry', 'validate', 'Check overlaps, setbacks and topology.', {}, (_input, context) => {
    const model = currentModel(context);
    const overlaps = detectRoomOverlaps(model.rooms);
    const setbackViolations = validatePlotSetbacks(model.rooms, model.plot);
    const topology = validateTopologyAndOpenings(model.rooms, model.openings);
    return {
      overlaps,
      setbackViolations,
      disconnectedRooms: topology.disconnectedRooms,
      missingExteriorAccess: topology.missingExteriorAccess,
      invalidOpenings: topology.invalidOpenings,
      ok: overlaps.length === 0 && setbackViolations.length === 0 && topology.disconnectedRooms.length === 0 && !topology.missingExteriorAccess && topology.invalidOpenings.length === 0,
    };
  }),
  defineTool('validate.overlaps', 'validate', 'Detect intersecting room polygons.', {}, (_input, context) => detectRoomOverlaps(currentModel(context).rooms)),
  defineTool('validate.setbacks', 'validate', 'Detect rooms outside the buildable setback envelope.', {}, (_input, context) => {
    const model = currentModel(context);
    return validatePlotSetbacks(model.rooms, model.plot);
  }),
  defineTool('validate.topology', 'validate', 'Check room connectivity and exterior access.', {}, (_input, context) => {
    const model = currentModel(context);
    return validateTopologyAndOpenings(model.rooms, model.openings);
  }),
  defineTool('validate.openings', 'validate', 'List openings that exceed their host wall or reference missing rooms.', {}, (_input, context) => {
    const model = currentModel(context);
    return validateTopologyAndOpenings(model.rooms, model.openings).invalidOpenings;
  }),
  defineTool('validate.egress', 'validate', 'Check bedroom egress escape openings.', {}, (_input, context) => {
    const model = currentModel(context);
    return model.rooms
      .filter((room) => room.kind === 'bedroom')
      .map((room) => ({
        roomId: room.id,
        name: room.name,
        hasEgress: model.openings.some(
          (opening) => opening.roomId === room.id && opening.kind === 'egress-window' && opening.widthM >= 0.85
        ),
      }));
  }),
  defineTool('validate.stairs', 'validate', 'Run staircase ergonomics, landing and headroom checks.', {}, (_input, context) => validateStaircases(currentModel(context).stairs)),
  defineTool('validate.daylighting', 'validate', 'Run deeper daylighting diagnostics.', {}, (_input, context) => findCategoryFindings(context, 'daylighting')),
  defineTool('validate.crossVentilation', 'validate', 'Run cross-ventilation diagnostics.', {}, (_input, context) => findCategoryFindings(context, 'cross-ventilation')),
  defineTool('validate.privacyZoning', 'validate', 'Run privacy zoning diagnostics.', {}, (_input, context) => findCategoryFindings(context, 'privacy-zoning')),
  defineTool('validate.accessibility', 'validate', 'Run accessibility clearance diagnostics.', {}, (_input, context) => findCategoryFindings(context, 'accessibility')),
  defineTool('validate.climateOrientation', 'validate', 'Run climate-responsive orientation guidance.', {}, (_input, context) => findCategoryFindings(context, 'climate-orientation')),
];

const EXPORT_TOOLS: ArchitecturalTool[] = [
  defineTool('export.svg', 'export', 'Export the floor plan as advisory-stamped SVG.', {}, (_input, context) => exportWith(context, (model) => exportSvg(model))),
  defineTool('export.json', 'export', 'Export the canonical model and diagnostics as JSON.', {}, (_input, context) => exportWith(context, (model, report) => exportJson(model, report))),
  defineTool('export.cadBim', 'export', 'Export DXF and BIM handoff metadata.', {}, (_input, context) => exportWith(context, (model, report) => exportCadBim(model, report))),
  defineTool('export.validationReport', 'export', 'Export the validation report as JSON.', {}, (_input, context) => exportWith(context, (model, report) => exportValidationReport(model, report))),
  defineTool('export.architectHandoff', 'export', 'Export the full architect handoff bundle (JSON + SVG + DXF/BIM).', {}, (_input, context) => exportWith(context, (model, report) => exportArchitectHandoff(model, report))),
  defineTool('export.summaryMarkdown', 'export', 'Export a human-readable summary with advisory boundaries.', {}, (_input, context) => exportWith(context, (model, report) => exportSummaryMarkdown(model, report))),
  defineTool('export.roomSchedule', 'export', 'Export the room schedule CSV.', {}, (_input, context) => exportWith(context, (model) => exportRoomSchedule(model))),
  defineTool('export.openingSchedule', 'export', 'Export the opening schedule CSV.', {}, (_input, context) => exportWith(context, (model) => exportOpeningSchedule(model))),
  defineTool('export.stairSchedule', 'export', 'Export the staircase schedule CSV.', {}, (_input, context) => exportWith(context, (model) => exportStairSchedule(model))),
  defineTool('export.manifest', 'export', 'Export a manifest of all available handoff artifacts.', {}, (_input, context) => exportWith(context, (model) => exportManifest(model))),
];

const ALL_TOOLS: ArchitecturalTool[] = [
  ...INSPECT_TOOLS,
  ...DESIGN_TOOLS,
  ...MEASURE_TOOLS,
  ...VALIDATE_TOOLS,
  ...EXPORT_TOOLS,
];

export const TOOL_CATEGORY_ORDER: ToolCategory[] = [
  'inspect',
  'design',
  'measure',
  'validate',
  'export',
];

export function createArchitecturalToolRouter(
  store: CanonicalProjectStore = canonicalProjectStore
): ArchitecturalToolRouter {
  const toolMap = new Map(ALL_TOOLS.map((tool) => [tool.name, tool]));
  const context: ToolContext = { store };

  const listTools = (): ToolDescriptor[] =>
    ALL_TOOLS.map(({ name, category, description, inputSchema }) => ({
      name,
      category,
      description,
      inputSchema,
    }));

  const catalogByCategory = (): Record<ToolCategory, ToolDescriptor[]> => {
    const catalog = {
      inspect: [],
      design: [],
      measure: [],
      validate: [],
      export: [],
    } as Record<ToolCategory, ToolDescriptor[]>;
    for (const descriptor of listTools()) {
      catalog[descriptor.category].push(descriptor);
    }
    return catalog;
  };

  return {
    listTools,
    getTool: (name: string) => {
      const tool = toolMap.get(name);
      if (!tool) return undefined;
      const { handler: _handler, ...descriptor } = tool;
      return descriptor;
    },
    invoke: (name: string, input: ToolInput = {}): ToolInvocationResult => {
      const tool = toolMap.get(name);
      if (!tool) {
        return { ok: false, tool: name, category: 'inspect', error: `Unknown tool "${name}".` };
      }
      try {
        return { ok: true, tool: name, category: tool.category, output: tool.handler(input, context) };
      } catch (error) {
        return {
          ok: false,
          tool: name,
          category: tool.category,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
    catalogByCategory,
    count: () => ALL_TOOLS.length,
  };
}

export const architecturalToolRouter = createArchitecturalToolRouter();

export const TOOL_COUNT = ALL_TOOLS.length;
