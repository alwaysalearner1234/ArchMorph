import { AdvisoryMetadata } from './types';

export const ADVISORY_METADATA: AdvisoryMetadata = {
  notice:
    'Early-stage concept exploration only. Automated ArchMorph checks do not constitute professional certification or a construction-ready deliverable. Hand off this concept to a licensed architect, engineer, and local building authority before construction.',
  scope: 'early-stage-concept-exploration',
  nonCertifiedAreas: [
    'Official BIM authoring and coordinated permit sets',
    'Structural engineering calculations and load-path verification',
    'Energy certification (LEED, ENERGY STAR, Passive House)',
    'Official building permit review or local code sign-off',
  ],
  sources: [
    {
      title: 'U.S. HUD — Residential Structural Design Guide, 2nd Ed.',
      url: 'https://www.huduser.gov/publications/pdf/residential.pdf',
    },
    {
      title: 'BluEntCAD — BIM for Residential Construction',
      url: 'https://www.bluentcad.com/blog/bim-for-residential-construction',
    },
    {
      title: 'ArchMorph | Devpost',
      url: 'https://devpost.com/software/archmorph',
    },
  ],
};

export function cloneAdvisory(): AdvisoryMetadata {
  return {
    ...ADVISORY_METADATA,
    nonCertifiedAreas: [...ADVISORY_METADATA.nonCertifiedAreas],
    sources: ADVISORY_METADATA.sources.map((source) => ({ ...source })),
  };
}
