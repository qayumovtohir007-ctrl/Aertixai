import { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Loader2 } from 'lucide-react';
import type { ResponseMode } from '../../types';
import { aiService } from '../../services/aiService';

interface TranslatorViewProps {
  responseMode: ResponseMode;
  onSwitchToDemoMode: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

const LANGUAGES = [
  'English',
  'Spanish',
  'French',
  'German',
  'Uzbek',
  'Russian',
  'Arabic',
  'Japanese',
  'Korean',
  'Turkish',
  'Chinese (Simplified)',
];

const TONES = ['Professional', 'Concise', 'Conversational', 'Academic'];

export function TranslatorView({
  responseMode,
  onSwitchToDemoMode,
  onNotify,
}: TranslatorViewProps) {
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Spanish');
  const [tone, setTone] = useState('Professional');
  const [sourceText, setSourceText] = useState('One Intelligence. Unlimited Possibilities.');
  const [translatedText, setTranslatedText] = useState('');
  const [meta, setMeta] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<{ message: string; canSuggestDemo: boolean } | null>(null);

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    if (translatedText && !translatedText.startsWith('[Demo preview')) {
      setSourceText(translatedText.split('\n\n[Demo')[0]);
      setTranslatedText(sourceText);
    }
  };

  const handleTranslate = async () => {
    if (!sourceText.trim() || loading) return;
    setError(null);
    setLoading(true);
    try {
      const res = await aiService.translate(
        { text: sourceText.trim(), sourceLanguage: sourceLang, targetLanguage: targetLang, tone },
        responseMode,
      );
      setTranslatedText(res.translatedText);
      setMeta(res.isDemo ? 'Simulated Demo Translation' : res.model);
    } catch (err) {
      setError(aiService.formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      onNotify('Translation copied to clipboard.', 'success');
      setTimeout(() => setCopied(false), 1600);
    } catch {
      onNotify('Copy failed.', 'error');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
            Tool 04 · Multilingual
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Translator
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Translate copy, technical docs, and customer messages with tone control.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                tone === t
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Language Selector Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
        <div className="flex-1">
          <label htmlFor="trans-source" className="sr-only">Source language</label>
          <select
            id="trans-source"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center justify-center p-2.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[#7865FF]/15 text-[var(--text-primary)] transition-colors cursor-pointer self-center"
          aria-label="Swap source and target languages"
        >
          <ArrowLeftRight className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <label htmlFor="trans-target" className="sr-only">Target language</label>
          <select
            id="trans-target"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleTranslate}
          disabled={!sourceText.trim() || loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Translate
        </button>
      </div>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-600 dark:text-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>{error.message}</span>
          {error.canSuggestDemo && (
            <button
              type="button"
              onClick={onSwitchToDemoMode}
              className="px-3 py-1.5 rounded-lg bg-[#7865FF] text-white text-xs font-medium cursor-pointer"
            >
              Use Demo Mode
            </button>
          )}
        </div>
      )}

      {/* Split Input / Output */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between min-h-[280px]">
          <div className="space-y-2 flex-1 flex flex-col">
            <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
              <span>{sourceLang}</span>
              <span className="tabular-nums">{sourceText.length} chars</span>
            </div>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Enter text to translate..."
              aria-label="Source text"
              className="flex-1 w-full resize-none bg-transparent text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none leading-relaxed pt-2"
            />
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setSourceText('');
                setTranslatedText('');
              }}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Clear
            </button>
            <span className="text-xs text-[var(--text-tertiary)]">Tone: {tone}</span>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 flex flex-col justify-between min-h-[280px]">
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
              <span>{targetLang}{meta ? ` · ${meta}` : ''}</span>
              {translatedText && (
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Copy translation"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              )}
            </div>
            {loading ? (
              <div className="py-12 flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[#7865FF] dark:text-[#23C8E8]" />
                Translating to {targetLang}...
              </div>
            ) : translatedText ? (
              <p className="pt-2 text-base text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
                {translatedText}
              </p>
            ) : (
              <p className="pt-2 text-sm text-[var(--text-tertiary)]">
                Translation output will appear here.
              </p>
            )}
          </div>
          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span className="tabular-nums">{translatedText.length} chars</span>
            <span>{responseMode === 'demo' ? 'Demo Mode' : 'Live API'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
