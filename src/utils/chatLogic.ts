import type { AdminUserRecord, Conversation, ChatMessage } from '../types';

export interface ParsedSegment {
  type: 'text' | 'code';
  content: string;
  language?: string;
}

/**
 * Generates a concise conversation title from the first user prompt.
 */
export function deriveConversationTitle(prompt: string): string {
  const cleaned = prompt.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'New Conversation';
  if (cleaned.length <= 44) return cleaned;
  return `${cleaned.slice(0, 41).trimEnd()}...`;
}

/**
 * Splits a Markdown string into plain text and fenced code blocks
 * for safe React rendering without dangerouslySetInnerHTML.
 */
export function parseMarkdownBlocks(input: string): ParsedSegment[] {
  const segments: ParsedSegment[] = [];
  const regex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: input.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      language: match[1] || 'text',
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({
      type: 'text',
      content: input.slice(lastIndex),
    });
  }

  return segments.length > 0 ? segments : [{ type: 'text', content: input }];
}

export function createConversation(
  title: string,
  tool: Conversation['tool'] = 'chat',
  initialMessage?: ChatMessage,
): Conversation {
  const now = new Date().toISOString();
  return {
    id: `conv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: deriveConversationTitle(title),
    tool,
    messages: initialMessage ? [initialMessage] : [],
    createdAt: now,
    updatedAt: now,
  };
}

export function renameConversationById(
  conversations: Conversation[],
  id: string,
  nextTitle: string,
): Conversation[] {
  const trimmed = nextTitle.trim();
  if (!trimmed) return conversations;
  return conversations.map((c) =>
    c.id === id ? { ...c, title: trimmed, updatedAt: new Date().toISOString() } : c,
  );
}

export function deleteConversationById(
  conversations: Conversation[],
  id: string,
): Conversation[] {
  return conversations.filter((c) => c.id !== id);
}

export function filterConversations(
  conversations: Conversation[],
  query: string,
): Conversation[] {
  const q = query.trim().toLowerCase();
  if (!q) return conversations;
  return conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q)),
  );
}

export function filterAdminUsers(
  users: AdminUserRecord[],
  query: string,
  roleFilter: string,
  statusFilter: string,
): AdminUserRecord[] {
  const q = query.trim().toLowerCase();
  return users.filter((u) => {
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.plan.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
    return matchesQuery && matchesRole && matchesStatus;
  });
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export function calculateQuizScore(
  correctIndices: number[],
  answers: Record<number, number>,
): { correct: number; total: number; percentage: number } {
  const total = correctIndices.length;
  if (total === 0) return { correct: 0, total: 0, percentage: 0 };
  let correct = 0;
  correctIndices.forEach((expected, idx) => {
    if (answers[idx] === expected) correct += 1;
  });
  return {
    correct,
    total,
    percentage: Math.round((correct / total) * 100),
  };
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
