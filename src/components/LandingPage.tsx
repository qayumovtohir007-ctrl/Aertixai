import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Code2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  Menu,
  MessageSquare,
  Moon,
  Send,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode, WorkspaceView } from '../types';
import { ASSET_PATHS } from '../services/demoData';
import { AertixLogo } from './AertixLogo';
import { ImageWithFallback } from './ImageWithFallback';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onEnterDemoWorkspace: (tool?: WorkspaceView) => void;
}

const PREVIEW_SCENES = [
  {
    id: 'chat',
    label: 'AI Chat',
    prompt: 'Summarize our Q1 backend migration milestones for the engineering review.',
    reply:
      'Migration is split into 3 phases: (1) Django 5 + PostgreSQL schema provisioning, (2) SimpleJWT auth rotation behind HTTP-only cookies, and (3) streaming SSE proxy parity for all six workspace tools.',
    meta: 'Demo preview · 0.8s simulated',
  },
  {
    id: 'code',
    label: 'Code',
    prompt: 'Generate a DRF permission class allowing workspace owners and admins.',
    reply:
      'class IsWorkspaceAdmin(BasePermission):\n  def has_permission(self, req, view):\n    return req.user.role in {"Owner", "Admin"}',
    meta: 'Demo preview · Python / DRF',
  },
  {
    id: 'translate',
    label: 'Translate',
    prompt: 'Translate "One Intelligence. Unlimited Possibilities." into Spanish.',
    reply: 'Una inteligencia. Posibilidades ilimitadas.',
    meta: 'Demo preview · English → Spanish',
  },
];

const TOOLS_LIST: Array<{
  id: WorkspaceView;
  num: string;
  name: string;
  description: string;
  icon: typeof MessageSquare;
  span?: string;
}> = [
  {
    id: 'chat',
    num: '01',
    name: 'AI Chat Workspace',
    description:
      'Multi-turn conversational workspace with Markdown formatting, syntax-highlighted code blocks, regeneration, search, and local thread persistence.',
    icon: MessageSquare,
    span: 'md:col-span-2',
  },
  {
    id: 'code',
    num: '02',
    name: 'Code Assistant',
    description:
      'Generate, explain, and debug across TypeScript, Python, SQL, Rust, Go, and more inside a focused split-pane output panel.',
    icon: Code2,
  },
  {
    id: 'image',
    num: '03',
    name: 'Image Studio',
    description:
      'Prompt composer with style and aspect controls, curated studio gallery, and explicit provider connection transparency.',
    icon: ImageIcon,
  },
  {
    id: 'translator',
    num: '04',
    name: 'Translator',
    description:
      'Context-aware multilingual translation with language swap, tone presets, instant copy, and clean side-by-side comparison.',
    icon: Languages,
  },
  {
    id: 'document',
    num: '05',
    name: 'Document Assistant',
    description:
      'Inspect PDF, DOCX, and text specifications alongside structured executive summaries and grounded question answering.',
    icon: FileText,
  },
  {
    id: 'education',
    num: '06',
    name: 'Education Assistant',
    description:
      'Adaptive explanations by subject and difficulty level, paired with interactive practice quizzes and immediate answer rationales.',
    icon: GraduationCap,
  },
];

const DEMO_STATS = [
  { value: '6', label: 'Unified AI tools in one workspace', context: 'Single sidebar navigation' },
  { value: '12+', label: 'Supported programming languages', context: 'Code Assistant mode' },
  { value: '42%', label: 'Target workflow consolidation', context: 'Demo benchmark estimate' },
  { value: '100%', label: 'Service-layer decoupled API', context: 'Ready for Django REST + JWT' },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onOpenAuth,
  onEnterDemoWorkspace,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActivePreview((prev) => (prev + 1) % PREVIEW_SCENES.length);
    }, 5200);
    return () => clearInterval(id);
  }, []);

  const currentScene = PREVIEW_SCENES[activePreview];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
      {/* 3-Zone Top Navigation Contract */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/88 aertix-glass">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#7865FF] rounded-md">
            <AertixLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]">
            <a href="#tools" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Tools
            </a>
            <a href="#platform" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Platform
            </a>
            <a href="#workflow" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#metrics" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Demo Stats
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg bg-[#7865FF] hover:bg-[#6752F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-4 flex flex-col gap-3">
            <a href="#tools" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-[var(--text-primary)]">
              Tools
            </a>
            <a href="#platform" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-[var(--text-primary)]">
              Platform
            </a>
            <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-[var(--text-primary)]">
              How It Works
            </a>
            <a href="#metrics" onClick={() => setMobileMenuOpen(false)} className="py-2 text-sm text-[var(--text-primary)]">
              Demo Stats
            </a>
            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="flex-1 py-2.5 px-4 text-sm font-medium text-white rounded-lg bg-[#7865FF] hover:bg-[#6752F5] cursor-pointer"
              >
                Get Started
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="p-2.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] cursor-pointer"
                aria-label="Switch theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="relative pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-40 dark:opacity-55"
          style={{
            background:
              'radial-gradient(60% 55% at 50% 0%, rgba(120,101,255,0.28) 0%, rgba(35,200,232,0.12) 45%, transparent 100%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-stretch">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-medium tracking-wide text-[#7865FF] dark:text-[#23C8E8] mb-5">
                Universal AI Workspace · Interactive SaaS Demo
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[var(--text-primary)] leading-[1.06] max-w-xl"
                style={{ fontSize: 'clamp(2.5rem, 4.4vw, 4rem)', textWrap: 'balance' }}
              >
                One Intelligence. Unlimited Possibilities.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-lg">
                Bring conversational AI, code engineering, visual prompt workflows, translation,
                document analysis, and adaptive learning into one calm, role-ready workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onEnterDemoWorkspace('home')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Open Live Workspace
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a
                  href="#tools"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Tools
                </a>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex items-center gap-2 px-3.5 py-3 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  aria-label="Toggle light and dark theme"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span className="text-xs font-medium">{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-secondary)]">
                <span>6 integrated AI tools</span>
                <span aria-hidden="true">·</span>
                <span>Django REST + JWT ready</span>
                <span aria-hidden="true">·</span>
                <span>Local demo persistence</span>
              </div>
            </motion.div>

            {/* Right Animated Preview Column */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6 flex flex-col rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl shadow-black/20"
            >
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-[var(--border-subtle)]">
                <ImageWithFallback
                  src={ASSET_PATHS.heroStage}
                  alt="Translucent obsidian glass prisms refracting indigo and cyan light"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B14]/85 via-[#090B14]/25 to-transparent" />
                <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-white/90">
                    Interactive workspace preview
                  </span>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-black/45 aertix-glass border border-white/10">
                    {PREVIEW_SCENES.map((scene, idx) => (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => setActivePreview(idx)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          activePreview === idx
                            ? 'bg-[#7865FF] text-white'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {scene.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                <motion.div
                  key={currentScene.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="flex justify-end">
                    <div className="max-w-[88%] rounded-xl rounded-tr-sm px-4 py-2.5 bg-[#7865FF]/15 border border-[#7865FF]/25 text-sm text-[var(--text-primary)]">
                      {currentScene.prompt}
                    </div>
                  </div>
                  <div className="flex justify-start">
                    <div className="max-w-[92%] rounded-xl rounded-tl-sm px-4 py-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)]">
                      {currentScene.id === 'code' ? (
                        <pre className="font-mono text-xs leading-relaxed text-[#23C8E8] overflow-x-auto">
                          <code>{currentScene.reply}</code>
                        </pre>
                      ) : (
                        <p className="leading-relaxed">{currentScene.reply}</p>
                      )}
                      <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                        {currentScene.meta}
                      </p>
                    </div>
                  </div>
                </motion.div>

                <button
                  type="button"
                  onClick={() => onEnterDemoWorkspace(currentScene.id as WorkspaceView)}
                  className="w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#7865FF]/50 transition-colors cursor-pointer"
                >
                  <span>Try {currentScene.label} in the full workspace...</span>
                  <Send className="h-4 w-4 text-[#7865FF] dark:text-[#23C8E8]" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* AI Tools Showcase — Asymmetric Bento Grid */}
      <section id="tools" className="py-20 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-3">
              Six specialized interfaces
            </p>
            <h2
              className="font-display font-bold tracking-tight text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            >
              Every core AI workflow under one roof
            </h2>
            <p className="mt-3 text-[var(--text-secondary)] leading-relaxed">
              Launch any tool directly from the showcase to inspect its interactive controls, output
              formatting, and state persistence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TOOLS_LIST.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onEnterDemoWorkspace(tool.id)}
                  className={`group text-left p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#7865FF]/55 transition-all duration-200 flex flex-col justify-between gap-6 cursor-pointer ${tool.span || ''}`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="inline-flex items-center justify-center h-10 w-10 rounded-xl bg-[#7865FF]/12 text-[#7865FF] dark:text-[#23C8E8]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                        {tool.num}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] group-hover:text-[#7865FF] dark:group-hover:text-[#23C8E8] transition-colors">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-primary)] group-hover:gap-2.5 transition-all">
                    Open tool
                    <ArrowRight className="h-3.5 w-3.5 text-[#7865FF] dark:text-[#23C8E8]" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Platform Architecture Features */}
      <section id="platform" className="py-20 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-3">
                  Built for real production teams
                </p>
                <h2
                  className="font-display font-bold tracking-tight text-[var(--text-primary)]"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', textWrap: 'balance' }}
                >
                  Engineered for future Django REST migration
                </h2>
              </div>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                Frontend screens never talk directly to AI SDKs or secret credentials. A single
                service adapter isolates transport, JWT Bearer headers, and error normalization.
              </p>

              <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                {[
                  {
                    title: 'Centralized API Gateway Layer',
                    detail: 'Swap EXPRESS proxy routes for Python, Django REST Framework, and PostgreSQL using one environment variable.',
                  },
                  {
                    title: 'Honest Demo & Live Modes',
                    detail: 'Simulated outputs are always explicitly labeled so stakeholders never mistake preview state for live generation.',
                  },
                  {
                    title: 'Role-Ready Admin Console',
                    detail: 'Inspect seeded usage charts, filter accounts by role or status, and review provider connectivity status.',
                  },
                ].map((item) => (
                  <div key={item.title} className="py-4">
                    <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-card)]">
                <ImageWithFallback
                  src={ASSET_PATHS.galleryDesk}
                  alt="Minimalist studio workstation desk in deep navy interior"
                  className="w-full h-64 sm:h-72 object-cover"
                />
              </div>
              <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <p className="font-mono text-xs text-[#7865FF] dark:text-[#23C8E8]">VITE_API_BASE_URL</p>
                <p className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
                  Drop-in DRF endpoint contract
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Pre-mapped paths for JWT auth, conversations, AI tools, and analytics.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                <p className="font-mono text-xs text-[#23C8E8]">server.ts · /api/ai/*</p>
                <p className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
                  Server-side secret isolation
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Provider credentials stay exclusively on the backend process.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="py-20 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-3">
              How it works
            </p>
            <h2
              className="font-display font-bold tracking-tight text-[var(--text-primary)]"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)' }}
            >
              Three steps from prompt to deliverable
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01. Enter the workspace',
                body: 'Sign in with the local demo flow or jump straight into the workspace with pre-seeded threads and sample documents.',
              },
              {
                step: '02. Select your specialized tool',
                body: 'Move fluidly between AI Chat, Code Assistant, Image Studio, Translator, Document Assistant, and Education Tutor.',
              },
              {
                step: '03. Review, copy, and govern',
                body: 'Persist threads locally, copy syntax-highlighted code blocks, and track clearly labeled demo analytics inside the Admin Console.',
              },
            ].map((item) => (
              <div key={item.step} className="pt-6 border-t border-[var(--border-subtle)]">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {item.step}
                </h3>
                <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Statistics Section */}
      <section id="metrics" className="py-20 border-t border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-2">
                Demo statistics · illustrative figures
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Platform scope at a glance
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onEnterDemoWorkspace('admin')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#7865FF] dark:text-[#23C8E8] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Inspect Admin Console
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {DEMO_STATS.map((stat) => (
              <div
                key={stat.label}
                className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
              >
                <p className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">{stat.label}</p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">{stat.context}</p>
              </div>
            ))}
          </div>

          {/* Closing Conversion Banner */}
          <div className="mt-16 p-8 sm:p-12 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Explore the full AERTIX AI workspace
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)]">
                Try live interactions, inspect the six AI tools, review demo authentication, and
                preview the executive admin console.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="px-5 py-3 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign In (Demo)
              </button>
              <button
                type="button"
                onClick={() => onEnterDemoWorkspace('home')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Launch Workspace
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-subtle)] py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <AertixLogo size="sm" />
            <p className="text-xs text-[var(--text-secondary)]">
              Interactive client presentation · Demo data and local authentication are labeled throughout.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[var(--text-secondary)]">
            <a href="#tools" className="hover:text-[var(--text-primary)] transition-colors">Tools</a>
            <a href="#platform" className="hover:text-[var(--text-primary)] transition-colors">Architecture</a>
            <button
              type="button"
              onClick={() => onEnterDemoWorkspace('admin')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Admin Console
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Demo Sign In
            </button>
            <span>© 2026 AERTIX AI</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
