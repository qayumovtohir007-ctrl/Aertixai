import { useState } from 'react';
import {
  Check,
  Code2,
  Compass,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Languages,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { Conversation, DemoUser, WorkspaceView } from '../types';
import { filterConversations } from '../utils/chatLogic';
import { AertixLogo } from './AertixLogo';
import { ImageWithFallback } from './ImageWithFallback';

interface WorkspaceSidebarProps {
  user: DemoUser;
  activeView: WorkspaceView;
  conversations: Conversation[];
  activeConversationId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectView: (view: WorkspaceView) => void;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onRenameConversation: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  onGoToLanding: () => void;
  onLogout: () => void;
}

const TOOL_ITEMS: Array<{ id: WorkspaceView; label: string; icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'AI Chat', icon: MessageSquare },
  { id: 'code', label: 'Code Assistant', icon: Code2 },
  { id: 'image', label: 'Image Studio', icon: ImageIcon },
  { id: 'translator', label: 'Translator', icon: Languages },
  { id: 'document', label: 'Document Assistant', icon: FileText },
  { id: 'education', label: 'Education Assistant', icon: GraduationCap },
];

export function WorkspaceSidebar({
  user,
  activeView,
  conversations,
  activeConversationId,
  mobileOpen,
  onCloseMobile,
  onSelectView,
  onNewChat,
  onSelectConversation,
  onRenameConversation,
  onDeleteConversation,
  onGoToLanding,
  onLogout,
}: WorkspaceSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const filtered = filterConversations(conversations, searchQuery);

  const commitRename = (id: string) => {
    if (editingValue.trim()) {
      onRenameConversation(id, editingValue.trim());
    }
    setEditingId(null);
    setEditingValue('');
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] border-r border-[var(--border-subtle)]">
      {/* Brand + Close (mobile) */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--border-subtle)] shrink-0">
        <button
          type="button"
          onClick={() => {
            onSelectView('home');
            onCloseMobile();
          }}
          className="focus-visible:outline-2 focus-visible:outline-[#7865FF] rounded-md cursor-pointer"
          aria-label="Go to AERTIX AI workspace home"
        >
          <AertixLogo size="sm" />
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Action + Search */}
      <div className="p-3.5 space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] text-white text-sm font-medium transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Chat</span>
        </button>

        <div className="relative">
          <Search className="h-3.5 w-3.5 text-[var(--text-tertiary)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            aria-label="Search conversations"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] transition-colors"
          />
        </div>
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-5">
        {/* AI Tools */}
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
            AI Tools
          </p>
          <nav className="space-y-0.5" aria-label="AI Tools">
            {TOOL_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectView(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#7865FF]/14 text-[#7865FF] dark:text-[#23C8E8]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Recent Conversations */}
        <div>
          <div className="px-2.5 mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[var(--text-tertiary)]">
              Recent Conversations
            </span>
            <span className="font-mono text-[11px] text-[var(--text-tertiary)] tabular-nums">
              {filtered.length}
            </span>
          </div>
          {filtered.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-[var(--text-tertiary)]">
              {searchQuery ? 'No matching chats.' : 'No conversations yet.'}
            </p>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((conv) => {
                const isSelected = activeView === 'chat' && activeConversationId === conv.id;
                const isEditing = editingId === conv.id;
                return (
                  <div
                    key={conv.id}
                    className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                      isSelected
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] border border-transparent'
                    }`}
                  >
                    {isEditing ? (
                      <form
                        className="flex-1 flex items-center gap-1"
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(conv.id);
                        }}
                      >
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          autoFocus
                          aria-label="Rename conversation"
                          onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                              setEditingId(null);
                              setEditingValue('');
                            }
                          }}
                          className="flex-1 min-w-0 px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[#7865FF] text-xs text-[var(--text-primary)] focus:outline-none"
                        />
                        <button
                          type="submit"
                          aria-label="Confirm rename"
                          className="p-1 text-emerald-500 hover:bg-emerald-500/10 rounded cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(conv.id);
                            onCloseMobile();
                          }}
                          className="flex-1 min-w-0 text-left text-[13px] truncate py-0.5 px-0.5 cursor-pointer"
                          title={conv.title}
                        >
                          {conv.title}
                        </button>
                        <div className="hidden group-hover:flex group-focus-within:flex items-center shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(conv.id);
                              setEditingValue(conv.title);
                            }}
                            aria-label={`Rename ${conv.title}`}
                            className="p-1 rounded hover:bg-[var(--bg-canvas)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteConversation(conv.id)}
                            aria-label={`Delete ${conv.title}`}
                            className="p-1 rounded hover:bg-rose-500/10 text-[var(--text-tertiary)] hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Workspace Navigation */}
        <div>
          <p className="px-2.5 mb-1.5 text-[11px] font-medium text-[var(--text-tertiary)]">
            Workspace
          </p>
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => {
                onSelectView('home');
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                activeView === 'home'
                  ? 'bg-[#7865FF]/14 text-[#7865FF] dark:text-[#23C8E8]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span>Explore Home</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectView('admin');
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                activeView === 'admin'
                  ? 'bg-[#7865FF]/14 text-[#7865FF] dark:text-[#23C8E8]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Admin Console</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectView('settings');
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                activeView === 'settings'
                  ? 'bg-[#7865FF]/14 text-[#7865FF] dark:text-[#23C8E8]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Settings className="h-4 w-4 shrink-0" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* User Profile Footer */}
      <div className="p-3 border-t border-[var(--border-subtle)] shrink-0 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            onSelectView('profile');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 p-2 rounded-lg hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer text-left"
        >
          <ImageWithFallback
            src={user.avatarUrl}
            alt={user.name}
            className="h-8 w-8 rounded-full object-cover shrink-0 border border-[var(--border-subtle)]"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
            <p className="text-[11px] text-[var(--text-tertiary)] truncate">
              {user.role} · Demo account
            </p>
          </div>
        </button>
        <div className="flex items-center gap-1 px-1">
          <button
            type="button"
            onClick={onGoToLanding}
            className="flex-1 py-1.5 px-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded-md transition-colors cursor-pointer text-center"
          >
            Landing page
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1 py-1.5 px-2 text-[11px] text-[var(--text-secondary)] hover:text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors cursor-pointer"
            aria-label="Sign out of demo session"
          >
            <LogOut className="h-3 w-3" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
