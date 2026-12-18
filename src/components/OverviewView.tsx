import React from 'react';
import { ExternalLink, RefreshCw, Check, ArrowUpRight, Copy } from 'lucide-react';
import {
  ENGINEERING_ISSUES,
  PROJECT_META,
  REPO_ISSUES_URL,
  REPO_OWNER,
  REPO_NAME,
  REPO_URL,
  SCHEDULE_DAYS,
  TRACKS,
  TrackSpec,
} from '../data/submissionPlan';
import {
  buildGitHubNewIssueUrl,
  detectIssueDuplicates,
  GitHubFetchResult,
  GitHubIssueSummary,
  matchEngineeringIssue,
  matchTrackIssue,
} from '../utils/github';
import { EngineeringIssueState } from './WorkDivisionView';

export interface TrackLocalState {
  title: string;
  assignee: string;
  labelsInput: string;
  body: string;
  checkedCriteria: Record<string, boolean>;
  markedRaisedUrl: string;
  deliverableDraft: string;
}

interface OverviewViewProps {
  trackStates: Record<'track-1' | 'track-2', TrackLocalState>;
  engineeringStates: Record<string, EngineeringIssueState>;
  scheduleChecks: Record<string, boolean>;
  onToggleScheduleCheck: (key: string) => void;
  githubState: GitHubFetchResult;
  onRefreshGitHub: () => void;
  onNavigateTrack: (trackId: 'track-1' | 'track-2') => void;
  onNavigateWorkSplit: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  trackStates,
  engineeringStates,
  scheduleChecks,
  onToggleScheduleCheck,
  githubState,
  onRefreshGitHub,
  onNavigateTrack,
  onNavigateWorkSplit,
}) => {
  const [copiedTrack, setCopiedTrack] = React.useState<string | null>(null);
  const [chillsHandle, setChillsHandle] = React.useState<string>(REPO_OWNER);
  const [bloomHandle, setBloomHandle] = React.useState<string>('');
  const [copiedGhScript, setCopiedGhScript] = React.useState<boolean>(false);
  const [copiedCloseScript, setCopiedCloseScript] = React.useState<boolean>(false);

  const handleCopyPrompt = async (track: TrackSpec) => {
    const state = trackStates[track.id];
    const markdown = `# ${state.title}\n\n${state.body}`;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopiedTrack(track.id);
      window.setTimeout(() => setCopiedTrack(null), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const renderTrackLaunchRow = (track: TrackSpec) => {
    const state = trackStates[track.id];
    const labels = state.labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const { url } = buildGitHubNewIssueUrl({
      title: state.title,
      body: state.body,
      assignee: state.assignee,
      labels,
    });

    const matchedIssue: GitHubIssueSummary | undefined = matchTrackIssue(
      githubState.issues,
      track.trackNumber,
      track.owner
    );

    const completedCriteriaCount = track.acceptanceCriteria.filter(
      (c) => state.checkedCriteria[c.id]
    ).length;

    const isRaised = Boolean(matchedIssue || state.markedRaisedUrl.trim());
    const raisedLink = matchedIssue?.html_url || state.markedRaisedUrl.trim();

    return (
      <div
        key={track.id}
        className="bg-white border border-slate-200 rounded-lg p-6 flex flex-col justify-between gap-5"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
            <span className="font-medium text-slate-700">
              Track {track.trackNumber} · {track.owner}
            </span>
            <span
              className={`font-medium tabular-nums ${
                isRaised ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {matchedIssue
                ? `Issue #${matchedIssue.number} · ${matchedIssue.state}`
                : state.markedRaisedUrl.trim()
                ? 'Marked Raised'
                : 'Ready to Raise'}
            </span>
          </div>

          <h2 className="text-lg font-semibold text-slate-900 leading-snug text-balance">
            {state.title}
          </h2>

          <p className="text-sm text-slate-600 leading-relaxed">{track.focusSummary}</p>

          <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
            <span>Target: {track.targetFile}</span>
            <span aria-hidden="true">·</span>
            <span>
              Acceptance: {completedCriteriaCount}/{track.acceptanceCriteria.length} checked
            </span>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <span>Raise Issue on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => handleCopyPrompt(track)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copiedTrack === track.id ? (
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

          <div className="flex items-center gap-3">
            {raisedLink && (
              <a
                href={raisedLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
              >
                <span>View Issue</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigateTrack(track.id)}
              className="text-xs font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Edit &amp; Checklist
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1.5 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            {PROJECT_META.notebook} · {PROJECT_META.timeline}
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance">
            Two-Track Research &amp; GitHub Issue Launcher
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Pre-configured issue drafts and submission milestones for{' '}
            <span className="font-mono text-slate-800">chillsodealwayd</span> and{' '}
            <span className="font-mono text-slate-800">Bloom</span> targeting{' '}
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-blue-700 hover:underline"
            >
              {REPO_OWNER}/{REPO_NAME}
            </a>
            .
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onRefreshGitHub}
            disabled={githubState.status === 'loading'}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${githubState.status === 'loading' ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Sync GitHub Issues</span>
          </button>
        </div>
      </section>

      <section aria-label="Track Issue Launchers" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {TRACKS.map(renderTrackLaunchRow)}
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Zero-Collision Work Division (1 Frontend + 1 Backend Each)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Balanced Frontend &amp; Backend issues for both chillsodealwayd and Bloom with isolated module boundaries.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateWorkSplit}
            className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            Edit &amp; Customize Layer Issues
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-2.5 px-6 whitespace-nowrap">Layer</th>
                <th className="py-2.5 px-4 whitespace-nowrap">Owner</th>
                <th className="py-2.5 px-4">Deliverable Scope</th>
                <th className="py-2.5 px-6 text-right whitespace-nowrap">GitHub</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {ENGINEERING_ISSUES.map((spec) => {
                const st = engineeringStates[spec.id];
                const { openMatch } = matchEngineeringIssue(
                  githubState.issues,
                  spec.id,
                  spec.area,
                  spec.defaultAssignee
                );
                const { url } = buildGitHubNewIssueUrl({
                  title: st.title,
                  body: st.body,
                  assignee: st.assignee,
                  labels: st.labelsInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                });
                return (
                  <tr key={spec.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-6 font-medium text-slate-900 whitespace-nowrap">
                      {spec.area}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                      {st.assignee}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-xs font-medium text-slate-900">{st.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{spec.summary}</div>
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      {openMatch ? (
                        <a
                          href={openMatch.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-md hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                        >
                          <span>
                            {openMatch.state === 'open' ? `Open #${openMatch.number}` : `Closed #${openMatch.number}`}
                          </span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <a
                          href={url}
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
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">3-Day Submission Schedule</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any cell checkbox to track daily execution across both tracks and joint milestones.
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {Object.values(scheduleChecks).filter(Boolean).length} / {SCHEDULE_DAYS.length * 3} tasks completed
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                <th className="py-3 px-6 w-24">Day</th>
                <th className="py-3 px-4">chillsodealwayd (Track 1)</th>
                <th className="py-3 px-4">Bloom (Track 2)</th>
                <th className="py-3 px-6">Joint Milestone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {SCHEDULE_DAYS.map((row) => {
                const k1 = `${row.day}-t1`;
                const k2 = `${row.day}-t2`;
                const k3 = `${row.day}-joint`;
                return (
                  <tr key={row.day} className="align-top hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {row.day}
                    </td>
                    <td className="py-4 px-4">
                      <label className="flex items-start gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={Boolean(scheduleChecks[k1])}
                          onChange={() => onToggleScheduleCheck(k1)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span
                          className={`leading-relaxed ${
                            scheduleChecks[k1] ? 'text-slate-400 line-through' : 'text-slate-700'
                          }`}
                        >
                          {row.track1Task}
                        </span>
                      </label>
                    </td>
                    <td className="py-4 px-4">
                      <label className="flex items-start gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={Boolean(scheduleChecks[k2])}
                          onChange={() => onToggleScheduleCheck(k2)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span
                          className={`leading-relaxed ${
                            scheduleChecks[k2] ? 'text-slate-400 line-through' : 'text-slate-700'
                          }`}
                        >
                          {row.track2Task}
                        </span>
                      </label>
                    </td>
                    <td className="py-4 px-6">
                      <label className="flex items-start gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={Boolean(scheduleChecks[k3])}
                          onChange={() => onToggleScheduleCheck(k3)}
                          className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                        />
                        <span
                          className={`font-medium leading-relaxed ${
                            scheduleChecks[k3] ? 'text-slate-400 line-through' : 'text-slate-900'
                          }`}
                        >
                          {row.jointMilestone}
                        </span>
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Live Issues on {REPO_OWNER}/{REPO_NAME}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {githubState.lastCheckedAt
                ? `Last synced ${githubState.lastCheckedAt}`
                : 'Synced with GitHub REST API'}
            </p>
          </div>
          <a
            href={REPO_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
          >
            <span>Open Repository Issues</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {githubState.status === 'loading' ? (
          <div className="divide-y divide-slate-200">
            {[1, 2].map((skeleton) => (
              <div key={skeleton} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="h-4 bg-slate-100 rounded w-2/3 animate-pulse" />
                <div className="h-4 bg-slate-100 rounded w-20 animate-pulse" />
              </div>
            ))}
          </div>
        ) : githubState.errorMessage ? (
          <div className="px-6 py-5 text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p>{githubState.errorMessage}</p>
            <a
              href={REPO_ISSUES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md whitespace-nowrap shrink-0"
            >
              <span>Check GitHub Directly</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : githubState.issues.length === 0 ? (
          <div className="px-6 py-6 text-sm text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="font-medium text-slate-900">No issues raised in {REPO_NAME} yet.</p>
              <p className="text-xs text-slate-500 mt-1">
                Use the Raise Issue on GitHub buttons above to open Track 1 and Track 2 with one click.
              </p>
            </div>
            <a
              href={
                buildGitHubNewIssueUrl({
                  title: trackStates['track-1'].title,
                  body: trackStates['track-1'].body,
                  assignee: trackStates['track-1'].assignee,
                }).url
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
            >
              <span>Raise Track 1 First</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        ) : (
          <div>
            {(() => {
              const openIssues = githubState.issues.filter((i) => i.state === 'open');
              const unassignedCount = openIssues.filter((i) => i.assignees.length === 0).length;
              const unlabeledCount = openIssues.filter((i) => i.labels.length === 0).length;
              const { openDuplicates, closedDuplicates } = detectIssueDuplicates(githubState.issues);
              const existingLabelSet = new Set(
                githubState.repoLabels.map((l) => l.name.toLowerCase())
              );
              const desiredLabels = [
                'frontend',
                'backend',
                'ui',
                '2d-floorplan',
                '3d-orbit',
                'walk-mode',
                'geometry',
                'validation',
                'api',
                'ai-agent',
                'track-1',
                'track-2',
                'arbiter-hacks',
                'research',
                'submission',
              ];
              const missingLabels = desiredLabels.filter((l) => !existingLabelSet.has(l));

              const desiredIssuePlan: Array<{
                num: number;
                targetAssignees: string[];
                labels: string;
              }> = [
                { num: 1, targetAssignees: [chillsHandle], labels: 'documentation,track-1,research' },
                { num: 2, targetAssignees: bloomHandle ? [bloomHandle] : [], labels: 'documentation,track-2,research' },
                { num: 3, targetAssignees: [chillsHandle], labels: 'frontend,ui,2d-floorplan' },
                {
                  num: 4,
                  targetAssignees: [chillsHandle, ...(bloomHandle ? [bloomHandle] : [])],
                  labels: 'documentation,research,submission',
                },
                { num: 5, targetAssignees: bloomHandle ? [bloomHandle] : [], labels: 'backend,api,ai-agent' },
                { num: 6, targetAssignees: bloomHandle ? [bloomHandle] : [], labels: 'frontend,3d-orbit,walk-mode' },
                { num: 7, targetAssignees: [chillsHandle], labels: 'backend,geometry,validation' },
              ];

              const issueEditLines = desiredIssuePlan
                .map((plan) => {
                  const live = openIssues.find((i) => i.number === plan.num);
                  if (!live) return null;
                  const existingAssignees = new Set(live.assignees.map((a) => a.login.toLowerCase()));
                  const neededAssignees = plan.targetAssignees
                    .map((h) => h.trim())
                    .filter((h) => h && !existingAssignees.has(h.toLowerCase()));
                  const neededLabels = plan.labels
                    .split(',')
                    .filter((l) => !live.labels.some((existing) => existing.name === l));

                  if (neededAssignees.length === 0 && neededLabels.length === 0) return null;
                  const flags = [
                    neededAssignees.length > 0 ? `--add-assignee "${neededAssignees.join(',')}"` : '',
                    neededLabels.length > 0 ? `--add-label "${neededLabels.join(',')}"` : '',
                  ]
                    .filter(Boolean)
                    .join(' ');
                  return `gh issue edit ${plan.num} --repo ${REPO_OWNER}/${REPO_NAME} ${flags}`;
                })
                .filter((line): line is string => Boolean(line));

              const ghCliScript = [
                ...(missingLabels.length > 0
                  ? [
                      `# Create missing labels on ${REPO_OWNER}/${REPO_NAME}`,
                      ...missingLabels.map(
                        (lbl) => `gh label create "${lbl}" --repo ${REPO_OWNER}/${REPO_NAME} --force`
                      ),
                      '',
                    ]
                  : []),
                ...(issueEditLines.length > 0
                  ? [`# Assign remaining open issues`, ...issueEditLines]
                  : [`# All open issues are already labeled and assigned.`]),
              ].join('\n');

              const handleCopyScript = async () => {
                try {
                  await navigator.clipboard.writeText(ghCliScript);
                  setCopiedGhScript(true);
                  window.setTimeout(() => setCopiedGhScript(false), 2000);
                } catch {
                  // Clipboard blocked
                }
              };

              const ghCloseChillsScript = [
                `# Close completed chillsodealwayd issues only (leaves Bloom issues #2, #5, #6, #10, #13, #14 and joint #4 untouched)`,
                `gh issue close 1 3 7 9 11 12 --repo ${REPO_OWNER}/${REPO_NAME} --comment "Completed chillsodealwayd Frontend (#3, #11), Backend (#7, #12), Generator (#9), Unit Tests, and Track 1 Research Docs (#1). Bloom's files remain untouched."`,
              ].join('\n');

              const handleCopyCloseScript = async () => {
                try {
                  await navigator.clipboard.writeText(ghCloseChillsScript);
                  setCopiedCloseScript(true);
                  window.setTimeout(() => setCopiedCloseScript(false), 2000);
                } catch {
                  // Clipboard blocked
                }
              };

              return (
                <>
                  <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-700 tabular-nums">
                        <span>
                          <strong className="text-slate-900">{openIssues.length}</strong> open
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          <strong className="text-slate-900">{closedDuplicates.length}</strong> closed
                          duplicate
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={openDuplicates.length > 0 ? 'text-amber-700 font-medium' : ''}>
                          {openDuplicates.length} open duplicates
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={unassignedCount > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700'}>
                          {unassignedCount} unassigned
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={unlabeledCount > 0 ? 'text-amber-700 font-medium' : 'text-emerald-700'}>
                          {unlabeledCount} without labels
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleCopyCloseScript}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap shrink-0"
                      >
                        {copiedCloseScript ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                            <span>Copied Close Script (#1,#3,#7,#9,#11,#12)</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Copy gh Close Script (chillsodealwayd)</span>
                          </>
                        )}
                      </button>
                    </div>

                    {(unassignedCount > 0 || missingLabels.length > 0) && (
                      <div className="pt-2 border-t border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        <div className="text-xs text-slate-600 space-y-1">
                          <p>
                            {missingLabels.length === 0
                              ? 'All 14 custom labels are created and applied. Note: GitHub account "Bloom" is an Organization (not assignable), so enter Bloom’s personal GitHub username after inviting them as a repo collaborator.'
                              : `Create missing labels (${missingLabels.slice(0, 5).join(', ')}${missingLabels.length > 5 ? `, +${missingLabels.length - 5} more` : ''}) and assign open issues using real personal GitHub handles.`}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                              <span>chillsodealwayd GitHub:</span>
                              <input
                                type="text"
                                value={chillsHandle}
                                onChange={(e) => setChillsHandle(e.target.value)}
                                className="px-2 py-1 text-xs font-mono bg-white border border-slate-200 rounded w-36"
                              />
                            </label>
                            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                              <span>Bloom GitHub:</span>
                              <input
                                type="text"
                                placeholder="Bloom's GitHub username"
                                value={bloomHandle}
                                onChange={(e) => setBloomHandle(e.target.value)}
                                className="px-2 py-1 text-xs font-mono bg-white border border-slate-200 rounded w-44"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <a
                            href={`${REPO_URL}/settings/access`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-md whitespace-nowrap"
                          >
                            <span>Invite Collaborator</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyScript}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md whitespace-nowrap"
                          >
                            {copiedGhScript ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                                <span>Copied gh CLI Script</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Copy gh CLI Fix Script</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-600">
                          <th className="py-2.5 px-6 w-20">Issue</th>
                          <th className="py-2.5 px-4">Title</th>
                          <th className="py-2.5 px-4">Labels</th>
                          <th className="py-2.5 px-4">Assignees</th>
                          <th className="py-2.5 px-6 text-right">State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 text-sm">
                        {githubState.issues.map((issue) => {
                          const isDuplicate =
                            issue.state === 'closed' &&
                            issue.status?.name?.toLowerCase() === 'duplicate';
                          return (
                            <tr key={issue.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="py-3 px-6 font-mono text-xs text-slate-500 tabular-nums">
                                #{issue.number}
                              </td>
                              <td className="py-3 px-4 font-medium text-slate-900">
                                <a
                                  href={issue.html_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="hover:text-blue-700 hover:underline inline-flex items-center gap-1.5"
                                >
                                  <span>{issue.title}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                                </a>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-600 font-mono">
                                {issue.labels.length > 0
                                  ? issue.labels.map((l) => l.name).join(', ')
                                  : 'None'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-600 font-mono">
                                {issue.assignees.length > 0
                                  ? issue.assignees.map((a) => a.login).join(', ')
                                  : 'Unassigned'}
                              </td>
                              <td className="py-3 px-6 text-right text-xs font-medium whitespace-nowrap">
                                <span
                                  className={
                                    issue.state === 'open'
                                      ? 'text-emerald-700'
                                      : isDuplicate
                                      ? 'text-amber-700'
                                      : 'text-slate-500'
                                  }
                                >
                                  {issue.state === 'open'
                                    ? 'Open'
                                    : isDuplicate
                                    ? 'Closed · Duplicate'
                                    : 'Closed'}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </section>
    </div>
  );
};
