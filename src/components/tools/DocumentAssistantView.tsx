import { useRef, useState } from 'react';
import { FileText, Loader2, Send, Upload } from 'lucide-react';
import type { ResponseMode } from '../../types';
import { aiService } from '../../services/aiService';
import { SAMPLE_DOCUMENTS } from '../../services/demoData';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface DocumentAssistantViewProps {
  responseMode: ResponseMode;
  onSwitchToDemoMode: () => void;
  onNotify: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

interface LoadedDoc {
  title: string;
  size: string;
  content: string;
  note?: string;
}

export function DocumentAssistantView({
  responseMode,
  onSwitchToDemoMode,
  onNotify,
}: DocumentAssistantViewProps) {
  const [selectedDoc, setSelectedDoc] = useState<LoadedDoc>({
    title: SAMPLE_DOCUMENTS[0].title,
    size: SAMPLE_DOCUMENTS[0].size,
    content: SAMPLE_DOCUMENTS[0].content,
  });
  const [activeTab, setActiveTab] = useState<'summarize' | 'qa'>('summarize');
  const [question, setQuestion] = useState('');
  const [summaryOutput, setSummaryOutput] = useState('');
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string; meta: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ message: string; canSuggestDemo: boolean } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const sizeLabel = `${Math.max(1, Math.round(file.size / 1024))} KB`;

    if (ext === 'txt' || ext === 'md' || ext === 'csv' || file.type.startsWith('text/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedDoc({
          title: file.name,
          size: sizeLabel,
          content: String(reader.result || ''),
        });
        setSummaryOutput('');
        setQaHistory([]);
        onNotify(`Loaded ${file.name} locally.`, 'success');
      };
      reader.readAsText(file);
    } else {
      // Binary PDF/DOCX parsing requires backend extraction (planned for Django/Celery pipeline).
      setSelectedDoc({
        title: file.name,
        size: sizeLabel,
        content: `[Binary ${ext.toUpperCase()} preview queued for server-side extraction]\n\nFile name: ${file.name}\nFile size: ${sizeLabel}\n\nIn this browser-only demo, text extraction runs automatically for TXT/Markdown files. Binary PDF and DOCX OCR/parsing connects to the backend document worker in production.`,
        note: 'PDF/DOCX text extraction runs server-side in production Django deployment.',
      });
      setSummaryOutput('');
      setQaHistory([]);
      onNotify(`Attached ${file.name} (metadata preview).`, 'info');
    }
  };

  const handleSummarize = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await aiService.analyzeDocument(
        {
          documentTitle: selectedDoc.title,
          documentText: selectedDoc.content,
          task: 'summarize',
        },
        responseMode,
      );
      setSummaryOutput(res.content);
    } catch (err) {
      setError(aiService.formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || loading) return;
    const currentQ = question.trim();
    setError(null);
    setLoading(true);
    try {
      const res = await aiService.analyzeDocument(
        {
          documentTitle: selectedDoc.title,
          documentText: selectedDoc.content,
          task: 'qa',
          question: currentQ,
        },
        responseMode,
      );
      setQaHistory((prev) => [
        ...prev,
        { q: currentQ, a: res.content, meta: res.isDemo ? 'Demo Preview' : res.model },
      ]);
      setQuestion('');
    } catch (err) {
      setError(aiService.formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
          Tool 05 · Knowledge Base
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Document Assistant
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Upload PDF, DOCX, or text specs to inspect previews, generate executive summaries, and ask grounded questions.
        </p>
      </div>

      {/* Upload & Sample Selector Bar */}
      <div className="grid md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt,.md"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-full flex items-center justify-center gap-3 p-4 rounded-xl border border-dashed border-[var(--border-subtle)] hover:border-[#7865FF] bg-[var(--bg-card)] text-sm text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#7865FF] dark:text-[#23C8E8]" />
            <span>Upload PDF, DOCX, or TXT</span>
          </button>
        </div>

        <div className="md:col-span-7 flex flex-wrap items-center gap-2.5">
          {SAMPLE_DOCUMENTS.map((doc) => {
            const active = selectedDoc.title === doc.title;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => {
                  setSelectedDoc({ title: doc.title, size: doc.size, content: doc.content });
                  setSummaryOutput('');
                  setQaHistory([]);
                }}
                className={`flex-1 min-w-[200px] flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#7865FF]/12 border-[#7865FF] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileText className="h-4 w-4 shrink-0 text-[#7865FF] dark:text-[#23C8E8]" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{doc.title}</p>
                  <p className="text-[11px] text-[var(--text-tertiary)]">
                    Sample · {doc.size} · {doc.pages} pages
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Document Preview */}
        <div className="lg:col-span-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {selectedDoc.title}
              </h2>
              <p className="text-xs text-[var(--text-tertiary)]">
                Document preview · {selectedDoc.size}
              </p>
            </div>
          </div>
          {selectedDoc.note && (
            <p className="text-xs text-amber-600 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg">
              {selectedDoc.note}
            </p>
          )}
          <div className="max-h-[420px] overflow-y-auto pr-2">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedDoc.content}
            </pre>
          </div>
        </div>

        {/* Summary / Q&A Panel */}
        <div className="lg:col-span-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4 min-h-[460px] flex flex-col">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setActiveTab('summarize')}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'summarize'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Summarize
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('qa')}
              className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeTab === 'qa'
                  ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Question Answering
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
              <span>{error.message}</span>
              {error.canSuggestDemo && (
                <button
                  type="button"
                  onClick={onSwitchToDemoMode}
                  className="px-2.5 py-1 rounded bg-[#7865FF] text-white text-xs cursor-pointer shrink-0"
                >
                  Demo Mode
                </button>
              )}
            </div>
          )}

          {activeTab === 'summarize' ? (
            <div className="flex-1 flex flex-col gap-4">
              <button
                type="button"
                onClick={handleSummarize}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Generate Summary
              </button>
              <div className="flex-1">
                {summaryOutput ? (
                  <MarkdownRenderer content={summaryOutput} />
                ) : (
                  <p className="text-sm text-[var(--text-tertiary)] pt-4 text-center">
                    Generate a structured executive summary of {selectedDoc.title}.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="flex-1 space-y-4 max-h-[320px] overflow-y-auto pr-1">
                {qaHistory.length === 0 ? (
                  <p className="text-sm text-[var(--text-tertiary)] pt-8 text-center">
                    Ask a question about {selectedDoc.title}.
                  </p>
                ) : (
                  qaHistory.map((item, idx) => (
                    <div key={idx} className="space-y-2 pb-4 border-b border-[var(--border-subtle)] last:border-b-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{item.q}</p>
                      <MarkdownRenderer content={item.a} />
                      <p className="text-[11px] text-[var(--text-tertiary)]">{item.meta}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleAsk} className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about deadlines, risks, or specs..."
                  className="flex-1 px-3.5 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF]"
                />
                <button
                  type="submit"
                  disabled={!question.trim() || loading}
                  className="inline-flex items-center justify-center p-2.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white cursor-pointer"
                  aria-label="Submit document question"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
