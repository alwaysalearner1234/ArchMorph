import React from 'react';
import { ExternalLink, Copy, Check, RotateCcw, ArrowUpRight, FileText } from 'lucide-react';
import { TrackSpec } from '../data/submissionPlan';
import { buildGitHubNewIssueUrl, GitHubIssueSummary } from '../utils/github';
import { TrackLocalState } from './OverviewView';

interface TrackIssueViewProps {
  track: TrackSpec;
  state: TrackLocalState;
  matchedIssue?: GitHubIssueSummary;
  onUpdate: (patch: Partial<TrackLocalState>) => void;
  onToggleCriterion: (criterionId: string) => void;
  onResetTrack: () => void;
  onOpenDeliverables: () => void;
}

export const TrackIssueView: React.FC<TrackIssueViewProps> = ({
  track,
  state,
  matchedIssue,
  onUpdate,
  onToggleCriterion,
  onResetTrack,
  onOpenDeliverables,
}) => {
  const [mode, setMode] = React.useState<'edit' | 'preview'>('edit');
  const [copied, setCopied] = React.useState(false);

  const labels = state.labelsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const { url: githubNewIssueUrl, exceedsSafeLength } = buildGitHubNewIssueUrl({
    title: state.title,
    body: state.body,
    assignee: state.assignee,
    labels,
  });

  const handleCopyBody = async () => {
    const fullMarkdown = `# ${state.title}\n\n${state.body}`;
    try {
      await navigator.clipboard.writeText(fullMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const checkedCount = track.acceptanceCriteria.filter((c) => state.checkedCriteria[c.id]).length;

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-500">
            Track {track.trackNumber} · Owner: {track.owner} · Target: {track.targetFile}
          </div>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            {track.roleLabel}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyBody}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Copy Markdown</span>
              </>
            )}
          </button>

          <a
            href={githubNewIssueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>Raise Issue on GitHub</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      {exceedsSafeLength && (
        <div className="bg-amber-50 border border-amber-200 rounded-md px-4 py-3 text-xs text-amber-900">
          Your edited issue body is longer than typical URL query limits. Click{' '}
          <span className="font-semibold">Copy Markdown</span> first, then click{' '}
          <span className="font-semibold">Raise Issue on GitHub</span> to paste if GitHub truncates the query string.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
            <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md">
              <button
                type="button"
                onClick={() => setMode('edit')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'edit'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Edit Issue Draft
              </button>
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'preview'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Raw Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onResetTrack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset to Plan Prompt</span>
            </button>
          </div>

          {mode === 'edit' ? (
            <div className="p-5 space-y-4">
              <div>
                <label
                  htmlFor={`${track.id}-title`}
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Issue Title
                </label>
                <input
                  id={`${track.id}-title`}
                  type="text"
                  value={state.title}
                  onChange={(e) => onUpdate({ title: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`${track.id}-assignee`}
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    GitHub Assignee
                  </label>
                  <input
                    id={`${track.id}-assignee`}
                    type="text"
                    value={state.assignee}
                    onChange={(e) => onUpdate({ assignee: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${track.id}-labels`}
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Labels (comma-separated)
                  </label>
                  <input
                    id={`${track.id}-labels`}
                    type="text"
                    value={state.labelsInput}
                    onChange={(e) => onUpdate({ labelsInput: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor={`${track.id}-body`}
                    className="block text-xs font-medium text-slate-700"
                  >
                    Issue Body (Markdown)
                  </label>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {state.body.length} chars
                  </span>
                </div>
                <textarea
                  id={`${track.id}-body`}
                  rows={22}
                  value={state.body}
                  onChange={(e) => onUpdate({ body: e.target.value })}
                  className="w-full px-3.5 py-3 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              <div className="pb-4 border-b border-slate-200">
                <p className="text-xs text-slate-500 font-mono">
                  Assignee: {state.assignee || 'None'} · Labels: {labels.join(', ') || 'None'}
                </p>
                <h2 className="text-lg font-semibold text-slate-900 mt-1">{state.title}</h2>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700">
                {state.body}
              </pre>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">GitHub Tracking</h2>
              <span
                className={`text-xs font-medium ${
                  matchedIssue || state.markedRaisedUrl.trim()
                    ? 'text-emerald-700'
                    : 'text-amber-700'
                }`}
              >
                {matchedIssue
                  ? `Live Issue #${matchedIssue.number}`
                  : state.markedRaisedUrl.trim()
                  ? 'Recorded Locally'
                  : 'Pending Creation'}
              </span>
            </div>

            {matchedIssue ? (
              <div className="text-xs text-slate-600 space-y-2">
                <p>Detected live in alwaysalearner1234/ArchMorph:</p>
                <a
                  href={matchedIssue.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                >
                  <span>#{matchedIssue.number} · {matchedIssue.title}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <div className="space-y-2">
                <label
                  htmlFor={`${track.id}-raised-url`}
                  className="block text-xs text-slate-600"
                >
                  Paste raised issue URL once submitted on GitHub:
                </label>
                <input
                  id={`${track.id}-raised-url`}
                  type="url"
                  placeholder="https://github.com/alwaysalearner1234/ArchMorph/issues/1"
                  value={state.markedRaisedUrl}
                  onChange={(e) => onUpdate({ markedRaisedUrl: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Scope &amp; Deliverables</h2>
            <ol className="space-y-2.5 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
              {track.deliverables.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Acceptance Criteria</h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {checkedCount}/{track.acceptanceCriteria.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {track.acceptanceCriteria.map((criterion) => {
                const checked = Boolean(state.checkedCriteria[criterion.id]);
                return (
                  <label
                    key={criterion.id}
                    className="flex items-start gap-2.5 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCriterion(criterion.id)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span className={checked ? 'text-slate-400 line-through' : 'text-slate-700'}>
                      {criterion.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Deliverable Markdown</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Draft and export <span className="font-mono text-slate-800">{track.targetFile}</span>{' '}
              for the final submission package.
            </p>
            <button
              type="button"
              onClick={onOpenDeliverables}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Open Deliverable Editor</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
