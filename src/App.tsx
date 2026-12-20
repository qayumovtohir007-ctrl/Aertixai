import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import { APP_CONFIG } from './config/env';
import type {
  AppRoute,
  AuthMode,
  ChatMessage,
  Conversation,
  DemoUser,
  ResponseMode,
  ServerAiStatus,
  ThemeMode,
  ToastItem,
  UserPreferences,
  WorkspaceView,
} from './types';
import { aiService } from './services/aiService';
import { authService } from './services/authService';
import { DEFAULT_DEMO_USER, INITIAL_CONVERSATIONS } from './services/demoData';
import {
  createConversation,
  deleteConversationById,
  deriveConversationTitle,
  renameConversationById,
} from './utils/chatLogic';
import { LandingPage } from './components/LandingPage';
import { AuthScreen } from './components/AuthScreen';
import { WorkspaceSidebar } from './components/WorkspaceSidebar';
import { WorkspaceHome } from './components/WorkspaceHome';
import { AiChatView } from './components/tools/AiChatView';
import { CodeAssistantView } from './components/tools/CodeAssistantView';
import { ImageGeneratorView } from './components/tools/ImageGeneratorView';
import { TranslatorView } from './components/tools/TranslatorView';
import { DocumentAssistantView } from './components/tools/DocumentAssistantView';
import { EducationAssistantView } from './components/tools/EducationAssistantView';
import { UserDashboardView } from './components/UserDashboardView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ToastContainer } from './components/ToastContainer';

const VIEW_LABELS: Record<WorkspaceView, string> = {
  home: 'Workspace Home',
  chat: 'AI Chat',
  code: 'Code Assistant',
  image: 'Image Studio',
  translator: 'Translator',
  document: 'Document Assistant',
  education: 'Education Assistant',
  profile: 'Profile & Usage',
  settings: 'Settings',
  admin: 'Admin Console',
};

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'English',
  defaultTool: 'home',
  streamEffect: true,
  compactSidebar: false,
  sendOnEnter: true,
};

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(APP_CONFIG.storageKeys.theme);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function loadConversations(): Conversation[] {
  try {
    const saved = localStorage.getItem(APP_CONFIG.storageKeys.conversations);
    if (!saved) return INITIAL_CONVERSATIONS;
    const parsed = JSON.parse(saved) as Conversation[];
    return Array.isArray(parsed) ? parsed : INITIAL_CONVERSATIONS;
  } catch {
    return INITIAL_CONVERSATIONS;
  }
}

function loadPreferences(): UserPreferences {
  try {
    const saved = localStorage.getItem(APP_CONFIG.storageKeys.preferences);
    return saved ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);
  const [route, setRoute] = useState<AppRoute>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return 'workspace';
    return authService.getSession() ? 'workspace' : 'landing';
  });
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [user, setUser] = useState<DemoUser>(() => authService.getSession() || DEFAULT_DEMO_USER);
  const [activeView, setActiveView] = useState<WorkspaceView>('home');
  const [conversations, setConversations] = useState<Conversation[]>(loadConversations);
  const [activeConvId, setActiveConvId] = useState<string | null>(
    () => loadConversations()[0]?.id || null,
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>(loadPreferences);
  const [serverStatus, setServerStatus] = useState<ServerAiStatus>({
    geminiConfigured: false,
    imageProviderConnected: false,
    model: null,
    backendMode: 'express-proxy',
    djangoTargetReady: true,
  });
  const [responseMode, setResponseMode] = useState<ResponseMode>(() => {
    try {
      const saved = localStorage.getItem(APP_CONFIG.storageKeys.demoMode);
      return saved === 'auto' ? 'auto' : 'demo';
    } catch {
      return 'demo';
    }
  });
  const userChangedModeRef = useRef<boolean>(
    (() => {
      try {
        return localStorage.getItem(APP_CONFIG.storageKeys.demoMode) !== null;
      } catch {
        return false;
      }
    })(),
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatError, setChatError] = useState<{ message: string; canSuggestDemo: boolean } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(APP_CONFIG.storageKeys.theme, theme);
  }, [theme]);

  // Persist conversations
  useEffect(() => {
    try {
      localStorage.setItem(APP_CONFIG.storageKeys.conversations, JSON.stringify(conversations));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [conversations]);

  // Persist preferences & response mode
  useEffect(() => {
    localStorage.setItem(APP_CONFIG.storageKeys.preferences, JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    if (userChangedModeRef.current) {
      localStorage.setItem(APP_CONFIG.storageKeys.demoMode, responseMode);
    }
  }, [responseMode]);

  // Query server-side Gemini status once on mount
  useEffect(() => {
    let active = true;
    aiService.getStatus().then((status) => {
      if (!active) return;
      setServerStatus(status);
      if (!userChangedModeRef.current) {
        setResponseMode(status.geminiConfigured ? 'auto' : 'demo');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSetResponseMode = (mode: ResponseMode) => {
    userChangedModeRef.current = true;
    setResponseMode(mode);
    localStorage.setItem(APP_CONFIG.storageKeys.demoMode, mode);
  };

  const notify = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeConversation = conversations.find((c) => c.id === activeConvId) || null;

  const handleOpenAuth = (mode: AuthMode = 'login') => {
    setAuthMode(mode);
    setRoute('auth');
  };

  const handleAuthSuccess = (signedInUser: DemoUser, message: string) => {
    setUser(signedInUser);
    setRoute('workspace');
    setActiveView('home');
    notify(message, 'success');
  };

  const handleEnterDemoWorkspace = (view: WorkspaceView = 'home') => {
    if (!authService.getSession()) {
      localStorage.setItem(APP_CONFIG.storageKeys.auth, JSON.stringify(DEFAULT_DEMO_USER));
      setUser(DEFAULT_DEMO_USER);
    }
    setActiveView(view);
    setRoute('workspace');
  };

  const handleLogout = () => {
    authService.logout();
    setRoute('landing');
    notify('Signed out of local demo session.', 'info');
  };

  const handleNewChat = () => {
    const fresh = createConversation('New Conversation', 'chat');
    setConversations((prev) => [fresh, ...prev]);
    setActiveConvId(fresh.id);
    setActiveView('chat');
    setChatError(null);
  };

  const dispatchAssistantReply = async (convId: string, historyForCall: ChatMessage[]) => {
    setIsGenerating(true);
    setChatError(null);
    abortRef.current = new AbortController();

    try {
      const result = await aiService.sendChat(
        historyForCall,
        responseMode,
        abortRef.current.signal,
      );
      const replyMsg: ChatMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        content: result.content,
        createdAt: new Date().toISOString(),
        isDemo: result.isDemo,
        model: result.model,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? { ...c, messages: [...c.messages, replyMsg], updatedAt: new Date().toISOString() }
            : c,
        ),
      );
    } catch (err) {
      const info = aiService.formatErrorMessage(err);
      setChatError(info);
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleSendMessage = async (content: string) => {
    const trimmed = content.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    let targetConvId = activeConvId;
    let nextHistory: ChatMessage[] = [];

    if (!targetConvId || !conversations.some((c) => c.id === targetConvId)) {
      const created = createConversation(trimmed, 'chat', userMsg);
      targetConvId = created.id;
      nextHistory = [userMsg];
      setConversations((prev) => [created, ...prev]);
      setActiveConvId(created.id);
    } else {
      const existing = conversations.find((c) => c.id === targetConvId)!;
      nextHistory = [...existing.messages, userMsg];
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConvId
            ? {
                ...c,
                title: c.messages.length === 0 ? deriveConversationTitle(trimmed) : c.title,
                messages: nextHistory,
                updatedAt: new Date().toISOString(),
              }
            : c,
        ),
      );
    }

    setActiveView('chat');
    await dispatchAssistantReply(targetConvId, nextHistory);
  };

  const handleRegenerate = async () => {
    if (!activeConversation || isGenerating) return;
    const msgs = [...activeConversation.messages];
    if (msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
      setConversations((prev) =>
        prev.map((c) => (c.id === activeConversation.id ? { ...c, messages: msgs } : c)),
      );
    }
    if (msgs.length > 0) {
      await dispatchAssistantReply(activeConversation.id, msgs);
    }
  };

  const handleStopGeneration = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
    notify('Generation stopped.', 'info');
  };

  const handleRenameConversation = (id: string, nextTitle: string) => {
    setConversations((prev) => renameConversationById(prev, id, nextTitle));
    notify('Conversation renamed.', 'success');
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = deleteConversationById(prev, id);
      if (activeConvId === id) {
        setActiveConvId(next[0]?.id || null);
      }
      return next;
    });
    notify('Conversation deleted.', 'info');
  };

  const handleExportConversations = () => {
    const blob = new Blob([JSON.stringify(conversations, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aertix-ai-conversations.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Conversations exported as JSON.', 'success');
  };

  const handleClearConversations = () => {
    setConversations([]);
    setActiveConvId(null);
    localStorage.removeItem(APP_CONFIG.storageKeys.conversations);
    notify('All local conversations cleared.', 'info');
  };

  const handleSwitchToDemoMode = () => {
    handleSetResponseMode('demo');
    setChatError(null);
    notify('Switched to clearly labeled Simulated Demo Mode.', 'info');
  };

  return (
    <>
      {route === 'landing' && (
        <LandingPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenAuth={handleOpenAuth}
          onEnterDemoWorkspace={handleEnterDemoWorkspace}
        />
      )}

      {route === 'auth' && (
        <AuthScreen
          initialMode={authMode}
          onSuccess={handleAuthSuccess}
          onBackToLanding={() => setRoute('landing')}
        />
      )}

      {route === 'workspace' && (
        <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip">
          <WorkspaceSidebar
            user={user}
            activeView={activeView}
            conversations={conversations}
            activeConversationId={activeConvId}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
            onSelectView={(v) => setActiveView(v)}
            onNewChat={handleNewChat}
            onSelectConversation={(id) => {
              setActiveConvId(id);
              setActiveView('chat');
              setChatError(null);
            }}
            onRenameConversation={handleRenameConversation}
            onDeleteConversation={handleDeleteConversation}
            onGoToLanding={() => setRoute('landing')}
            onLogout={handleLogout}
          />

          <div className="flex-1 min-w-0 flex flex-col min-h-screen">
            {/* Workspace Top Header */}
            <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 aertix-glass flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer shrink-0"
                  aria-label="Open workspace navigation"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="flex items-center gap-2 text-sm min-w-0">
                  <span className="hidden sm:inline text-[var(--text-tertiary)] whitespace-nowrap">
                    AERTIX AI
                  </span>
                  <span className="hidden sm:inline text-[var(--text-tertiary)]" aria-hidden="true">
                    /
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] truncate">
                    {activeView === 'chat' && activeConversation
                      ? activeConversation.title
                      : VIEW_LABELS[activeView]}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => handleSetResponseMode('auto')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      responseMode === 'auto'
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Live API
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetResponseMode('demo')}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      responseMode === 'demo'
                        ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    Demo
                  </button>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer shrink-0"
                  aria-label="Toggle color theme"
                >
                  {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>

            {/* Main Viewport */}
            <main className="flex-1 min-w-0">
              {activeView === 'home' && (
                <WorkspaceHome
                  user={user}
                  conversations={conversations}
                  onStartPrompt={(prompt) => handleSendMessage(prompt)}
                  onSelectView={setActiveView}
                  onOpenConversation={(id) => {
                    setActiveConvId(id);
                    setActiveView('chat');
                  }}
                />
              )}

              {activeView === 'chat' && (
                <AiChatView
                  conversation={activeConversation}
                  isGenerating={isGenerating}
                  responseMode={responseMode}
                  sendOnEnter={preferences.sendOnEnter}
                  errorBanner={chatError}
                  onSendMessage={handleSendMessage}
                  onRegenerate={handleRegenerate}
                  onStopGeneration={handleStopGeneration}
                  onNewChat={handleNewChat}
                  onSwitchToDemoMode={handleSwitchToDemoMode}
                />
              )}

              {activeView === 'code' && (
                <CodeAssistantView
                  responseMode={responseMode}
                  onSwitchToDemoMode={handleSwitchToDemoMode}
                  onNotify={notify}
                />
              )}

              {activeView === 'image' && <ImageGeneratorView onNotify={notify} />}

              {activeView === 'translator' && (
                <TranslatorView
                  responseMode={responseMode}
                  onSwitchToDemoMode={handleSwitchToDemoMode}
                  onNotify={notify}
                />
              )}

              {activeView === 'document' && (
                <DocumentAssistantView
                  responseMode={responseMode}
                  onSwitchToDemoMode={handleSwitchToDemoMode}
                  onNotify={notify}
                />
              )}

              {activeView === 'education' && (
                <EducationAssistantView
                  responseMode={responseMode}
                  onSwitchToDemoMode={handleSwitchToDemoMode}
                />
              )}

              {(activeView === 'profile' || activeView === 'settings') && (
                <UserDashboardView
                  mode={activeView}
                  user={user}
                  conversations={conversations}
                  theme={theme}
                  responseMode={responseMode}
                  preferences={preferences}
                  onToggleTheme={toggleTheme}
                  onChangeResponseMode={handleSetResponseMode}
                  onUpdatePreferences={(patch) =>
                    setPreferences((prev) => ({ ...prev, ...patch }))
                  }
                  onExportConversations={handleExportConversations}
                  onClearConversations={handleClearConversations}
                  onOpenConversation={(id) => {
                    setActiveConvId(id);
                    setActiveView('chat');
                  }}
                />
              )}

              {activeView === 'admin' && <AdminDashboardView serverStatus={serverStatus} />}
            </main>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
