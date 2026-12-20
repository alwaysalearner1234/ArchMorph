import React from 'react';
import {
  ArrowRight,
  Box,
  Download,
  ExternalLink,
  FileText,
  Footprints,
  Layers,
  PenTool,
  ShieldCheck,
} from 'lucide-react';

interface ProjectPageProps {
  onOpenStudio: () => void;
}

const REPO_URL = 'https://github.com/alwaysalearner1234/ArchMorph';
const DOCS = [
  {
    title: 'Track 1 — Problem & evidence',
    description: 'Target audience, early failure modes, and the ArchMorph solution mapping.',
    href: `${REPO_URL}/blob/main/docs/track-1-problem-and-archmorph-evidence.md`,
  },
  {
    title: 'Track 2 — Tooling gaps',
    description: 'BIM/CAD vs. consumer tools, the coordination gap, and certification boundaries.',
    href: `${REPO_URL}/blob/main/docs/track-2-tooling-gaps-and-limitations.md`,
  },
  {
    title: 'Final submission brief',
    description: 'The unified two-track narrative, source verification, and acceptance criteria.',
    href: `${REPO_URL}/blob/main/docs/final-submission-brief.md`,
  },
];

const FEATURES = [
  {
    icon: PenTool,
    title: 'Plan in 2D',
    body: 'Drag rooms, resize them, and watch the site metrics update live.',
  },
  {
    icon: Box,
    title: 'Inspect in 3D',
    body: 'Orbit a multi-floor cutaway with starter furniture and stair transitions.',
  },
  {
    icon: Footprints,
    title: 'Walk the home',
    body: 'Move room to room at eye level before anything is built.',
  },
  {
    icon: ShieldCheck,
    title: 'Check the rules',
    body: 'Daylight, ventilation, privacy, accessibility, and climate guidance with clear remediation hints.',
  },
  {
    icon: Layers,
    title: 'One model',
    body: '2D, 3D, walk mode, metrics, and exports all read the same canonical state.',
  },
  {
    icon: Download,
    title: 'Hand off cleanly',
    body: 'Export advisory-stamped SVG, JSON, DXF, and BIM metadata for a licensed architect.',
  },
];

export const ProjectPage: React.FC<ProjectPageProps> = ({ onOpenStudio }) => {
  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-stone-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 15% 20%, #2dd4bf 0, transparent 32%), radial-gradient(circle at 85% 10%, #f59e0b 0, transparent 28%), radial-gradient(circle at 70% 90%, #38bdf8 0, transparent 30%)',
          }}
          aria-hidden="true"
        />
        <div className="relative max-w-3xl space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">
            Human + Agent Architecture Studio
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Design a home that feels right before you build it.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-stone-300 sm:text-base">
            ArchMorph lets a homeowner and an AI agent shape the same live building. Start with a
            brief, explore the plan in 2D and 3D, walk every room, and take a measured concept to a
            licensed architect.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-stone-950 transition hover:bg-teal-300"
            >
              Open the studio
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              View on GitHub
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-sm font-semibold text-stone-900">{feature.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{feature.body}</p>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-amber-300 bg-amber-50 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-semibold text-amber-950">What this studio does not do</h2>
            <p className="mt-1 text-xs leading-relaxed text-amber-900">
              ArchMorph is an early-stage concept tool. Its automated checks do not replace
              professional certification.
            </p>
            <ul className="mt-3 grid gap-1.5 text-xs text-amber-900 sm:grid-cols-2">
              <li>· Official BIM authoring</li>
              <li>· Structural engineering calculations</li>
              <li>· Energy certification (LEED, ENERGY STAR, Passive House)</li>
              <li>· Building permit review or code sign-off</li>
            </ul>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">Research &amp; submission</h2>
            <p className="text-xs text-stone-500">
              The two-track research package behind the product, with sources and acceptance criteria.
            </p>
          </div>
          <a
            href={`${REPO_URL}/blob/main/README.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
          >
            README
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {DOCS.map((doc) => (
            <a
              key={doc.title}
              href={doc.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 group-hover:bg-teal-50 group-hover:text-teal-700">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-stone-900">{doc.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-500">{doc.description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-teal-700">
                Read the brief
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:grid-cols-4">
        {[
          ['57', 'typed tools'],
          ['5', 'diagnostic categories'],
          ['14/14', 'tests passing'],
          ['0', 'open issues'],
        ].map(([value, label]) => (
          <div key={label} className="text-center">
            <div className="font-mono text-2xl font-semibold text-stone-900">{value}</div>
            <div className="mt-1 text-[11px] uppercase tracking-wide text-stone-500">{label}</div>
          </div>
        ))}
      </section>
    </div>
  );
};
