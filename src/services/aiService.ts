import type {
  ChatMessage,
  PracticeQuestion,
  ResponseMode,
  ServerAiStatus,
} from '../types';
import { apiClient, ApiError } from './apiClient';
import {
  buildSimulatedChatResponse,
  buildSimulatedCodeResponse,
  buildSimulatedEducation,
  buildSimulatedTranslation,
} from './demoData';

export interface AiCompletionResult {
  content: string;
  isDemo: boolean;
  model: string;
}

/**
 * Unified AI service layer used by all 6 tools.
 * Keeps React components decoupled from HTTP / provider transport details.
 */
export const aiService = {
  async getStatus(): Promise<ServerAiStatus> {
    try {
      return await apiClient.get<ServerAiStatus>('/ai/status', { timeoutMs: 6000 });
    } catch {
      return {
        geminiConfigured: false,
        imageProviderConnected: false,
        model: null,
        backendMode: 'unavailable',
        djangoTargetReady: true,
      };
    }
  },

  async sendChat(
    messages: ChatMessage[],
    mode: ResponseMode,
    signal?: AbortSignal,
  ): Promise<AiCompletionResult> {
    const lastPrompt = messages[messages.length - 1]?.content || '';
    if (mode === 'demo') {
      await waitWithAbort(550, signal);
      return {
        content: buildSimulatedChatResponse(lastPrompt),
        isDemo: true,
        model: 'Demo Preview',
      };
    }

    const res = await apiClient.post<{ content: string; model: string; isDemo: boolean }>(
      '/ai/chat',
      { messages: messages.map((m) => ({ role: m.role, content: m.content })) },
      { signal },
    );
    return { content: res.content, model: res.model, isDemo: false };
  },

  async runCodeAssistant(
    params: { language: string; mode: 'generate' | 'explain' | 'debug'; prompt: string },
    responseMode: ResponseMode,
    signal?: AbortSignal,
  ): Promise<AiCompletionResult> {
    if (responseMode === 'demo') {
      await waitWithAbort(520, signal);
      return {
        content: buildSimulatedCodeResponse(params.language, params.mode, params.prompt),
        isDemo: true,
        model: 'Demo Preview',
      };
    }
    return apiClient.post<AiCompletionResult>('/ai/code', params, { signal });
  },

  async translate(
    params: { text: string; sourceLanguage: string; targetLanguage: string; tone: string },
    responseMode: ResponseMode,
    signal?: AbortSignal,
  ): Promise<{ translatedText: string; isDemo: boolean; model: string }> {
    if (responseMode === 'demo') {
      await waitWithAbort(420, signal);
      return {
        translatedText: buildSimulatedTranslation(
          params.text,
          params.sourceLanguage,
          params.targetLanguage,
        ),
        isDemo: true,
        model: 'Demo Preview',
      };
    }
    return apiClient.post<{ translatedText: string; isDemo: boolean; model: string }>(
      '/ai/translate',
      params,
      { signal },
    );
  },

  async analyzeDocument(
    params: {
      documentTitle: string;
      documentText: string;
      task: 'summarize' | 'qa';
      question?: string;
    },
    responseMode: ResponseMode,
    signal?: AbortSignal,
  ): Promise<AiCompletionResult> {
    if (responseMode === 'demo') {
      await waitWithAbort(500, signal);
      if (params.task === 'qa') {
        const snippet = params.documentText.slice(0, 320).replace(/\s+/g, ' ');
        return {
          content: `**[Simulated Demo Response — Document Q&A]**\n\nRegarding *"${params.question || 'your question'}"* in **${params.documentTitle}**:\n\nRelevant excerpt from the loaded document:\n> "${snippet}..."\n\nSwitch to Live API mode with a server-side \`GEMINI_API_KEY\` for full grounded question answering.`,
          isDemo: true,
          model: 'Demo Preview',
        };
      }
      return {
        content: `**[Simulated Demo Response — Summary of ${params.documentTitle}]**\n\n- **Core Objective**: Outlines workspace architecture, governance rules, and migration milestones.\n- **Key Requirement**: Keep API credentials server-side behind authenticated endpoints.\n- **Next Step**: Validate user journeys, enable Live API mode, and review role permissions.`,
        isDemo: true,
        model: 'Demo Preview',
      };
    }
    return apiClient.post<AiCompletionResult>('/ai/document', params, { signal });
  },

  async runEducation(
    params: { subject: string; level: string; mode: 'explain' | 'practice'; question: string },
    responseMode: ResponseMode,
    signal?: AbortSignal,
  ): Promise<{ content?: string; questions?: PracticeQuestion[]; isDemo: boolean; model: string }> {
    if (responseMode === 'demo') {
      await waitWithAbort(480, signal);
      const demo = buildSimulatedEducation(
        params.subject,
        params.level,
        params.mode,
        params.question,
      );
      return { ...demo, isDemo: true, model: 'Demo Preview' };
    }
    return apiClient.post<{
      content?: string;
      questions?: PracticeQuestion[];
      isDemo: boolean;
      model: string;
    }>('/ai/education', params, { signal });
  },

  formatErrorMessage(err: unknown): { message: string; canSuggestDemo: boolean } {
    if (err instanceof ApiError) {
      if (err.code === 'ABORTED') return { message: 'Generation stopped.', canSuggestDemo: false };
      return {
        message: err.message,
        canSuggestDemo: err.code === 'GEMINI_NOT_CONFIGURED' || err.status === 503 || err.status === 429,
      };
    }
    return {
      message: err instanceof Error ? err.message : 'Unable to reach AI service.',
      canSuggestDemo: true,
    };
  },
};

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new ApiError('Generation stopped.', 499, 'ABORTED'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new ApiError('Generation stopped.', 499, 'ABORTED'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}
