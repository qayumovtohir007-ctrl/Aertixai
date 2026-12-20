import { APP_CONFIG } from '../config/env';
import type { DemoUser } from '../types';
import { validateEmail, validatePassword } from '../utils/chatLogic';
import { apiClient } from './apiClient';
import { ASSET_PATHS, DEFAULT_DEMO_USER } from './demoData';

export interface AuthResult {
  user: DemoUser;
  message: string;
}

/**
 * Local demo authentication service mirroring a future Django REST + SimpleJWT contract.
 * Clearly marks every session with `isDemoAuth: true`.
 */
export const authService = {
  getSession(): DemoUser | null {
    try {
      const raw = localStorage.getItem(APP_CONFIG.storageKeys.auth);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as DemoUser;
      if (!parsed?.email || !parsed?.name) return null;
      apiClient.setAccessToken('demo-local-session-token');
      return { ...parsed, isDemoAuth: true };
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<AuthResult> {
    if (!validateEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    const pwdError = validatePassword(password);
    if (pwdError) throw new Error(pwdError);

    await new Promise((r) => setTimeout(r, 320));
    const user: DemoUser = {
      ...DEFAULT_DEMO_USER,
      email: email.trim().toLowerCase(),
      name:
        email.trim().toLowerCase() === DEFAULT_DEMO_USER.email
          ? DEFAULT_DEMO_USER.name
          : email
              .split('@')[0]
              .replace(/[._-]+/g, ' ')
              .replace(/\b\w/g, (ch) => ch.toUpperCase()),
      avatarUrl: ASSET_PATHS.avatarAlex,
      isDemoAuth: true,
    };
    localStorage.setItem(APP_CONFIG.storageKeys.auth, JSON.stringify(user));
    apiClient.setAccessToken('demo-local-session-token');
    return { user, message: 'Signed in using local demo authentication.' };
  },

  async loginAsDemo(): Promise<AuthResult> {
    await new Promise((r) => setTimeout(r, 180));
    localStorage.setItem(APP_CONFIG.storageKeys.auth, JSON.stringify(DEFAULT_DEMO_USER));
    apiClient.setAccessToken('demo-local-session-token');
    return { user: DEFAULT_DEMO_USER, message: 'Entered workspace with demo account.' };
  },

  async register(name: string, email: string, password: string): Promise<AuthResult> {
    if (name.trim().length < 2) {
      throw new Error('Please enter your full name.');
    }
    if (!validateEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    const pwdError = validatePassword(password);
    if (pwdError) throw new Error(pwdError);

    await new Promise((r) => setTimeout(r, 360));
    const user: DemoUser = {
      id: `usr_demo_${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'Owner',
      plan: 'Pro Workspace',
      avatarUrl: ASSET_PATHS.avatarAlex,
      isDemoAuth: true,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(APP_CONFIG.storageKeys.auth, JSON.stringify(user));
    apiClient.setAccessToken('demo-local-session-token');
    return { user, message: 'Demo account created locally in your browser.' };
  },

  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!validateEmail(email)) {
      throw new Error('Please enter a valid email address.');
    }
    await new Promise((r) => setTimeout(r, 280));
    return {
      message: `Demo notice: In production, Django would send a reset link to ${email.trim()}. No real email was sent.`,
    };
  },

  logout() {
    localStorage.removeItem(APP_CONFIG.storageKeys.auth);
    apiClient.setAccessToken(null);
  },
};
