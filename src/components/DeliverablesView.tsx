import React from 'react';
import { Download, Copy, Check, ArrowUpRight, RotateCcw } from 'lucide-react';
import { FILE_INVENTORY, SOURCE_REFERENCES, TRACKS } from '../data/submissionPlan';
import { compileFinalSubmissionBrief, downloadMarkdownFile } from '../utils/github';
import { TrackLocalState } from './OverviewView';

interface DeliverablesViewProps {
  trackStates: Record<'track-1' | 'track-2', TrackLocalState>;
  onUpdateDeliverable: (trackId: 'track-1' | 'track-2', content: string) => void;
  onResetDeliverable: (trackId: 'track-1' | 'track-2') => void;
}

type DeliverableTab = 'track-1' | 'track-2' | 'final-brief';

export const DeliverablesView: React.FC<DeliverablesViewProps> = ({
  trackStates,
  onUpdateDeliverable,
  onResetDeliverable,
}) => {
  const [activeTab, setActiveTab] = React.useState<DeliverableTab>('track-1');
  const [sourceFilter, setSourceFilter] = React.useState<'All' | 'Track 1' | 'Track 2' | 'Both'>('All');
  const [copied, setCopied] = React.useState(false);

  const compiledBrief = React.useMemo(
    () =>
      compileFinalSubmissionBrief(
        trackStates['track-1'].deliverableDraft,
        trackStates['track-2'].deliverableDraft
      ),
    [trackStates]
  );

  const activeContent =
    activeTab === 'track-1'
      ? trackStates['track-1'].deliverableDraft
      : activeTab === 'track-2'
      ? trackStates['track-2'].deliverableDraft
      : compiledBrief;

  const activeFilename =
    activeTab === 'track-1'
      ? TRACKS[0].targetFile
      : activeTab === 'track-2'
      ? TRACKS[1].targetFile
      : 'final-submission-brief.md';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const filteredSources =
    sourceFilter === 'All'
      ? SOURCE_REFERENCES
      : SOURCE_REFERENCES.filter((src) => src.track === sourceFilter);

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            Target Submission Files · Unified Markdown Compiler
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            Deliverables &amp; Source Citations
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => downloadMarkdownFile(activeFilename, activeContent)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-md">
            <button
              type="button"
              onClick={() => setActiveTab('track-1')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'track-1'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Track 1 · chillsodealwayd
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track-2')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'track-2'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Track 2 · Bloom
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('final-brief')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'final-brief'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Final Submission Brief
            </button>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-mono text-slate-500">{activeFilename}</span>
            {activeTab !== 'final-brief' && (
              <button
                type="button"
                onClick={() => onResetDeliverable(activeTab)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Draft</span>
              </button>
            )}
          </div>
        </div>

        <div className="p-5">
          {activeTab === 'final-brief' ? (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">
                Automatically compiled from your Track 1 and Track 2 deliverable drafts plus unified citations.
              </p>
              <pre className="w-full p-4 bg-slate-50/70 border border-slate-200 rounded-md font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap overflow-x-auto max-h-[520px]">
                {compiledBrief}
              </pre>
            </div>
          ) : (
            <textarea
              aria-label={`Markdown editor for ${activeFilename}`}
              rows={20}
              value={activeContent}
              onChange={(e) => onUpdateDeliverable(activeTab, e.target.value)}
              className="w-full px-3.5 py-3 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
            />
          )}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Submission File Inventory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Reference planning documents and target deliverable outputs defined for the 3-day sprint.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-6">Filename</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Owner</th>
                <th className="py-2.5 px-6">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {FILE_INVENTORY.map((file) => (
                <tr key={file.filename} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-6 font-mono text-xs text-slate-900 whitespace-nowrap">
                    {file.filename}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {file.kind}
                  </td>
                  <td className="py-3 px-4 text-xs font-mono text-slate-700 whitespace-nowrap">
                    {file.owner}
                  </td>
                  <td className="py-3 px-6 text-xs text-slate-600">{file.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Primary Sources &amp; Citations</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified web references, PDF standards, and workspace screenshots cited across both tracks.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(['All', 'Track 1', 'Track 2', 'Both'] as const).map((filterOption) => (
              <button
                key={filterOption}
                type="button"
                onClick={() => setSourceFilter(filterOption)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  sourceFilter === filterOption
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {filterOption}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-6">Source</th>
                <th className="py-2.5 px-4">Track</th>
                <th className="py-2.5 px-6">Evidence Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filteredSources.map((src) => (
                <tr key={src.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3 px-6 font-medium text-slate-900 whitespace-nowrap">
                    {src.url ? (
                      <a
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                      >
                        <span>{src.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span>{src.title}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {src.track}
                  </td>
                  <td className="py-3 px-6 text-xs text-slate-600">{src.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
