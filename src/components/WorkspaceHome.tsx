import { useState } from 'react';
import {
  ArrowRight,
  Code2,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  MessageSquare,
  Send,
} from 'lucide-react';
import type { Conversation, DemoUser, WorkspaceView } from '../types';
import { formatRelativeTime } from '../utils/chatLogic';

interface WorkspaceHomeProps {
  user: DemoUser;
  conversations: Conversation[];
  onStartPrompt: (prompt: string) => void;
  onSelectView: (view: WorkspaceView) => void;
  onOpenConversation: (id: string) => void;
}

const SUGGESTED_PROMPTS = [
  {
    title: 'Design a Django REST API',
    prompt: 'Design a clean Django REST Framework architecture with JWT authentication and PostgreSQL for AERTIX AI.',
  },
  {
    title: 'Write a TypeScript retry helper',
    prompt: 'Write a clean async retry helper with exponential backoff and AbortSignal support in TypeScript.',
  },
  {
    title: 'Executive product summary',
    prompt: 'Draft a concise launch announcement for a unified SaaS workspace combining six AI tools.',
  },
  {
    title: 'Explain REST vs GraphQL',
    prompt: 'Compare REST APIs and GraphQL for a multi-tenant enterprise SaaS platform in simple terms.',
  },
];

const SHORTCUTS: Array<{ id: WorkspaceView; label: string; detail: string; icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'AI Chat', detail: 'Multi-turn workspace', icon: MessageSquare },
  { id: 'code', label: 'Code Assistant', detail: 'Generate, explain, debug', icon: Code2 },
  { id: 'image', label: 'Image Studio', detail: 'Prompts & gallery', icon: ImageIcon },
  { id: 'translator', label: 'Translator', detail: 'Swap & tone presets', icon: Languages },
  { id: 'document', label: 'Document Assistant', detail: 'Summary & Q&A', icon: FileText },
  { id: 'education', label: 'Education Tutor', detail: 'Lessons & practice', icon: GraduationCap },
];

export function WorkspaceHome({
  user,
  conversations,
  onStartPrompt,
  onSelectView,
  onOpenConversation,
}: WorkspaceHomeProps) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onStartPrompt(prompt.trim());
    setPrompt('');
  };

  const firstName = user.name.split(' ')[0] || 'there';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-12">
      {/* Welcome & Main Prompt */}
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8]">
            AERTIX AI Workspace · {user.plan}
          </p>
          <h1
            className="font-display font-bold tracking-tight text-[var(--text-primary)]"
            style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', textWrap: 'balance' }}
          >
            Welcome back, {firstName}. What are we building today?
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] focus-within:border-[#7865FF] transition-colors p-3 sm:p-4 shadow-lg shadow-black/5 dark:shadow-black/20"
        >
          <label htmlFor="home-prompt-input" className="sr-only">
            Ask AERTIX AI anything
          </label>
          <textarea
            id="home-prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (prompt.trim()) {
                  onStartPrompt(prompt.trim());
                  setPrompt('');
                }
              }
            }}
            rows={3}
            placeholder="Ask a question, draft an email, review code, or start planning..."
            className="w-full resize-none bg-transparent text-sm sm:text-base text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none leading-relaxed"
          />
          <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-tertiary)]">
              Enter to send · Shift+Enter for new line
            </span>
            <button
              type="submit"
              disabled={!prompt.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Send Prompt</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>

        {/* Suggested Prompts */}
        <div className="grid sm:grid-cols-2 gap-3">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onStartPrompt(item.prompt)}
              className="group text-left p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#7865FF]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">{item.title}</p>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-tertiary)] group-hover:text-[#7865FF] dark:group-hover:text-[#23C8E8] transition-colors shrink-0" />
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">{item.prompt}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tool Shortcuts */}
      <div className="space-y-4">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          AI tool shortcuts
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {SHORTCUTS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectView(tool.id)}
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#7865FF]/50 transition-colors text-left cursor-pointer"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#7865FF]/12 text-[#7865FF] dark:text-[#23C8E8] shrink-0">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{tool.label}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate">{tool.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Conversations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Recent conversations
          </h2>
          <span className="text-xs text-[var(--text-tertiary)] tabular-nums">
            {conversations.length} saved locally
          </span>
        </div>
        {conversations.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-[var(--border-subtle)] text-center space-y-2">
            <p className="text-sm font-medium text-[var(--text-primary)]">No conversations yet</p>
            <p className="text-xs text-[var(--text-secondary)]">
              Send your first prompt above to start a persistent chat thread.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
            {conversations.slice(0, 5).map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => onOpenConversation(conv.id)}
                className="w-full flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-[var(--bg-elevated)] transition-colors text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{conv.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {conv.messages.length} messages · {conv.tool}
                  </p>
                </div>
                <span className="text-xs text-[var(--text-tertiary)] shrink-0 tabular-nums">
                  {formatRelativeTime(conv.updatedAt)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
