import React from 'react';
import { ExternalLink, Copy, Check, RotateCcw, ArrowUpRight } from 'lucide-react';
import {
  ENGINEERING_ISSUES,
  EngineeringIssueSpec,
  REPO_NAME,
  REPO_OWNER,
  WorkArea,
} from '../data/submissionPlan';
import {
  buildGitHubNewIssueUrl,
  GitHubIssueSummary,
  matchEngineeringIssue,
} from '../utils/github';

export interface EngineeringIssueState {
  title: string;
  assignee: string;
  labelsInput: string;
  body: string;
  markedRaisedUrl: string;
}

interface WorkDivisionViewProps {
  issueStates: Record<string, EngineeringIssueState>;
  liveIssues: GitHubIssueSummary[];
  onUpdateIssue: (issueId: string, patch: Partial<EngineeringIssueState>) => void;
  onResetIssue: (issueId: string) => void;
}

export const WorkDivisionView: React.FC<WorkDivisionViewProps> = ({
  issueStates,
  liveIssues,
  onUpdateIssue,
  onResetIssue,
}) => {
  const [areaFilter, setAreaFilter] = React.useState<'All' | WorkArea>('All');
  const [selectedId, setSelectedId] = React.useState<string>(ENGINEERING_ISSUES[0].id);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);

  const visibleIssues =
    areaFilter === 'All'
      ? ENGINEERING_ISSUES
      : ENGINEERING_ISSUES.filter((item) => item.area === areaFilter);

  const activeSpec: EngineeringIssueSpec =
    visibleIssues.find((item) => item.id === selectedId) ?? visibleIssues[0];
  const activeState = issueStates[activeSpec.id];

  const labels = activeState.labelsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const { url: githubNewIssueUrl } = buildGitHubNewIssueUrl({
    title: activeState.title,
    body: activeState.body,
    assignee: activeState.assignee,
    labels,
  });

  const handleCopy = async (spec: EngineeringIssueSpec) => {
    const st = issueStates[spec.id];
    try {
      await navigator.clipboard.writeText(`# ${st.title}\n\n${st.body}`);
      setCopiedId(spec.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      <section className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Engineering &amp; Research Split · {REPO_OWNER}/{REPO_NAME}
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            Balanced Frontend &amp; Backend Issues (Zero-Collision Split)
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Both <span className="font-mono text-slate-800">chillsodealwayd</span> and{' '}
            <span className="font-mono text-slate-800">Bloom</span> get 1 Frontend issue and 1
            Backend issue with explicit module boundaries so you can work in parallel without merge
            collisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-md shrink-0">
          {(['All', 'Frontend', 'Backend', 'Docs & QA'] as const).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setAreaFilter(tab);
                  if (tab !== 'All') {
                    const first = ENGINEERING_ISSUES.find((i) => i.area === tab);
                    if (first) setSelectedId(first.id);
                  }
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  areaFilter === tab
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            )
          )}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Work Division Matrix ({visibleIssues.length} Issues)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any row to edit its title, assignee, or markdown body, or launch directly to GitHub.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-6 whitespace-nowrap">Layer</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Owner</th>
                <th className="py-2.5 px-4">Issue Scope</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                <th className="py-2.5 px-6 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {visibleIssues.map((spec) => {
                const st = issueStates[spec.id];
                const { openMatch: liveMatch } = matchEngineeringIssue(
                  liveIssues,
                  spec.id,
                  spec.area,
                  spec.defaultAssignee
                );
                const isSelected = spec.id === activeSpec.id;
                const issueUrl = buildGitHubNewIssueUrl({
                  title: st.title,
                  body: st.body,
                  assignee: st.assignee,
                  labels: st.labelsInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                }).url;

                return (
                  <tr
                    key={spec.id}
                    onClick={() => setSelectedId(spec.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3.5 px-6 font-medium text-slate-900 whitespace-nowrap">
                      {spec.area}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {st.assignee}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900 leading-snug">{st.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{spec.summary}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium whitespace-nowrap">
                      {liveMatch ? (
                        <a
                          href={liveMatch.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline tabular-nums"
                        >
                          <span>#{liveMatch.number}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : st.markedRaisedUrl.trim() ? (
                        <a
                          href={st.markedRaisedUrl.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                        >
                          <span>Raised</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-amber-700">Ready to Raise</span>
                      )}
                    </td>
                    <td
                      className="py-3.5 px-6 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={issueUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Raise Issue</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Selected Issue Editor · {activeSpec.area}
            </div>
            <h2 className="text-base font-semibold text-slate-900 mt-0.5">{activeState.title}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onResetIssue(activeSpec.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy(activeSpec)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copiedId === activeSpec.id ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <a
              href={githubNewIssueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Raise Issue on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label
                htmlFor="eng-assignee"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Assignee (Swap between chillsodealwayd / Bloom)
              </label>
              <input
                id="eng-assignee"
                type="text"
                value={activeState.assignee}
                onChange={(e) => onUpdateIssue(activeSpec.id, { assignee: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
              />
            </div>

            <div className="md:col-span-1">
              <label htmlFor="eng-labels" className="block text-xs font-medium text-slate-700 mb-1.5">
                GitHub Labels
              </label>
              <input
                id="eng-labels"
                type="text"
                value={activeState.labelsInput}
                onChange={(e) => onUpdateIssue(activeSpec.id, { labelsInput: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
              />
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="eng-raised-url"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Raised Issue URL (Optional Tracking)
              </label>
              <input
                id="eng-raised-url"
                type="url"
                placeholder="https://github.com/alwaysalearner1234/ArchMorph/issues/..."
                value={activeState.markedRaisedUrl}
                onChange={(e) => onUpdateIssue(activeSpec.id, { markedRaisedUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
              />
            </div>
          </div>

          <div>
            <label htmlFor="eng-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Issue Title
            </label>
            <input
              id="eng-title"
              type="text"
              value={activeState.title}
              onChange={(e) => onUpdateIssue(activeSpec.id, { title: e.target.value })}
              className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
            />
          </div>

          <div>
            <label htmlFor="eng-body" className="block text-xs font-medium text-slate-700 mb-1.5">
              Issue Body (Markdown)
            </label>
            <textarea
              id="eng-body"
              rows={18}
              value={activeState.body}
              onChange={(e) => onUpdateIssue(activeSpec.id, { body: e.target.value })}
              className="w-full px-3.5 py-3 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
