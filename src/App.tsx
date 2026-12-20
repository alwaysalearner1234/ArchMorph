import React from 'react';
import {
  LayoutGrid,
  GitPullRequestDraft,
  Layers,
  Cpu,
  FileText,
  ExternalLink,
  Menu,
  X,
  PenTool,
  Box,
} from 'lucide-react';
import {
  ARBITER_FE_BE_SPLIT,
  ARBITER_HACKS_ISSUES,
  ArbiterHacksIssueSpec,
  ArbiterSplitIssueSpec,
  ENGINEERING_ISSUES,
  EngineeringIssueSpec,
  PROJECT_META,
  REPO_ISSUES_URL,
  REPO_NAME,
  REPO_OWNER,
  REPO_URL,
  TRACKS,
  TrackSpec,
} from './data/submissionPlan';
import { OverviewView, TrackLocalState } from './components/OverviewView';
import { TrackIssueView } from './components/TrackIssueView';
import { DeliverablesView } from './components/DeliverablesView';
import { EngineeringIssueState, WorkDivisionView } from './components/WorkDivisionView';
import {
  ArbiterHacksLocalState,
  ArbiterHacksView,
  ArbiterSplitLocalState,
} from './components/ArbiterHacksView';
import { fetchRepoIssues, GitHubFetchResult, matchTrackIssue } from './utils/github';
import { ChillsodealwaydStudioView } from './components/chillsodealwayd/ChillsodealwaydStudioView';
import { BloomStudioView } from './components/bloom/BloomStudioView';

type ActiveSection =
  | 'studio-2d'
  | 'bloom-studio'
  | 'overview'
  | 'arbiter-hacks'
  | 'work-split'
  | 'track-1'
  | 'track-2'
  | 'deliverables';

const STORAGE_KEY = 'archmorph_submission_workspace_v3';
const PREV_STORAGE_KEY = 'archmorph_submission_workspace_v2';

function buildInitialTrackState(track: TrackSpec): TrackLocalState {
  return {
    title: track.defaultTitle,
    assignee: track.defaultAssignee,
    labelsInput: track.defaultLabels.join(', '),
    body: track.defaultBody,
    checkedCriteria: {},
    markedRaisedUrl: '',
    deliverableDraft: track.defaultDeliverableDraft,
  };
}

function buildInitialEngineeringState(spec: EngineeringIssueSpec): EngineeringIssueState {
  return {
    title: spec.defaultTitle,
    assignee: spec.defaultAssignee,
    labelsInput: spec.defaultLabels.join(', '),
    body: spec.defaultBody,
    markedRaisedUrl: '',
  };
}

function buildInitialEngineeringStates(): Record<string, EngineeringIssueState> {
  const map: Record<string, EngineeringIssueState> = {};
  for (const spec of ENGINEERING_ISSUES) {
    map[spec.id] = buildInitialEngineeringState(spec);
  }
  return map;
}

function buildInitialArbiterState(spec: ArbiterHacksIssueSpec): ArbiterHacksLocalState {
  return {
    title: spec.defaultTitle,
    assignee: spec.defaultAssignee,
    labelsInput: spec.defaultLabels.join(', '),
    body: spec.defaultBody,
    checkedCriteria: {},
  };
}

function buildInitialArbiterSplitState(spec: ArbiterSplitIssueSpec): ArbiterSplitLocalState {
  return {
    title: spec.defaultTitle,
    assignee: spec.defaultAssignee,
    labelsInput: spec.defaultLabels.join(', '),
    body: spec.defaultBody,
  };
}

function buildInitialArbiterSplitStates(): Record<string, ArbiterSplitLocalState> {
  const map: Record<string, ArbiterSplitLocalState> = {};
  for (const spec of ARBITER_FE_BE_SPLIT) {
    map[spec.id] = buildInitialArbiterSplitState(spec);
  }
  return map;
}

function loadSavedWorkspace(): {
  trackStates: Record<'track-1' | 'track-2', TrackLocalState>;
  engineeringStates: Record<string, EngineeringIssueState>;
  arbiterStates: Record<'arbiter-track-1' | 'arbiter-track-2', ArbiterHacksLocalState>;
  arbiterSplitStates: Record<string, ArbiterSplitLocalState>;
  arbiterAlignment: string;
  scheduleChecks: Record<string, boolean>;
} {
  const fallback = {
    trackStates: {
      'track-1': buildInitialTrackState(TRACKS[0]),
      'track-2': buildInitialTrackState(TRACKS[1]),
    },
    engineeringStates: buildInitialEngineeringStates(),
    arbiterStates: {
      'arbiter-track-1': buildInitialArbiterState(ARBITER_HACKS_ISSUES[0]),
      'arbiter-track-2': buildInitialArbiterState(ARBITER_HACKS_ISSUES[1]),
    },
    arbiterSplitStates: buildInitialArbiterSplitStates(),
    arbiterAlignment: '',
    scheduleChecks: {},
  };

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(PREV_STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<{
      trackStates: Record<'track-1' | 'track-2', Partial<TrackLocalState>>;
      engineeringStates: Record<string, Partial<EngineeringIssueState>>;
      arbiterStates: Record<'arbiter-track-1' | 'arbiter-track-2', Partial<ArbiterHacksLocalState>>;
      arbiterSplitStates: Record<string, Partial<ArbiterSplitLocalState>>;
      arbiterAlignment: string;
      scheduleChecks: Record<string, boolean>;
    }>;

    const mergedEngineering: Record<string, EngineeringIssueState> = {
      ...fallback.engineeringStates,
    };
    for (const spec of ENGINEERING_ISSUES) {
      if (parsed.engineeringStates?.[spec.id]) {
        mergedEngineering[spec.id] = {
          ...fallback.engineeringStates[spec.id],
          ...parsed.engineeringStates[spec.id],
        };
      }
    }

    const mergedArbiterSplit: Record<string, ArbiterSplitLocalState> = {
      ...fallback.arbiterSplitStates,
    };
    for (const spec of ARBITER_FE_BE_SPLIT) {
      if (parsed.arbiterSplitStates?.[spec.id]) {
        mergedArbiterSplit[spec.id] = {
          ...fallback.arbiterSplitStates[spec.id],
          ...parsed.arbiterSplitStates[spec.id],
        };
      }
    }

    return {
      trackStates: {
        'track-1': {
          ...fallback.trackStates['track-1'],
          ...(parsed.trackStates?.['track-1'] ?? {}),
        },
        'track-2': {
          ...fallback.trackStates['track-2'],
          ...(parsed.trackStates?.['track-2'] ?? {}),
        },
      },
      engineeringStates: mergedEngineering,
      arbiterStates: {
        'arbiter-track-1': {
          ...fallback.arbiterStates['arbiter-track-1'],
          ...(parsed.arbiterStates?.['arbiter-track-1'] ?? {}),
        },
        'arbiter-track-2': {
          ...fallback.arbiterStates['arbiter-track-2'],
          ...(parsed.arbiterStates?.['arbiter-track-2'] ?? {}),
        },
      },
      arbiterSplitStates: mergedArbiterSplit,
      arbiterAlignment: parsed.arbiterAlignment ?? '',
      scheduleChecks: parsed.scheduleChecks ?? {},
    };
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeSection, setActiveSection] = React.useState<ActiveSection>('studio-2d');
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const initial = React.useMemo(() => loadSavedWorkspace(), []);
  const [trackStates, setTrackStates] = React.useState<Record<'track-1' | 'track-2', TrackLocalState>>(
    initial.trackStates
  );
  const [engineeringStates, setEngineeringStates] = React.useState<
    Record<string, EngineeringIssueState>
  >(initial.engineeringStates);
  const [arbiterStates, setArbiterStates] = React.useState<
    Record<'arbiter-track-1' | 'arbiter-track-2', ArbiterHacksLocalState>
  >(initial.arbiterStates);
  const [arbiterSplitStates, setArbiterSplitStates] = React.useState<
    Record<string, ArbiterSplitLocalState>
  >(initial.arbiterSplitStates);
  const [arbiterAlignment, setArbiterAlignment] = React.useState<string>(initial.arbiterAlignment);
  const [scheduleChecks, setScheduleChecks] = React.useState<Record<string, boolean>>(
    initial.scheduleChecks
  );

  const [githubState, setGithubState] = React.useState<GitHubFetchResult>({
    status: 'idle',
    issues: [],
    repoLabels: [],
  });

  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          trackStates,
          engineeringStates,
          arbiterStates,
          arbiterSplitStates,
          arbiterAlignment,
          scheduleChecks,
        })
      );
    } catch {
      // Storage quota or restricted context
    }
  }, [
    trackStates,
    engineeringStates,
    arbiterStates,
    arbiterSplitStates,
    arbiterAlignment,
    scheduleChecks,
  ]);

  const syncGitHub = React.useCallback(async () => {
    setGithubState((prev) => ({ ...prev, status: 'loading', errorMessage: undefined }));
    const result = await fetchRepoIssues();
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setGithubState({
      status: result.errorMessage ? 'error' : 'success',
      issues: result.issues,
      repoLabels: result.repoLabels,
      errorMessage: result.errorMessage,
      lastCheckedAt: timeLabel,
    });
  }, []);

  React.useEffect(() => {
    syncGitHub();
  }, [syncGitHub]);

  const updateTrack = (trackId: 'track-1' | 'track-2', patch: Partial<TrackLocalState>) => {
    setTrackStates((prev) => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        ...patch,
      },
    }));
  };

  const toggleCriterion = (trackId: 'track-1' | 'track-2', criterionId: string) => {
    setTrackStates((prev) => ({
      ...prev,
      [trackId]: {
        ...prev[trackId],
        checkedCriteria: {
          ...prev[trackId].checkedCriteria,
          [criterionId]: !prev[trackId].checkedCriteria[criterionId],
        },
      },
    }));
  };

  const resetTrackPrompt = (trackId: 'track-1' | 'track-2') => {
    const spec = trackId === 'track-1' ? TRACKS[0] : TRACKS[1];
    updateTrack(trackId, {
      title: spec.defaultTitle,
      assignee: spec.defaultAssignee,
      labelsInput: spec.defaultLabels.join(', '),
      body: spec.defaultBody,
    });
  };

  const resetDeliverable = (trackId: 'track-1' | 'track-2') => {
    const spec = trackId === 'track-1' ? TRACKS[0] : TRACKS[1];
    updateTrack(trackId, { deliverableDraft: spec.defaultDeliverableDraft });
  };

  const toggleScheduleCheck = (key: string) => {
    setScheduleChecks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const updateEngineeringIssue = (issueId: string, patch: Partial<EngineeringIssueState>) => {
    setEngineeringStates((prev) => ({
      ...prev,
      [issueId]: {
        ...prev[issueId],
        ...patch,
      },
    }));
  };

  const resetEngineeringIssue = (issueId: string) => {
    const spec = ENGINEERING_ISSUES.find((item) => item.id === issueId);
    if (!spec) return;
    setEngineeringStates((prev) => ({
      ...prev,
      [issueId]: buildInitialEngineeringState(spec),
    }));
  };

  const updateArbiterTrack = (
    id: 'arbiter-track-1' | 'arbiter-track-2',
    patch: Partial<ArbiterHacksLocalState>
  ) => {
    setArbiterStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...patch,
      },
    }));
  };

  const toggleArbiterCriterion = (
    id: 'arbiter-track-1' | 'arbiter-track-2',
    criterionId: string
  ) => {
    setArbiterStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        checkedCriteria: {
          ...prev[id].checkedCriteria,
          [criterionId]: !prev[id].checkedCriteria[criterionId],
        },
      },
    }));
  };

  const resetArbiterTrack = (id: 'arbiter-track-1' | 'arbiter-track-2') => {
    const spec = ARBITER_HACKS_ISSUES.find((item) => item.id === id);
    if (!spec) return;
    setArbiterStates((prev) => ({
      ...prev,
      [id]: buildInitialArbiterState(spec),
    }));
  };

  const updateArbiterSplitIssue = (id: string, patch: Partial<ArbiterSplitLocalState>) => {
    setArbiterSplitStates((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...patch,
      },
    }));
  };

  const resetArbiterSplitIssue = (id: string) => {
    const spec = ARBITER_FE_BE_SPLIT.find((item) => item.id === id);
    if (!spec) return;
    setArbiterSplitStates((prev) => ({
      ...prev,
      [id]: buildInitialArbiterSplitState(spec),
    }));
  };

  const sectionBreadcrumbLabel =
    activeSection === 'studio-2d'
      ? '2D Studio · chillsodealwayd'
      : activeSection === 'bloom-studio'
      ? '3D Studio · Bloom'
      : activeSection === 'overview'
      ? 'Overview & Schedule'
      : activeSection === 'arbiter-hacks'
      ? 'Arbiter Hacks Upgrade Split'
      : activeSection === 'work-split'
      ? 'FE / BE Work Split'
      : activeSection === 'track-1'
      ? 'Track 1 · chillsodealwayd'
      : activeSection === 'track-2'
      ? 'Track 2 · Bloom'
      : 'Deliverables & Citations';

  const navItems: Array<{
    id: ActiveSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'studio-2d', label: '2D Studio (chillsodealwayd)', icon: PenTool },
    { id: 'bloom-studio', label: '3D Studio (Bloom)', icon: Box },
    { id: 'arbiter-hacks', label: 'Arbiter Hacks Split', icon: Cpu },
    { id: 'overview', label: 'Overview & Schedule', icon: LayoutGrid },
    { id: 'work-split', label: 'FE / BE Work Split', icon: Layers },
    { id: 'track-1', label: 'Track 1 · chillsodealwayd', icon: GitPullRequestDraft },
    { id: 'track-2', label: 'Track 2 · Bloom', icon: GitPullRequestDraft },
    { id: 'deliverables', label: 'Deliverables & Brief', icon: FileText },
  ];

  const handleSelectNav = (id: ActiveSection) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-slate-900/30 z-30 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
            <a
              href="#overview"
              onClick={(e) => {
                e.preventDefault();
                handleSelectNav('overview');
              }}
              className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            >
              ArchMorph
            </a>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 rounded-md"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Workspace navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectNav(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-700' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-200 space-y-2 text-xs text-slate-500">
          <div className="font-medium text-slate-800">Target Repository</div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block font-mono text-blue-700 hover:underline truncate"
          >
            {REPO_OWNER}/{REPO_NAME}
          </a>
          <div className="pt-1 text-slate-500">{PROJECT_META.timeline}</div>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 min-w-0 truncate">
              <span className="font-medium text-slate-900 whitespace-nowrap shrink-0">
                {PROJECT_META.title}
              </span>
              <span aria-hidden="true">/</span>
              <span className="hidden sm:inline truncate">{PROJECT_META.notebook}</span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="text-slate-700 font-medium truncate">{sectionBreadcrumbLabel}</span>
            </div>
          </div>

          <a
            href={REPO_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <span>GitHub Issues</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </header>

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-8">
          {activeSection === 'studio-2d' && <ChillsodealwaydStudioView />}

          {activeSection === 'bloom-studio' && <BloomStudioView />}

          {activeSection === 'arbiter-hacks' && (
            <ArbiterHacksView
              arbiterStates={arbiterStates}
              arbiterSplitStates={arbiterSplitStates}
              alignmentNote={arbiterAlignment}
              onChangeAlignmentNote={setArbiterAlignment}
              onUpdateTrack={updateArbiterTrack}
              onToggleCriterion={toggleArbiterCriterion}
              onResetTrack={resetArbiterTrack}
              onUpdateSplitIssue={updateArbiterSplitIssue}
              onResetSplitIssue={resetArbiterSplitIssue}
              liveIssues={githubState.issues}
              repoLabels={githubState.repoLabels}
            />
          )}

          {activeSection === 'overview' && (
            <OverviewView
              trackStates={trackStates}
              engineeringStates={engineeringStates}
              scheduleChecks={scheduleChecks}
              onToggleScheduleCheck={toggleScheduleCheck}
              githubState={githubState}
              onRefreshGitHub={syncGitHub}
              onNavigateTrack={(trackId) => setActiveSection(trackId)}
              onNavigateWorkSplit={() => setActiveSection('work-split')}
            />
          )}

          {activeSection === 'work-split' && (
            <WorkDivisionView
              issueStates={engineeringStates}
              liveIssues={githubState.issues}
              onUpdateIssue={updateEngineeringIssue}
              onResetIssue={resetEngineeringIssue}
            />
          )}

          {activeSection === 'track-1' && (
            <TrackIssueView
              track={TRACKS[0]}
              state={trackStates['track-1']}
              matchedIssue={matchTrackIssue(githubState.issues, 1, TRACKS[0].owner)}
              onUpdate={(patch) => updateTrack('track-1', patch)}
              onToggleCriterion={(cid) => toggleCriterion('track-1', cid)}
              onResetTrack={() => resetTrackPrompt('track-1')}
              onOpenDeliverables={() => setActiveSection('deliverables')}
            />
          )}

          {activeSection === 'track-2' && (
            <TrackIssueView
              track={TRACKS[1]}
              state={trackStates['track-2']}
              matchedIssue={matchTrackIssue(githubState.issues, 2, TRACKS[1].owner)}
              onUpdate={(patch) => updateTrack('track-2', patch)}
              onToggleCriterion={(cid) => toggleCriterion('track-2', cid)}
              onResetTrack={() => resetTrackPrompt('track-2')}
              onOpenDeliverables={() => setActiveSection('deliverables')}
            />
          )}

          {activeSection === 'deliverables' && (
            <DeliverablesView
              trackStates={trackStates}
              onUpdateDeliverable={(trackId, content) =>
                updateTrack(trackId, { deliverableDraft: content })
              }
              onResetDeliverable={resetDeliverable}
            />
          )}
        </main>
      </div>
    </div>
  );
}
