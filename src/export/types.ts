export type ExportFormat = 'svg' | 'json' | 'cad-bim';

export interface AdvisorySource {
  title: string;
  url: string;
}

export interface AdvisoryMetadata {
  notice: string;
  scope: 'early-stage-concept-exploration';
  nonCertifiedAreas: string[];
  sources: AdvisorySource[];
}

export interface ExportArtifact {
  filename: string;
  mimeType: string;
  content: string;
}

export interface ExportBundle {
  format: ExportFormat;
  generatedAt: string;
  artifacts: ExportArtifact[];
  warnings: string[];
  advisory: AdvisoryMetadata;
}

export interface ExportOptions {
  generatedAt?: string;
}
