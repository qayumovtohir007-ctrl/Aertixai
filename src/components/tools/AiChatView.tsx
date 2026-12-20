import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  Square,
} from 'lucide-react';
import type { ChatMessage, Conversation, ResponseMode } from '../../types';
import { AertixLogo } from '../AertixLogo';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface AiChatViewProps {
  conversation: Conversation | null;
  isGenerating: boolean;
  responseMode: ResponseMode;
  sendOnEnter: boolean;
  errorBanner: { message: string; canSuggestDemo: boolean } | null;
  onSendMessage: (content: string) => void;
  onRegenerate: () => void;
  onStopGeneration: () => void;
  onNewChat: () => void;
  onSwitchToDemoMode: () => void;
}

export function AiChatView({
  conversation,
  isGenerating,
  responseMode,
  sendOnEnter,
  errorBanner,
  onSendMessage,
  onRegenerate,
  onStopGeneration,
  onNewChat,
  onSwitchToDemoMode,
}: AiChatViewProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const prevStateRef = useRef<{ convId: string | null; count: number }>({
    convId: conversation?.id || null,
    count: conversation?.messages.length || 0,
  });

  useEffect(() => {
    const convId = conversation?.id || null;
    const count = conversation?.messages.length || 0;
    const prev = prevStateRef.current;
    const isNewMessageInSameConv = prev.convId === convId && count > prev.count;
    if (isNewMessageInSameConv || isGenerating) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevStateRef.current = { convId, count };
  }, [conversation?.id, conversation?.messages.length, isGenerating]);

  const handleCopy = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isGenerating) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const messages = conversation?.messages || [];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)]">
      {/* Scrollable Thread */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 ? (
            <div className="py-16 text-center space-y-5">
              <div className="flex justify-center">
                <AertixLogo showWordmark={false} size="lg" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Start a new conversation
                </h2>
                <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
                  Ask complex engineering questions, draft strategy documents, or brainstorm ideas.
                  Threads persist locally in your browser.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                {[
                  'Outline a scalable DRF backend architecture',
                  'Write a TypeScript debounce hook',
                  'Draft a product roadmap memo',
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => onSendMessage(sample)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#7865FF]/50 text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-[#7865FF] dark:text-[#23C8E8]" />
                    {sample}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const isLastAssistant = !isUser && idx === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="mt-1 shrink-0">
                      <AertixLogo showWordmark={false} size="sm" />
                    </div>
                  )}
                  <div
                    className={`min-w-0 ${
                      isUser
                        ? 'max-w-[85%] rounded-2xl rounded-tr-sm px-4 py-3 bg-[#7865FF] text-white text-[15px] leading-relaxed'
                        : 'flex-1 max-w-[92%] space-y-2'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      <>
                        <div className="rounded-2xl rounded-tl-sm px-4 sm:px-5 py-4 bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                          <MarkdownRenderer content={msg.content} />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                          <span className="text-[11px] text-[var(--text-tertiary)]">
                            {msg.isDemo ? 'Simulated Demo Response' : msg.model || 'gemini-helium'}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                              aria-label="Copy message"
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                            </button>
                            {isLastAssistant && !isGenerating && (
                              <button
                                type="button"
                                onClick={onRegenerate}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                                aria-label="Regenerate response"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                <span>Regenerate</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isGenerating && (
            <div className="flex items-start gap-3.5">
              <div className="mt-1 shrink-0">
                <AertixLogo showWordmark={false} size="sm" />
              </div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[#7865FF] animate-bounce" />
                <span className="h-2 w-2 rounded-full bg-[#23C8E8] animate-bounce [animation-delay:120ms]" />
                <span className="h-2 w-2 rounded-full bg-[#7865FF] animate-bounce [animation-delay:240ms]" />
                <span className="ml-1 text-xs">
                  {responseMode === 'demo' ? 'Generating demo preview...' : 'Generating response...'}
                </span>
              </div>
            </div>
          )}

          {errorBanner && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-600 dark:text-rose-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <span>{errorBanner.message}</span>
              {errorBanner.canSuggestDemo && (
                <button
                  type="button"
                  onClick={onSwitchToDemoMode}
                  className="px-3 py-1.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Use Demo Mode
                </button>
              )}
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 sm:px-8 py-4 shrink-0">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] focus-within:border-[#7865FF] transition-colors p-3">
            <label htmlFor="chat-composer" className="sr-only">
              Message AERTIX AI
            </label>
            <textarea
              id="chat-composer"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (sendOnEnter && e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              rows={2}
              placeholder="Message AERTIX AI..."
              className="w-full resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none leading-relaxed"
            />
            <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
                <button
                  type="button"
                  onClick={onNewChat}
                  className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New thread
                </button>
                <span aria-hidden="true">·</span>
                <span>{responseMode === 'demo' ? 'Simulated Demo Mode' : 'Live API Mode'}</span>
              </div>

              {isGenerating ? (
                <button
                  type="button"
                  onClick={onStopGeneration}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Square className="h-3 w-3 fill-current" />
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Send</span>
                  <Send className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
