import React from 'react';
import { ExternalLink, Copy, Check, RotateCcw, ArrowUpRight } from 'lucide-react';
import {
  ARBITER_FE_BE_SPLIT,
  ARBITER_HACKS_ISSUES,
  ARBITER_HACKS_META,
  ArbiterHacksIssueSpec,
  ArbiterSplitIssueSpec,
  REPO_NAME,
  REPO_OWNER,
} from '../data/submissionPlan';
import {
  buildGitHubNewIssueUrl,
  GitHubIssueSummary,
  GitHubLabelSummary,
  matchArbiterHacksIssue,
  matchArbiterSplitIssue,
} from '../utils/github';

export interface ArbiterHacksLocalState {
  title: string;
  assignee: string;
  labelsInput: string;
  body: string;
  checkedCriteria: Record<string, boolean>;
}

export interface ArbiterSplitLocalState {
  title: string;
  assignee: string;
  labelsInput: string;
  body: string;
}

interface ArbiterHacksViewProps {
  arbiterStates: Record<'arbiter-track-1' | 'arbiter-track-2', ArbiterHacksLocalState>;
  arbiterSplitStates: Record<string, ArbiterSplitLocalState>;
  alignmentNote: string;
  onChangeAlignmentNote: (value: string) => void;
  onUpdateTrack: (
    id: 'arbiter-track-1' | 'arbiter-track-2',
    patch: Partial<ArbiterHacksLocalState>
  ) => void;
  onToggleCriterion: (
    id: 'arbiter-track-1' | 'arbiter-track-2',
    criterionId: string
  ) => void;
  onResetTrack: (id: 'arbiter-track-1' | 'arbiter-track-2') => void;
  onUpdateSplitIssue: (id: string, patch: Partial<ArbiterSplitLocalState>) => void;
  onResetSplitIssue: (id: string) => void;
  liveIssues: GitHubIssueSummary[];
  repoLabels: GitHubLabelSummary[];
}

export const ArbiterHacksView: React.FC<ArbiterHacksViewProps> = ({
  arbiterStates,
  arbiterSplitStates,
  alignmentNote,
  onChangeAlignmentNote,
  onUpdateTrack,
  onToggleCriterion,
  onResetTrack,
  onUpdateSplitIssue,
  onResetSplitIssue,
  liveIssues,
  repoLabels,
}) => {
  const [viewMode, setViewMode] = React.useState<'fe-be-split' | 'parents'>('fe-be-split');
  const [splitFilter, setSplitFilter] = React.useState<
    'All' | 'Frontend' | 'Backend' | 'chillsodealwayd' | 'Bloom'
  >('All');
  const [selectedSplitId, setSelectedSplitId] = React.useState<string>(
    ARBITER_FE_BE_SPLIT[0].id
  );
  const [selectedId, setSelectedId] = React.useState<'arbiter-track-1' | 'arbiter-track-2'>(
    'arbiter-track-1'
  );
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copiedLabelCmd, setCopiedLabelCmd] = React.useState(false);

  const hasArbiterLabel = repoLabels.some((l) => l.name.toLowerCase() === 'arbiter-hacks');
  const parent1 = matchArbiterHacksIssue(liveIssues, 1);
  const parent2 = matchArbiterHacksIssue(liveIssues, 2);

  const labelFixCmd = [
    `gh label create "arbiter-hacks" --repo ${REPO_OWNER}/${REPO_NAME} --color "1D4ED8" --description "Arbiter Hacks upgrade track" --force`,
    ...(parent1 ? [`gh issue edit ${parent1.number} --repo ${REPO_OWNER}/${REPO_NAME} --add-label "arbiter-hacks"`] : []),
    ...(parent2 ? [`gh issue edit ${parent2.number} --repo ${REPO_OWNER}/${REPO_NAME} --add-label "arbiter-hacks"`] : []),
  ].join('\n');

  const filteredSplits = ARBITER_FE_BE_SPLIT.filter((item) => {
    if (splitFilter === 'All') return true;
    if (splitFilter === 'Frontend' || splitFilter === 'Backend') return item.area === splitFilter;
    return item.displayOwner === splitFilter;
  });

  const activeSplitSpec: ArbiterSplitIssueSpec =
    filteredSplits.find((s) => s.id === selectedSplitId) ?? filteredSplits[0];
  const activeSplitState = arbiterSplitStates[activeSplitSpec.id];

  const activeSplitUrl = buildGitHubNewIssueUrl({
    title: activeSplitState.title,
    body: activeSplitState.body,
    assignee: activeSplitState.assignee,
    labels: activeSplitState.labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  }).url;

  const activeSpec: ArbiterHacksIssueSpec =
    ARBITER_HACKS_ISSUES.find((t) => t.id === selectedId) ?? ARBITER_HACKS_ISSUES[0];
  const activeState = arbiterStates[activeSpec.id];

  const resolveBodyWithAlignment = (rawBody: string): string => {
    if (!alignmentNote.trim()) {
      return rawBody;
    }
    return rawBody.replace(ARBITER_HACKS_META.alignmentPlaceholder, alignmentNote.trim());
  };

  const resolvedActiveBody = resolveBodyWithAlignment(activeState.body);
  const activeLabels = activeState.labelsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const { url: activeIssueUrl, exceedsSafeLength } = buildGitHubNewIssueUrl({
    title: activeState.title,
    body: resolvedActiveBody,
    assignee: activeState.assignee,
    labels: activeLabels,
  });

  const handleCopyText = async (id: string, title: string, body: string) => {
    try {
      await navigator.clipboard.writeText(`# ${title}\n\n${body}`);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleCopyLabelCmd = async () => {
    try {
      await navigator.clipboard.writeText(labelFixCmd);
      setCopiedLabelCmd(true);
      window.setTimeout(() => setCopiedLabelCmd(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-8">
      <section className="pb-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            {ARBITER_HACKS_META.title} · {REPO_OWNER}/{REPO_NAME}
            {parent1 && parent2 ? ` · Live Parents: #${parent1.number} & #${parent2.number}` : ''}
          </p>
          <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
            Equal Frontend &amp; Backend Split for #9 &amp; #10
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {ARBITER_HACKS_META.architectureRule}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('fe-be-split')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'fe-be-split'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            FE / BE Equal Split (4 Issues)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('parents')}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'parents'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Parent Tracks (#9 &amp; #10)
          </button>
        </div>
      </section>

      {!hasArbiterLabel && repoLabels.length > 0 && (
        <section className="bg-white border border-amber-200 rounded-lg px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-700 space-y-1">
            <p className="font-medium text-amber-900">
              Label <span className="font-mono">arbiter-hacks</span> is not created in{' '}
              <span className="font-mono">{REPO_OWNER}/{REPO_NAME}</span> yet.
            </p>
            <p className="text-slate-600">
              Run this command once to create <span className="font-mono">arbiter-hacks</span> and
              tag {parent1 ? `#${parent1.number}` : 'Track 1'} &amp;{' '}
              {parent2 ? `#${parent2.number}` : 'Track 2'} before raising the 4 sub-issues.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyLabelCmd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {copiedLabelCmd ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied Label Command</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy gh label command</span>
              </>
            )}
          </button>
        </section>
      )}

      {viewMode === 'fe-be-split' ? (
        <>
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Zero-Collision Sub-Issues (1 Frontend + 1 Backend Each)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Splits #9 and #10 equally across chillsodealwayd and Bloom with isolated files and WebMCP contracts.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
                {(['All', 'Frontend', 'Backend', 'chillsodealwayd', 'Bloom'] as const).map(
                  (filterVal) => (
                    <button
                      key={filterVal}
                      type="button"
                      onClick={() => {
                        setSplitFilter(filterVal);
                        const match = ARBITER_FE_BE_SPLIT.find((i) =>
                          filterVal === 'All'
                            ? true
                            : filterVal === 'Frontend' || filterVal === 'Backend'
                            ? i.area === filterVal
                            : i.displayOwner === filterVal
                        );
                        if (match) setSelectedSplitId(match.id);
                      }}
                      className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                        splitFilter === filterVal
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {filterVal}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                    <th className="py-2.5 px-6 whitespace-nowrap">Layer</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Owner</th>
                    <th className="py-2.5 px-4">Sub-Issue &amp; Owned Modules</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                    <th className="py-2.5 px-6 text-right whitespace-nowrap">GitHub</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredSplits.map((spec) => {
                    const st = arbiterSplitStates[spec.id];
                    const liveMatch = matchArbiterSplitIssue(
                      liveIssues,
                      spec.area,
                      spec.displayOwner
                    );
                    const isSelected = spec.id === activeSplitSpec.id;
                    const launchUrl = buildGitHubNewIssueUrl({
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
                        onClick={() => setSelectedSplitId(spec.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50/60'
                        }`}
                      >
                        <td className="py-3.5 px-6 font-medium text-slate-900 whitespace-nowrap">
                          {spec.area}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                          {spec.displayOwner}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-xs font-medium text-slate-900">{st.title}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {spec.parentIssues} · Modules: <span className="font-mono">{spec.ownedModules}</span>
                          </div>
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
                              <span>Open #{liveMatch.number}</span>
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
                          {liveMatch ? (
                            <a
                              href={liveMatch.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-md hover:bg-emerald-100 whitespace-nowrap shrink-0 tabular-nums"
                            >
                              <span>View #{liveMatch.number}</span>
                              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <a
                              href={launchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                            >
                              <span>Raise Issue</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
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
                  {activeSplitSpec.area} · {activeSplitSpec.displayOwner} · {activeSplitSpec.parentIssues}
                </div>
                <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                  {activeSplitState.title}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onResetSplitIssue(activeSplitSpec.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(
                      activeSplitSpec.id,
                      activeSplitState.title,
                      activeSplitState.body
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  {copiedId === activeSplitSpec.id ? (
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
                  href={activeSplitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
                >
                  <span>Raise Sub-Issue on GitHub</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="split-title"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Sub-Issue Title
                </label>
                <input
                  id="split-title"
                  type="text"
                  value={activeSplitState.title}
                  onChange={(e) => onUpdateSplitIssue(activeSplitSpec.id, { title: e.target.value })}
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="split-assignee"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    GitHub Assignee (personal GitHub username)
                  </label>
                  <input
                    id="split-assignee"
                    type="text"
                    placeholder={
                      activeSplitSpec.displayOwner === 'Bloom'
                        ? "Enter Bloom's GitHub username"
                        : REPO_OWNER
                    }
                    value={activeSplitState.assignee}
                    onChange={(e) =>
                      onUpdateSplitIssue(activeSplitSpec.id, { assignee: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor="split-labels"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Labels (comma-separated)
                  </label>
                  <input
                    id="split-labels"
                    type="text"
                    value={activeSplitState.labelsInput}
                    onChange={(e) =>
                      onUpdateSplitIssue(activeSplitSpec.id, { labelsInput: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="split-body"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Sub-Issue Body (Markdown)
                  </label>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {activeSplitState.body.length} chars
                  </span>
                </div>
                <textarea
                  id="split-body"
                  rows={18}
                  value={activeSplitState.body}
                  onChange={(e) => onUpdateSplitIssue(activeSplitSpec.id, { body: e.target.value })}
                  className="w-full px-3.5 py-3 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                />
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {ARBITER_HACKS_ISSUES.map((spec) => {
              const st = arbiterStates[spec.id];
              const liveMatch = matchArbiterHacksIssue(liveIssues, spec.trackNumber);
              const isSelected = selectedId === spec.id;
              const completedCount = spec.acceptanceCriteria.filter(
                (c) => st.checkedCriteria[c.id]
              ).length;

              const { url } = buildGitHubNewIssueUrl({
                title: st.title,
                body: resolveBodyWithAlignment(st.body),
                assignee: st.assignee,
                labels: st.labelsInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              });

              return (
                <div
                  key={spec.id}
                  onClick={() => setSelectedId(spec.id)}
                  className={`bg-white rounded-lg p-6 flex flex-col justify-between gap-5 cursor-pointer transition-colors border ${
                    isSelected
                      ? 'border-blue-700 ring-1 ring-blue-700/15'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                      <span className="font-medium text-slate-800">
                        Track {spec.trackNumber} · {spec.displayOwner}
                      </span>
                      <span
                        className={`font-medium tabular-nums ${
                          liveMatch ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {liveMatch ? `Open #${liveMatch.number}` : 'Ready to Raise'}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-slate-900 leading-snug text-balance">
                      {spec.coreFeatureLabel}
                    </h2>
                    <p className="text-xs font-medium text-slate-500">{spec.secondaryLabel}</p>
                    <p className="text-sm text-slate-600 leading-relaxed">{spec.summary}</p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                      <span>Labels: {st.labelsInput}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Criteria: {completedCount}/{spec.acceptanceCriteria.length} checked
                      </span>
                    </div>
                  </div>

                  <div
                    className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      {liveMatch ? (
                        <a
                          href={liveMatch.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 tabular-nums"
                        >
                          <span>View Issue #{liveMatch.number}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Raise Issue on GitHub</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(
                            spec.id,
                            st.title,
                            resolveBodyWithAlignment(st.body)
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
                      >
                        {copiedId === spec.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                            <span>Copy Prompt</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedId(spec.id)}
                      className="text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
                    >
                      {isSelected ? 'Editing Below' : 'Edit & Checklist'}
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="arbiter-alignment-note" className="text-sm font-semibold text-slate-900">
                Arbiter Hacks Track, Judging Criteria &amp; Tech Stack Alignment
              </label>
              <span className="text-xs text-slate-500">
                Auto-fills the alignment placeholder in both Track 1 &amp; Track 2 prompts
              </span>
            </div>
            <input
              id="arbiter-alignment-note"
              type="text"
              placeholder={ARBITER_HACKS_META.alignmentPlaceholder}
              value={alignmentNote}
              onChange={(e) => onChangeAlignmentNote(e.target.value)}
              className="w-full px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
            />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-medium text-slate-500">
                    Editing Track {activeSpec.trackNumber} · {activeSpec.displayOwner}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 mt-0.5">
                    {activeSpec.coreFeatureLabel}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onResetTrack(activeSpec.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>

                  <a
                    href={activeIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap"
                  >
                    <span>Raise on GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {exceedsSafeLength && (
                <div className="mx-6 mt-4 bg-amber-50 border border-amber-200 rounded-md px-4 py-2.5 text-xs text-amber-900">
                  Body exceeds safe URL length; use Copy Prompt and paste directly into GitHub if needed.
                </div>
              )}

              <div className="p-6 space-y-4">
                <div>
                  <label
                    htmlFor="arbiter-title"
                    className="block text-xs font-medium text-slate-700 mb-1.5"
                  >
                    Issue Title
                  </label>
                  <input
                    id="arbiter-title"
                    type="text"
                    value={activeState.title}
                    onChange={(e) => onUpdateTrack(activeSpec.id, { title: e.target.value })}
                    className="w-full px-3 py-2 text-sm text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="arbiter-assignee"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      GitHub Assignee (personal GitHub login)
                    </label>
                    <input
                      id="arbiter-assignee"
                      type="text"
                      placeholder={
                        activeSpec.trackNumber === 2
                          ? "Enter Bloom's GitHub username"
                          : REPO_OWNER
                      }
                      value={activeState.assignee}
                      onChange={(e) => onUpdateTrack(activeSpec.id, { assignee: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="arbiter-labels"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      Labels (comma-separated)
                    </label>
                    <input
                      id="arbiter-labels"
                      type="text"
                      value={activeState.labelsInput}
                      onChange={(e) => onUpdateTrack(activeSpec.id, { labelsInput: e.target.value })}
                      className="w-full px-3 py-2 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="arbiter-body"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Issue Body (Markdown)
                    </label>
                    <span className="text-xs text-slate-500 font-mono tabular-nums">
                      {resolvedActiveBody.length} chars
                    </span>
                  </div>
                  <textarea
                    id="arbiter-body"
                    rows={22}
                    value={resolvedActiveBody}
                    onChange={(e) => onUpdateTrack(activeSpec.id, { body: e.target.value })}
                    className="w-full px-3.5 py-3 text-xs leading-relaxed font-mono text-slate-800 bg-slate-50/40 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700"
                  />
                </div>
              </div>
            </section>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Scope &amp; Deliverables</h3>
                <ol className="space-y-2.5 text-xs text-slate-600 leading-relaxed list-decimal list-inside">
                  {activeSpec.deliverables.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">Acceptance Criteria</h3>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {
                      activeSpec.acceptanceCriteria.filter((c) => activeState.checkedCriteria[c.id])
                        .length
                    }
                    /{activeSpec.acceptanceCriteria.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {activeSpec.acceptanceCriteria.map((criterion) => {
                    const checked = Boolean(activeState.checkedCriteria[criterion.id]);
                    return (
                      <label key={criterion.id} className="flex items-start gap-2.5 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleCriterion(activeSpec.id, criterion.id)}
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
            </aside>
          </div>
        </>
      )}
    </div>
  );
};
