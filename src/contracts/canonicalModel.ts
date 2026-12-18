export type ClimateZone = 'temperate' | 'hot-dry' | 'warm-humid' | 'cold';

export type LifestyleMode = 'compact-family' | 'work-from-home' | 'multi-generational' | 'entertaining';

export type PrivacyPreference = 'open-social' | 'balanced-zoning' | 'high-privacy';

export type BudgetTier = 'economy' | 'standard' | 'custom';

export type RoomKind =
  | 'living'
  | 'kitchen'
  | 'bedroom'
  | 'bathroom'
  | 'study'
  | 'corridor'
  | 'stairwell'
  | 'entry';

export type CompassDirection = 'north' | 'east' | 'south' | 'west';

export interface PlotSpec {
  widthM: number;
  depthM: number;
  frontSetbackM: number;
  sideSetbackM: number;
  rearSetbackM: number;
  frontOrientation: CompassDirection;
}

export interface RoomPolygon {
  id: string;
  name: string;
  kind: RoomKind;
  floorIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  isPrivateZone: boolean;
}

export interface OpeningSpec {
  id: string;
  roomId: string;
  kind: 'door' | 'window' | 'egress-window' | 'exterior-door';
  wall: CompassDirection;
  offsetM: number;
  widthM: number;
  operable: boolean;
}

export interface StaircaseSpec {
  id: string;
  roomId: string;
  floorFrom: number;
  floorTo: number;
  riserHeightM: number;
  treadDepthM: number;
  stepCount: number;
  widthM: number;
  hasBottomLanding: boolean;
  hasTopLanding: boolean;
  headroomClearanceM: number;
}

export interface CanonicalProjectModel {
  id: string;
  name: string;
  version: number;
  plot: PlotSpec;
  rooms: RoomPolygon[];
  openings: OpeningSpec[];
  stairs: StaircaseSpec[];
}

export interface SiteEnvelopeMetrics {
  plotAreaSqM: number;
  grossCoveredAreaSqM: number;
  totalFloorAreaSqM: number;
  plotCoveragePct: number;
  floorAreaRatio: number;
}

export type DiagnosticCategory =
  | 'geometry'
  | 'staircase'
  | 'setback'
  | 'egress'
  | 'daylighting'
  | 'cross-ventilation'
  | 'privacy-zoning'
  | 'accessibility'
  | 'climate-orientation';

export type DiagnosticSeverity = 'pass' | 'warning' | 'error';

export interface DiagnosticFinding {
  id: string;
  category: DiagnosticCategory;
  severity: DiagnosticSeverity;
  roomId?: string;
  title: string;
  detail: string;
  remediation?: string;
}

export interface ValidationReport {
  isValid: boolean;
  snappedWallCount: number;
  metrics: SiteEnvelopeMetrics;
  findings: DiagnosticFinding[];
  errorCount: number;
  warningCount: number;
  passCount: number;
}

export interface GeneratorIntakeParams {
  familySize: number;
  plotWidthM: number;
  plotDepthM: number;
  lifestyle: LifestyleMode;
  privacyNeeds: PrivacyPreference;
  climate: ClimateZone;
  budget: BudgetTier;
  floors: 1 | 2;
}

export interface GeneratorStepEvent {
  step: number;
  tool: 'Inspect' | 'Design' | 'Measure/Validate';
  label: string;
  detail: string;
  accepted: boolean;
}

export interface GeneratorResult {
  ok: boolean;
  model: CanonicalProjectModel;
  validation: ValidationReport;
  steps: GeneratorStepEvent[];
  rejectionReason?: string;
}
