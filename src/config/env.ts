/**
 * Runtime configuration prepared for future migration to a
 * Python / Django / Django REST Framework / PostgreSQL / JWT backend.
 */
export const APP_CONFIG = {
  appName: 'AERTIX AI',
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api',
  backendMode: (import.meta.env.VITE_BACKEND_MODE as string | undefined) || 'express',
  storageKeys: {
    auth: 'aertix_demo_auth_v1',
    conversations: 'aertix_conversations_v1',
    theme: 'aertix_theme_v1',
    preferences: 'aertix_preferences_v1',
    demoMode: 'aertix_response_mode_v1',
    imageQueue: 'aertix_image_queue_v1',
  },
  djangoEndpoints: {
    login: '/auth/jwt/create/',
    refresh: '/auth/jwt/refresh/',
    register: '/auth/users/',
    passwordReset: '/auth/password-reset/',
    conversations: '/workspace/conversations/',
    chat: '/ai/chat/',
    code: '/ai/code/',
    translate: '/ai/translate/',
    document: '/ai/document/',
    education: '/ai/education/',
    images: '/ai/images/',
    adminOverview: '/admin/analytics/overview/',
  },
} as const;
