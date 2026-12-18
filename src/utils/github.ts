import { REPO_ISSUES_URL, REPO_OWNER, REPO_NAME, SOURCE_REFERENCES } from '../data/submissionPlan';

export interface GitHubIssueSummary {
  id: number;
  number: number;
  title: string;
  state: 'open' | 'closed';
  html_url: string;
  created_at: string;
  updated_at: string;
  user: {
    login: string;
  } | null;
  assignees: Array<{ login: string }>;
  labels: Array<{ name: string }>;
  pull_request?: unknown;
  status?: {
    name: string;
    category?: string;
  } | null;
}

export interface GitHubLabelSummary {
  id: number;
  name: string;
  color: string;
  description: string | null;
}

export interface GitHubFetchResult {
  status: 'idle' | 'loading' | 'success' | 'error';
  issues: GitHubIssueSummary[];
  repoLabels: GitHubLabelSummary[];
  errorMessage?: string;
  lastCheckedAt?: string;
}

export function buildGitHubNewIssueUrl(params: {
  title: string;
  body: string;
  assignee?: string;
  labels?: string[];
}): { url: string; exceedsSafeLength: boolean } {
  const query = new URLSearchParams();
  query.set('title', params.title.trim());
  query.set('body', params.body.trim());

  if (params.assignee && params.assignee.trim()) {
    query.set('assignees', params.assignee.trim());
  }

  if (params.labels && params.labels.length > 0) {
    query.set('labels', params.labels.join(','));
  }

  const fullUrl = `${REPO_ISSUES_URL}/new?${query.toString()}`;
  return {
    url: fullUrl,
    exceedsSafeLength: fullUrl.length > 7500,
  };
}

export async function fetchRepoIssues(): Promise<{
  issues: GitHubIssueSummary[];
  repoLabels: GitHubLabelSummary[];
  errorMessage?: string;
}> {
  try {
    const [issuesRes, labelsRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues?state=all&per_page=100`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
      fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/labels?per_page=100`, {
        headers: { Accept: 'application/vnd.github+json' },
      }),
    ]);

    if (!issuesRes.ok) {
      if (issuesRes.status === 404) {
        return {
          issues: [],
          repoLabels: [],
          errorMessage: `Repository ${REPO_OWNER}/${REPO_NAME} returned 404 (it may be private or not yet public).`,
        };
      }
      if (issuesRes.status === 403) {
        return {
          issues: [],
          repoLabels: [],
          errorMessage:
            'GitHub public API rate limit reached for this browser session. Direct issue links remain ready.',
        };
      }
      return {
        issues: [],
        repoLabels: [],
        errorMessage: `GitHub API returned status ${issuesRes.status}.`,
      };
    }

    const rawIssues = (await issuesRes.json()) as GitHubIssueSummary[];
    const onlyIssues = Array.isArray(rawIssues)
      ? rawIssues.filter((item) => !item.pull_request)
      : [];
    const repoLabels = labelsRes.ok ? ((await labelsRes.json()) as GitHubLabelSummary[]) : [];

    return { issues: onlyIssues, repoLabels };
  } catch {
    return {
      issues: [],
      repoLabels: [],
      errorMessage: 'Unable to reach GitHub API from this network session. Direct issue links remain ready.',
    };
  }
}

export function matchTrackIssue(
  issues: GitHubIssueSummary[],
  trackNumber: 1 | 2,
  owner: string
): GitHubIssueSummary | undefined {
  const trackToken = `track ${trackNumber}`;
  const dashToken = `track-${trackNumber}`;
  const ownerLower = owner.toLowerCase();

  const matches = issues.filter((issue) => {
    const titleLower = issue.title.toLowerCase();
    const hasTrack = titleLower.includes(trackToken) || titleLower.includes(dashToken);
    const hasOwner =
      titleLower.includes(ownerLower) ||
      issue.assignees.some((a) => a.login.toLowerCase() === ownerLower);
    return hasTrack || (hasOwner && titleLower.includes('early home design'));
  });

  return matches.find((i) => i.state === 'open') ?? matches[0];
}

export function matchEngineeringIssue(
  issues: GitHubIssueSummary[],
  specId: string,
  area: string,
  owner: string
): { openMatch?: GitHubIssueSummary; allMatches: GitHubIssueSummary[] } {
  const ownerLower = owner.toLowerCase();
  const areaToken = area === 'Docs & QA' ? 'docs' : area.toLowerCase();

  const allMatches = issues.filter((issue) => {
    const title = issue.title.toLowerCase();
    if (specId === 'docs-submission') {
      return title.includes('[docs');
    }
    return title.includes(`[${areaToken}`) && title.includes(ownerLower);
  });

  const openMatch = allMatches.find((i) => i.state === 'open') ?? allMatches[0];
  return { openMatch, allMatches };
}

export function matchArbiterHacksIssue(
  issues: GitHubIssueSummary[],
  trackNumber: 1 | 2
): GitHubIssueSummary | undefined {
  const matches = issues.filter((issue) => {
    const title = issue.title.toLowerCase();
    const hasArbiterLabel = issue.labels.some((l) => l.name.toLowerCase() === 'arbiter-hacks');
    const isArbiterTitle = title.includes('arbiter hacks');

    if (trackNumber === 1) {
      return (
        (hasArbiterLabel || isArbiterTitle) &&
        (title.includes('track 1') || title.includes('prompt-to-canonical') || title.includes('chillsodealwayd'))
      ) || title.includes('prompt-to-canonical-model');
    }

    return (
      (hasArbiterLabel || isArbiterTitle) &&
      (title.includes('track 2') || title.includes('habitability') || title.includes('structured') || title.includes('bloom'))
    ) || (title.includes('deeper habitability') && title.includes('export'));
  });

  return matches.find((i) => i.state === 'open') ?? matches[0];
}

export function matchArbiterSplitIssue(
  issues: GitHubIssueSummary[],
  area: 'Frontend' | 'Backend',
  owner: string
): GitHubIssueSummary | undefined {
  const areaToken = area === 'Frontend' ? 'arbiter fe' : 'arbiter be';
  const ownerToken = owner.toLowerCase();
  const matches = issues.filter((issue) => {
    const title = issue.title.toLowerCase();
    return title.includes(areaToken) && title.includes(ownerToken);
  });
  return matches.find((i) => i.state === 'open') ?? matches[0];
}

export function detectIssueDuplicates(issues: GitHubIssueSummary[]): {
  openDuplicates: Array<{ reason: string; issues: GitHubIssueSummary[] }>;
  closedDuplicates: GitHubIssueSummary[];
} {
  const openIssues = issues.filter((i) => i.state === 'open');
  const closedDuplicates = issues.filter(
    (i) => i.state === 'closed' && (i.status?.name?.toLowerCase() === 'duplicate' || i.labels.some((l) => l.name === 'duplicate'))
  );

  const byNormalizedTitle = new Map<string, GitHubIssueSummary[]>();
  for (const issue of openIssues) {
    const normalized = issue.title.toLowerCase().replace(/\s+/g, ' ').trim();
    const existing = byNormalizedTitle.get(normalized) ?? [];
    existing.push(issue);
    byNormalizedTitle.set(normalized, existing);
  }

  const openDuplicates: Array<{ reason: string; issues: GitHubIssueSummary[] }> = [];
  for (const [, group] of byNormalizedTitle.entries()) {
    if (group.length > 1) {
      openDuplicates.push({
        reason: 'Identical open issue title',
        issues: group,
      });
    }
  }

  return { openDuplicates, closedDuplicates };
}

export function downloadMarkdownFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function compileFinalSubmissionBrief(track1Draft: string, track2Draft: string): string {
  const citations = SOURCE_REFERENCES.map((src) =>
    src.url ? `- **${src.title}** — ${src.url} (${src.note})` : `- **${src.title}** — ${src.note}`
  ).join('\n');

  return `# ArchMorph — Final Submission Brief: Overcoming Complexity in Early Home Design

**Team:** \`chillsodealwayd\` & \`Bloom\`  
**Repository:** https://github.com/${REPO_OWNER}/${REPO_NAME}

---

${track1Draft.trim()}

---

${track2Draft.trim()}

---

## Unified Source Citations
${citations}
`;
}
