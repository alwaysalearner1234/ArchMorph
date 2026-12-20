import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { ADVISORY_METADATA } from '../../export';

export const AdvisoryBoundaryNotice: React.FC = () => {
  return (
    <aside
      aria-label="Advisory certification boundary notice"
      className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3.5 space-y-2"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-900">
            Advisory · early-stage concept only
          </h3>
          <p className="text-xs leading-relaxed text-amber-900">{ADVISORY_METADATA.notice}</p>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-semibold text-amber-900 mb-1">
          This studio does not provide:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 text-[11px] text-amber-900">
          {ADVISORY_METADATA.nonCertifiedAreas.map((area) => (
            <li key={area} className="flex items-start gap-1.5">
              <span aria-hidden="true" className="text-amber-700">
                ·
              </span>
              <span>{area}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 border-t border-amber-200">
        {ADVISORY_METADATA.sources.map((source) => (
          <a
            key={source.url}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] text-amber-800 hover:text-amber-950 hover:underline"
          >
            {source.title}
            <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
          </a>
        ))}
      </div>
    </aside>
  );
};
