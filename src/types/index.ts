export type AppRoute = 'landing' | 'auth' | 'workspace';

export type AuthMode = 'login' | 'register' | 'forgot';

export type WorkspaceView =
  | 'home'
  | 'chat'
  | 'code'
  | 'image'
  | 'translator'
  | 'document'
  | 'education'
  | 'profile'
  | 'settings'
  | 'admin';

export type ThemeMode = 'dark' | 'light';

export type ResponseMode = 'auto' | 'demo';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Member';
  plan: 'Pro Workspace' | 'Enterprise Demo';
  avatarUrl: string;
  isDemoAuth: true;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  isDemo?: boolean;
  model?: string;
}

export interface Conversation {
  id: string;
  title: string;
  tool: 'chat' | 'code' | 'document' | 'education';
  messages: ChatMessage[];
  updatedAt: string;
  createdAt: string;
}

export interface ServerAiStatus {
  geminiConfigured: boolean;
  imageProviderConnected: boolean;
  model: string | null;
  backendMode: string;
  djangoTargetReady: boolean;
}

export interface PracticeQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ImageGalleryItem {
  id: string;
  title: string;
  prompt: string;
  style: string;
  aspectRatio: string;
  imageUrl?: string;
  source: 'curated_sample' | 'queued_demo';
  createdAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Admin' | 'Editor' | 'Viewer';
  plan: 'Enterprise' | 'Pro' | 'Starter';
  status: 'Active' | 'Pending' | 'Suspended';
  requests30d: number;
  lastActive: string;
  joinedAt: string;
}

export interface AdminRequestRecord {
  id: string;
  userEmail: string;
  tool: 'AI Chat' | 'Code Assistant' | 'Translator' | 'Document' | 'Education' | 'Image Studio';
  provider: string;
  tokens: number;
  latencyMs: number;
  status: 'Completed' | 'Rate Limited' | 'Demo Preview';
  timestamp: string;
}

export interface ModelProviderRecord {
  id: string;
  name: string;
  endpoint: string;
  capability: string;
  status: 'Connected' | 'Unconfigured' | 'Planned (Django)';
  note: string;
}

export interface UserPreferences {
  language: string;
  defaultTool: WorkspaceView;
  streamEffect: boolean;
  compactSidebar: boolean;
  sendOnEnter: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
