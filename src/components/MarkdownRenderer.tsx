import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { parseMarkdownBlocks } from '../utils/chatLogic';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.86em] px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[#7865FF] dark:text-[#23C8E8] border border-[var(--border-subtle)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-[var(--text-primary)] opacity-90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const lines = code.split('\n');

  const colorizeLine = (line: string) => {
    const trimmed = line.trimStart();
    if (trimmed.startsWith('//') || trimmed.startsWith('#')) {
      return <span className="text-[#6E7C99] italic">{line}</span>;
    }
    const tokens = line.split(
      /(\b(?:import|export|from|const|let|var|function|async|await|return|if|else|try|catch|throw|new|interface|type|class|def|for|while|in|true|false|null|undefined|Promise)\b|"[^"]*"|'[^']*'|`[^`]*`)/g,
    );
    return tokens.map((tok, idx) => {
      if (
        /^(import|export|from|const|let|var|function|async|await|return|if|else|try|catch|throw|new|interface|type|class|def|for|while|in)$/.test(
          tok,
        )
      ) {
        return (
          <span key={idx} className="text-[#9E8FFF]">
            {tok}
          </span>
        );
      }
      if (/^(true|false|null|undefined|Promise)$/.test(tok)) {
        return (
          <span key={idx} className="text-[#F5B971]">
            {tok}
          </span>
        );
      }
      if (
        (tok.startsWith('"') && tok.endsWith('"')) ||
        (tok.startsWith("'") && tok.endsWith("'")) ||
        (tok.startsWith('`') && tok.endsWith('`'))
      ) {
        return (
          <span key={idx} className="text-[#5CD6C4]">
            {tok}
          </span>
        );
      }
      return <span key={idx}>{tok}</span>;
    });
  };

  return (
    <div className="my-3 w-full min-w-0 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#0C101D] text-[#E6ECFF]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-[#12182A]">
        <span className="font-mono text-xs text-[#929BB2]">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs text-[#C7D0E8] hover:text-white transition-colors px-2 py-1 rounded-md hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
          aria-label={`Copy ${language || 'code'} block`}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#23C8E8]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="font-mono text-[13px] leading-6">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex gap-4">
                <span className="select-none text-[#4C5875] w-6 text-right shrink-0 tabular-nums">
                  {i + 1}
                </span>
                <span className="whitespace-pre">{colorizeLine(line)}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}

export function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className={`space-y-3 text-[15px] leading-7 text-[var(--text-primary)] ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === 'code') {
          return <CodeBlock key={bIdx} code={block.content} language={block.language || 'text'} />;
        }

        const lines = block.content.split('\n');
        return (
          <div key={bIdx} className="space-y-2">
            {lines.map((rawLine, lIdx) => {
              const line = rawLine.trim();
              if (!line) return null;

              if (line.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="font-display text-base font-semibold text-[var(--text-primary)] pt-2">
                    {renderInlineFormatting(line.slice(4))}
                  </h4>
                );
              }
              if (line.startsWith('## ')) {
                return (
                  <h3 key={lIdx} className="font-display text-lg font-semibold text-[var(--text-primary)] pt-2">
                    {renderInlineFormatting(line.slice(3))}
                  </h3>
                );
              }
              if (line.startsWith('> ')) {
                return (
                  <blockquote
                    key={lIdx}
                    className="px-4 py-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] italic text-sm"
                  >
                    {renderInlineFormatting(line.slice(2))}
                  </blockquote>
                );
              }
              if (/^[-*]\s+/.test(line)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#7865FF] dark:bg-[#23C8E8] shrink-0" aria-hidden="true" />
                    <span className="text-[var(--text-primary)]/95">
                      {renderInlineFormatting(line.replace(/^[-*]\s+/, ''))}
                    </span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(line)) {
                const match = line.match(/^(\d+\.)\s+(.*)$/);
                return (
                  <div key={lIdx} className="flex items-start gap-2.5 pl-1">
                    <span className="font-mono text-xs mt-1 text-[#7865FF] dark:text-[#23C8E8] shrink-0 tabular-nums">
                      {match?.[1]}
                    </span>
                    <span className="text-[var(--text-primary)]/95">
                      {renderInlineFormatting(match?.[2] || line)}
                    </span>
                  </div>
                );
              }

              return (
                <p key={lIdx} className="text-[var(--text-primary)]/95">
                  {renderInlineFormatting(rawLine)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
