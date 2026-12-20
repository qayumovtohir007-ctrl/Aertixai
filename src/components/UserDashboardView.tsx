import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Moon, Sun, Trash2 } from 'lucide-react';
import type {
  Conversation,
  DemoUser,
  ResponseMode,
  ThemeMode,
  UserPreferences,
} from '../types';
import { TOOL_DISTRIBUTION_DATA } from '../services/demoData';
import { formatRelativeTime } from '../utils/chatLogic';
import { ImageWithFallback } from './ImageWithFallback';

interface UserDashboardViewProps {
  mode: 'profile' | 'settings';
  user: DemoUser;
  conversations: Conversation[];
  theme: ThemeMode;
  responseMode: ResponseMode;
  preferences: UserPreferences;
  onToggleTheme: () => void;
  onChangeResponseMode: (mode: ResponseMode) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onExportConversations: () => void;
  onClearConversations: () => void;
  onOpenConversation: (id: string) => void;
}

export function UserDashboardView({
  mode,
  user,
  conversations,
  theme,
  responseMode,
  preferences,
  onToggleTheme,
  onChangeResponseMode,
  onUpdatePreferences,
  onExportConversations,
  onClearConversations,
  onOpenConversation,
}: UserDashboardViewProps) {
  const totalMessages = conversations.reduce((sum, c) => sum + c.messages.length, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
            {mode === 'profile' ? 'User Dashboard · Demo Statistics' : 'Workspace Settings'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            {mode === 'profile' ? 'Profile & Usage' : 'Preferences & Appearance'}
          </h1>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-start sm:items-center gap-5 justify-between">
        <div className="flex items-center gap-4">
          <ImageWithFallback
            src={user.avatarUrl}
            alt={user.name}
            className="h-16 w-16 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
          />
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">{user.name}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{user.email}</p>
            <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
              {user.role} · {user.plan} · Local demo account
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onExportConversations}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" />
          Export Chats (JSON)
        </button>
      </div>

      {mode === 'profile' ? (
        <>
          {/* KPI Summary */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Saved conversations', value: String(conversations.length), note: 'Local browser' },
              { label: 'Total messages', value: String(totalMessages), note: 'Current session store' },
              { label: 'Prompts (30d demo)', value: '1,248', note: 'Demo metric' },
              { label: 'Active AI tools', value: '6', note: 'Unified workspace' },
            ].map((item) => (
              <div
                key={item.label}
                className="p-5 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]"
              >
                <p className="text-xs text-[var(--text-secondary)]">{item.label}</p>
                <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                  {item.value}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">{item.note}</p>
              </div>
            ))}
          </div>

          {/* Tool Usage Chart */}
          <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                AI tool usage breakdown (Demo data)
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Illustrative monthly distribution across the six AERTIX AI workspace tools.
              </p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={TOOL_DISTRIBUTION_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(146,155,178,0.16)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#929BB2', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#151C2E',
                      border: '1px solid rgba(245,246,255,0.12)',
                      borderRadius: '10px',
                      color: '#F5F6FF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="requests" fill="#7865FF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Recent conversation activity
              </h3>
            </div>
            {conversations.length === 0 ? (
              <p className="p-6 text-sm text-[var(--text-secondary)]">No conversations recorded yet.</p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {conversations.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOpenConversation(c.id)}
                    className="w-full px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-[var(--bg-elevated)] transition-colors text-left cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{c.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {c.tool} · {c.messages.length} messages
                      </p>
                    </div>
                    <span className="text-xs text-[var(--text-tertiary)] tabular-nums shrink-0">
                      {formatRelativeTime(c.updatedAt)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="divide-y divide-[var(--border-subtle)] rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          {/* Theme */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Switch between deep navy dark mode and clean daylight workspace.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm font-medium text-[var(--text-primary)] hover:border-[#7865FF] transition-colors cursor-pointer self-start sm:self-auto"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[#7865FF]" />}
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </button>
          </div>

          {/* Response Mode */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">AI response mode</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Choose Live API (server proxy using GEMINI_API_KEY) or clearly labeled Simulated Demo Mode.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onChangeResponseMode('auto')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  responseMode === 'auto'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Live API
              </button>
              <button
                type="button"
                onClick={() => onChangeResponseMode('demo')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  responseMode === 'demo'
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Demo Mode
              </button>
            </div>
          </div>

          {/* Language */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Interface language</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Saved locally for future localization via Django i18n.
              </p>
            </div>
            <select
              value={preferences.language}
              onChange={(e) => onUpdatePreferences({ language: e.target.value })}
              aria-label="Interface language"
              className="px-3.5 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF] self-start sm:self-auto"
            >
              <option value="English">English</option>
              <option value="Spanish">Español (planned)</option>
              <option value="French">Français (planned)</option>
              <option value="German">Deutsch (planned)</option>
              <option value="Uzbek">Oʻzbekcha (planned)</option>
            </select>
          </div>

          {/* Enter to send */}
          <div className="p-6 flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Send message on Enter</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Disable if you prefer Shift+Enter or clicking Send inside chat.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.sendOnEnter}
              onClick={() => onUpdatePreferences({ sendOnEnter: !preferences.sendOnEnter })}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                preferences.sendOnEnter ? 'bg-[#7865FF]' : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'
              }`}
            >
              <span
                className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  preferences.sendOnEnter ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Danger Zone */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Clear local conversations</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Removes all saved threads from browser localStorage immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={onClearConversations}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset Local Chats
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
