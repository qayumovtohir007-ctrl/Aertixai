import { useRef, useState } from 'react';
import { Code2, Copy, Check, Loader2, Play, Square } from 'lucide-react';
import type { ResponseMode } from '../../types';
import { aiService } from '../../services/aiService';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface CodeAssistantViewProps {
  responseMode: ResponseMode;
  onSwitchToDemoMode: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

const LANGUAGES = [
  'TypeScript',
  'Python',
  'JavaScript',
  'SQL (PostgreSQL)',
  'Go',
  'Rust',
  'HTML / Tailwind',
  'Bash',
];

const MODES: Array<{ id: 'generate' | 'explain' | 'debug'; label: string; placeholder: string }> = [
  {
    id: 'generate',
    label: 'Generate',
    placeholder: 'Describe what to build, e.g., a Django REST Framework view with JWT permissions...',
  },
  {
    id: 'explain',
    label: 'Explain',
    placeholder: 'Paste a code snippet to receive a structured architectural explanation...',
  },
  {
    id: 'debug',
    label: 'Debug',
    placeholder: 'Paste buggy code or an error stack trace to inspect root cause and fix...',
  },
];

export function CodeAssistantView({
  responseMode,
  onSwitchToDemoMode,
  onNotify,
}: CodeAssistantViewProps) {
  const [language, setLanguage] = useState('TypeScript');
  const [mode, setMode] = useState<'generate' | 'explain' | 'debug'>('generate');
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [outputMeta, setOutputMeta] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; canSuggestDemo: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setError(null);
    setLoading(true);
    abortRef.current = new AbortController();
    try {
      const res = await aiService.runCodeAssistant(
        { language, mode, prompt: prompt.trim() },
        responseMode,
        abortRef.current.signal,
      );
      setOutput(res.content);
      setOutputMeta(res.isDemo ? 'Simulated Demo Response' : res.model);
    } catch (err) {
      const info = aiService.formatErrorMessage(err);
      setError(info);
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setLoading(false);
  };

  const handleCopyAll = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      onNotify('Code response copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Unable to copy output.', 'error');
    }
  };

  const activeModeObj = MODES.find((m) => m.id === mode) || MODES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
            Tool 02 · Engineering
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Code Assistant
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Generate production snippets, dissect unfamiliar modules, or diagnose runtime issues.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start sm:self-auto">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                mode === m.id
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Input Panel */}
        <form
          onSubmit={handleRun}
          className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4"
        >
          <div className="space-y-1.5">
            <label htmlFor="code-lang" className="block text-xs font-medium text-[var(--text-secondary)]">
              Programming language
            </label>
            <select
              id="code-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="code-prompt" className="block text-xs font-medium text-[var(--text-secondary)]">
              {activeModeObj.label} prompt or source snippet
            </label>
            <textarea
              id="code-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={9}
              placeholder={activeModeObj.placeholder}
              className="w-full p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] font-mono text-xs leading-6 text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] resize-y"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { label: 'DRF JWT View', lang: 'Python', text: 'Create a DRF APIView requiring authentication that forwards a validated prompt to a Gemini service module.' },
              { label: 'TS Abort Helper', lang: 'TypeScript', text: 'Write a fetch wrapper with timeoutMs and external AbortSignal support.' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setLanguage(preset.lang);
                  setPrompt(preset.text);
                  setMode('generate');
                }}
                className="px-2.5 py-1.5 rounded-md bg-[var(--bg-elevated)] hover:bg-[#7865FF]/15 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                Load: {preset.label}
              </button>
            ))}
          </div>

          <div className="pt-2 flex items-center gap-3">
            {loading ? (
              <button
                type="button"
                onClick={handleStop}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop
              </button>
            ) : (
              <button
                type="submit"
                disabled={!prompt.trim()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4" />
                Run {activeModeObj.label}
              </button>
            )}
          </div>
        </form>

        {/* Output Panel */}
        <div className="lg:col-span-7 min-w-0 p-5 sm:p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] min-h-[420px] flex flex-col">
          <div className="pb-3.5 mb-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Code2 className="h-4 w-4 text-[#7865FF] dark:text-[#23C8E8]" />
              <span>Output panel</span>
              {outputMeta && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{outputMeta}</span>
                </>
              )}
            </div>
            {output && (
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy all'}
              </button>
            )}
          </div>

          {error && (
            <div role="alert" className="mb-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-600 dark:text-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>{error.message}</span>
              {error.canSuggestDemo && (
                <button
                  type="button"
                  onClick={onSwitchToDemoMode}
                  className="px-3 py-1.5 rounded-lg bg-[#7865FF] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                >
                  Use Demo Mode
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-secondary)] py-16">
              <Loader2 className="h-6 w-6 animate-spin text-[#7865FF] dark:text-[#23C8E8]" />
              <span>Analyzing {language} request...</span>
            </div>
          ) : output ? (
            <MarkdownRenderer content={output} />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-16 px-4 space-y-2">
              <Code2 className="h-8 w-8 text-[var(--text-tertiary)] opacity-60" />
              <p className="text-sm font-medium text-[var(--text-primary)]">Ready for your prompt</p>
              <p className="text-xs text-[var(--text-secondary)] max-w-sm">
                Choose a language, select Generate, Explain, or Debug, and run to inspect formatted
                output with syntax highlighting and line numbers.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
