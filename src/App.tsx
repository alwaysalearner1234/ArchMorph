import React from 'react';
import {
  Box,
  DraftingCompass,
  ExternalLink,
  FileText,
  Footprints,
  Menu,
  PenTool,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ProjectPage } from './components/studio/ProjectPage';
import { StudioView, StudioWorkspace } from './components/studio/StudioWorkspace';

type Page = 'studio' | 'project';

const REPO_URL = 'https://github.com/alwaysalearner1234/ArchMorph';

const NAV_ITEMS: Array<{
  id: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  page: Page;
  view?: StudioView;
}> = [
  {
    id: 'plan',
    label: 'Design studio',
    description: 'Plan, edit, and validate',
    icon: PenTool,
    page: 'studio',
    view: 'plan',
  },
  {
    id: 'orbit',
    label: '3D orbit',
    description: 'Explore the massing',
    icon: Box,
    page: 'studio',
    view: 'orbit',
  },
  {
    id: 'walk',
    label: 'Walk mode',
    description: 'Step inside the home',
    icon: Footprints,
    page: 'studio',
    view: 'walk',
  },
  {
    id: 'project',
    label: 'Project & research',
    description: 'Story, sources, boundaries',
    icon: FileText,
    page: 'project',
  },
];

export default function App() {
  const [page, setPage] = React.useState<Page>('studio');
  const [studioView, setStudioView] = React.useState<StudioView>('plan');
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const selectNav = (item: (typeof NAV_ITEMS)[number]) => {
    setPage(item.page);
    if (item.view) setStudioView(item.view);
    setMobileNavOpen(false);
  };

  const openStudio = (view: StudioView = 'plan') => {
    setPage('studio');
    setStudioView(view);
  };

  const navButton = (item: (typeof NAV_ITEMS)[number]) => {
    const Icon = item.icon;
    const active = page === item.page && (item.page === 'project' || studioView === item.view);
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => selectNav(item)}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
          active
            ? 'bg-stone-900 text-white shadow-sm'
            : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
        }`}
      >
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            active ? 'bg-white/10 text-teal-300' : 'bg-stone-100 text-stone-500 group-hover:bg-white'
          }`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium">{item.label}</span>
          <span className={`block text-[11px] ${active ? 'text-stone-300' : 'text-stone-400'}`}>
            {item.description}
          </span>
        </span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#f5f3ef] text-stone-900 lg:flex">
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-950/30 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[272px] shrink-0 flex-col border-r border-stone-200 bg-white transition-transform duration-200 lg:relative lg:inset-auto lg:z-auto lg:h-screen lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-5">
          <button
            type="button"
            onClick={() => openStudio('plan')}
            className="flex items-center gap-3 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-teal-300">
              <DraftingCompass className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-display text-lg font-bold tracking-tight text-stone-900">
                ArchMorph
              </span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-stone-400">
                Human + Agent Studio
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
          <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            Studio
          </p>
          {NAV_ITEMS.filter((item) => item.page === 'studio').map(navButton)}
          <p className="px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-stone-400">
            About
          </p>
          {NAV_ITEMS.filter((item) => item.page === 'project').map(navButton)}
        </nav>

        <div className="space-y-3 border-t border-stone-100 p-4">
          <div className="rounded-xl bg-stone-50 p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-stone-700">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              Early-stage concept only
            </div>
            <p className="mt-1 text-[10px] leading-relaxed text-stone-500">
              Not official BIM, structural engineering, energy certification, or permit review.
            </p>
          </div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] text-stone-500 transition hover:bg-stone-50 hover:text-stone-900"
          >
            <span>View source on GitHub</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-stone-200 bg-[#f5f3ef]/90 px-4 backdrop-blur lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => openStudio('plan')}
            className="font-display text-sm font-bold tracking-tight text-stone-900"
          >
            ArchMorph
          </button>
          <button
            type="button"
            onClick={() => setPage('project')}
            className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900"
            aria-label="Open project and research"
          >
            <FileText className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {page === 'studio' ? (
            <StudioWorkspace
              view={studioView}
              onViewChange={setStudioView}
              onOpenProject={() => setPage('project')}
            />
          ) : (
            <ProjectPage onOpenStudio={() => openStudio('plan')} />
          )}
        </main>
      </div>
    </div>
  );
}
