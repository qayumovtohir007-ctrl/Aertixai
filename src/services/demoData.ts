import type {
  AdminRequestRecord,
  AdminUserRecord,
  Conversation,
  DemoUser,
  ImageGalleryItem,
  ModelProviderRecord,
  PracticeQuestion,
} from '../types';

export const ASSET_PATHS = {
  heroStage: '/src/assets/images/hero_aertix_stage_1797786474515.jpg',
  galleryArch: '/src/assets/images/gallery_arch_minimal_1797786477308.jpg',
  galleryOptics: '/src/assets/images/gallery_product_optics_1797786475126.jpg',
  galleryDesk: '/src/assets/images/gallery_editorial_desk_1797786477054.jpg',
  avatarAlex: '/src/assets/images/avatar_alex_mercer_1797786478481.jpg',
} as const;

export const DEFAULT_DEMO_USER: DemoUser = {
  id: 'usr_demo_001',
  name: 'Alex Mercer',
  email: 'alex.mercer@aertix.demo',
  role: 'Owner',
  plan: 'Pro Workspace',
  avatarUrl: ASSET_PATHS.avatarAlex,
  isDemoAuth: true,
  createdAt: '2026-08-14T10:00:00.000Z',
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_seed_1',
    title: 'Django REST & JWT architecture',
    tool: 'chat',
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    messages: [
      {
        id: 'msg_seed_1a',
        role: 'user',
        content: 'Outline a clean folder structure for connecting this React workspace to a Django REST Framework backend with JWT authentication.',
        createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
      },
      {
        id: 'msg_seed_1b',
        role: 'assistant',
        isDemo: true,
        model: 'Demo Preview',
        createdAt: new Date(Date.now() - 1000 * 60 * 54).toISOString(),
        content: `Here is a production-ready layout designed for Django 5 + DRF + PostgreSQL with SimpleJWT:

\`\`\`text
backend/
  config/
    settings/ (base.py, prod.py)
    urls.py
  apps/
    accounts/      # Custom user model + JWT refresh rotation
    conversations/ # Workspace threads & message persistence
    ai_gateway/    # Provider-agnostic Gemini service adapter
    analytics/     # Admin usage metrics & audit logs
\`\`\`

Recommended integration steps:
- Point \`VITE_API_BASE_URL\` to your Django host (\`https://api.example.com/api/v1\`).
- Keep \`apiClient.ts\` as the single place attaching \`Authorization: Bearer <token>\`.
- Store refresh tokens in HTTP-only \`Secure\` cookies and short-lived access tokens in memory.
- Proxy all LLM calls inside \`apps/ai_gateway/\` so provider keys never reach the browser.`,
      },
    ],
  },
  {
    id: 'conv_seed_2',
    title: 'Q4 product launch briefing',
    tool: 'document',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    messages: [
      {
        id: 'msg_seed_2a',
        role: 'user',
        content: 'Draft a tight 3-point executive brief for the unified AI workspace launch.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      },
      {
        id: 'msg_seed_2b',
        role: 'assistant',
        isDemo: true,
        model: 'Demo Preview',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
        content: `### Executive Launch Brief

1. **Unified Workspace**: Consolidate chat, coding, translation, document Q&A, and study workflows into one sidebar and permission model.
2. **Governance First**: Ship role-based admin analytics, token budgets, and explicit provider status visibility from day one.
3. **Migration Path**: Launch on the lightweight proxy today and swap seamlessly to Django REST Framework + PostgreSQL without rewriting frontend views.`,
      },
    ],
  },
  {
    id: 'conv_seed_3',
    title: 'Async retry queue in TypeScript',
    tool: 'code',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    messages: [
      {
        id: 'msg_seed_3a',
        role: 'user',
        content: 'Write a small exponential backoff helper in TypeScript that honors AbortSignal.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
      },
      {
        id: 'msg_seed_3b',
        role: 'assistant',
        isDemo: true,
        model: 'Demo Preview',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
        content: `Here is a minimal, cancellation-safe retry helper:

\`\`\`typescript
export async function withBackoff<T>(
  task: () => Promise<T>,
  retries = 3,
  baseDelayMs = 350,
  signal?: AbortSignal,
): Promise<T> {
  let attempt = 0;
  while (true) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      return await task();
    } catch (err) {
      if (attempt >= retries) throw err;
      const delay = baseDelayMs * 2 ** attempt;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
\`\`\``,
      },
    ],
  },
];

export const CURATED_GALLERY_SAMPLES: ImageGalleryItem[] = [
  {
    id: 'img_sample_1',
    title: 'Glass Prism Refraction',
    prompt: 'Translucent obsidian glass prisms refracting subtle indigo and cyan light beams inside a deep navy minimalist studio',
    style: 'Studio Macro',
    aspectRatio: '16:9',
    imageUrl: ASSET_PATHS.heroStage,
    source: 'curated_sample',
    createdAt: 'Curated Studio Asset',
  },
  {
    id: 'img_sample_2',
    title: 'Cantilever Pavilion',
    prompt: 'Minimalist concrete and glass architectural pavilion over calm reflective water at twilight',
    style: 'Architectural',
    aspectRatio: '4:3',
    imageUrl: ASSET_PATHS.galleryArch,
    source: 'curated_sample',
    createdAt: 'Curated Studio Asset',
  },
  {
    id: 'img_sample_3',
    title: 'Titanium Optical Array',
    prompt: 'Precision anodized dark titanium optical lens assembly resting on matte slate stone with soft cool rim light',
    style: 'Product Render',
    aspectRatio: '4:3',
    imageUrl: ASSET_PATHS.galleryOptics,
    source: 'curated_sample',
    createdAt: 'Curated Studio Asset',
  },
  {
    id: 'img_sample_4',
    title: 'Minimalist Studio Desk',
    prompt: 'Brushed aluminum workstation silhouette inside a deep navy architectural workspace with indirect ambient light',
    style: 'Editorial Photo',
    aspectRatio: '4:3',
    imageUrl: ASSET_PATHS.galleryDesk,
    source: 'curated_sample',
    createdAt: 'Curated Studio Asset',
  },
];

export const SAMPLE_DOCUMENTS = [
  {
    id: 'doc_architecture',
    title: 'AERTIX_Backend_Migration_Spec.pdf',
    size: '412 KB',
    pages: 6,
    updatedAt: 'Dec 18, 2026',
    content: `AERTIX AI Backend Migration Specification (Demo Document)

1. Objective
Transition the AERTIX AI frontend workspace from local demo persistence and the lightweight Express proxy to a dedicated Python 3.12 / Django 5 / Django REST Framework backend backed by PostgreSQL 16 and Redis caching.

2. Authentication & Security
User accounts migrate from local demo state to custom Django User models with SimpleJWT access/refresh rotation. Access tokens expire in 15 minutes and travel in Authorization Bearer headers. Refresh tokens are stored in HttpOnly, SameSite=Lax cookies in production.

3. Core API Domains
- /api/v1/auth/: registration, JWT issuance, refresh, password reset
- /api/v1/workspace/conversations/: CRUD threads, search indexing via PostgreSQL full-text search
- /api/v1/ai/: chat, code generation, translation, document RAG, education quiz endpoints
- /api/v1/admin/analytics/: aggregated token metrics, per-team quotas, provider health checks

4. Key Risks & Mitigations
- Streaming timeouts on reverse proxies: configure Nginx proxy_buffering off and keep-alive timeouts at 120s.
- Large PDF ingestion: offload OCR and chunk embedding to Celery background workers.
- Cost controls: enforce per-workspace daily token caps before invoking external AI providers.`,
  },
  {
    id: 'doc_onboarding',
    title: 'Q1_Product_Enablement_Playbook.docx',
    size: '286 KB',
    pages: 4,
    updatedAt: 'Dec 14, 2026',
    content: `Q1 Product Enablement Playbook (Demo Document)

Summary
Our Q1 release centers on reducing context switching for product, engineering, and operations teams by unifying six core AI workflows inside a single role-managed workspace.

Target Personas
- Engineering Leads: rely on Code Assistant for debugging regressions, PR reviews, and schema drafting.
- Operations & Legal: use Document Assistant to summarize vendor agreements and query policy handbooks.
- Global Marketing: leverage Translator to keep product release notes consistent across English, Spanish, French, German, and Uzbek.
- Learning & Development: adopt Education Assistant practice mode for structured internal onboarding quizzes.

Success Metrics (Targets for Demo Presentation)
- Reduce median tool-switching time per analyst by 42% within 60 days.
- Reach 78% weekly active workspace retention across pilot seats.
- Keep median text response latency below 1.8 seconds for short prompts.`,
  },
];

export const ADMIN_USERS_SEED: AdminUserRecord[] = [
  { id: 'u1', name: 'Alex Mercer', email: 'alex.mercer@aertix.demo', role: 'Owner', plan: 'Enterprise', status: 'Active', requests30d: 4820, lastActive: '2m ago', joinedAt: '2026-01-08' },
  { id: 'u2', name: 'Nadia Karimova', email: 'nadia.k@northstar.demo', role: 'Admin', plan: 'Enterprise', status: 'Active', requests30d: 3610, lastActive: '14m ago', joinedAt: '2026-02-19' },
  { id: 'u3', name: 'Marcus Chen', email: 'm.chen@atelierlabs.demo', role: 'Editor', plan: 'Pro', status: 'Active', requests30d: 2140, lastActive: '1h ago', joinedAt: '2026-03-04' },
  { id: 'u4', name: 'Sofia Lindqvist', email: 'sofia@nordicgrid.demo', role: 'Editor', plan: 'Pro', status: 'Active', requests30d: 1895, lastActive: '3h ago', joinedAt: '2026-04-22' },
  { id: 'u5', name: 'Jasur Toshmatov', email: 'jasur@silkroute.demo', role: 'Admin', plan: 'Enterprise', status: 'Active', requests30d: 2940, lastActive: '42m ago', joinedAt: '2026-05-11' },
  { id: 'u6', name: 'Claire Beaumont', email: 'claire.b@veridian.demo', role: 'Viewer', plan: 'Starter', status: 'Pending', requests30d: 120, lastActive: '2d ago', joinedAt: '2026-11-30' },
  { id: 'u7', name: 'Daniel Okafor', email: 'd.okafor@harborops.demo', role: 'Editor', plan: 'Pro', status: 'Active', requests30d: 1470, lastActive: '5h ago', joinedAt: '2026-07-02' },
  { id: 'u8', name: 'Hannah Weber', email: 'h.weber@krono.demo', role: 'Viewer', plan: 'Starter', status: 'Suspended', requests30d: 45, lastActive: '11d ago', joinedAt: '2026-08-19' },
];

export const ADMIN_REQUESTS_SEED: AdminRequestRecord[] = [
  { id: 'req_9081', userEmail: 'alex.mercer@aertix.demo', tool: 'AI Chat', provider: 'gemini-helium / demo', tokens: 642, latencyMs: 820, status: 'Completed', timestamp: '2m ago' },
  { id: 'req_9080', userEmail: 'nadia.k@northstar.demo', tool: 'Document', provider: 'gemini-helium / demo', tokens: 1840, latencyMs: 1420, status: 'Completed', timestamp: '14m ago' },
  { id: 'req_9079', userEmail: 'jasur@silkroute.demo', tool: 'Code Assistant', provider: 'gemini-helium / demo', tokens: 1120, latencyMs: 1160, status: 'Completed', timestamp: '28m ago' },
  { id: 'req_9078', userEmail: 'm.chen@atelierlabs.demo', tool: 'Image Studio', provider: 'Unconfigured', tokens: 0, latencyMs: 0, status: 'Demo Preview', timestamp: '41m ago' },
  { id: 'req_9077', userEmail: 'sofia@nordicgrid.demo', tool: 'Translator', provider: 'gemini-helium / demo', tokens: 430, latencyMs: 690, status: 'Completed', timestamp: '1h ago' },
  { id: 'req_9076', userEmail: 'd.okafor@harborops.demo', tool: 'Education', provider: 'gemini-helium / demo', tokens: 910, latencyMs: 980, status: 'Completed', timestamp: '2h ago' },
  { id: 'req_9075', userEmail: 'claire.b@veridian.demo', tool: 'AI Chat', provider: 'gemini-helium / demo', tokens: 380, latencyMs: 2150, status: 'Rate Limited', timestamp: '3h ago' },
];

export const WEEKLY_USAGE_DATA = [
  { day: 'Mon', requests: 2420, tokensK: 1480, activeUsers: 410 },
  { day: 'Tue', requests: 3180, tokensK: 1920, activeUsers: 495 },
  { day: 'Wed', requests: 2940, tokensK: 1760, activeUsers: 468 },
  { day: 'Thu', requests: 3890, tokensK: 2340, activeUsers: 562 },
  { day: 'Fri', requests: 4120, tokensK: 2510, activeUsers: 590 },
  { day: 'Sat', requests: 1840, tokensK: 1090, activeUsers: 280 },
  { day: 'Sun', requests: 2190, tokensK: 1290, activeUsers: 315 },
];

export const TOOL_DISTRIBUTION_DATA = [
  { name: 'AI Chat', requests: 7420, share: 36, color: '#7865FF' },
  { name: 'Code', requests: 4940, share: 24, color: '#23C8E8' },
  { name: 'Documents', requests: 3290, share: 16, color: '#5B8CFF' },
  { name: 'Translator', requests: 2470, share: 12, color: '#38BDF8' },
  { name: 'Education', requests: 1650, share: 8, color: '#A78BFA' },
  { name: 'Image Studio', requests: 820, share: 4, color: '#64748B' },
];

export const PROVIDER_RECORDS_BASE: ModelProviderRecord[] = [
  {
    id: 'prov_gemini',
    name: 'Gemini Text Gateway',
    endpoint: '/api/ai/chat · gemini-helium',
    capability: 'Chat, Code, Translate, Docs, Tutor',
    status: 'Unconfigured',
    note: 'Server proxy ready. Reflects live GEMINI_API_KEY configuration.',
  },
  {
    id: 'prov_image',
    name: 'Image Generation Provider',
    endpoint: '/api/ai/images',
    capability: 'Text-to-Image rendering',
    status: 'Unconfigured',
    note: 'Requires a dedicated paid image API key or external provider in production.',
  },
  {
    id: 'prov_django',
    name: 'Django REST Framework Backend',
    endpoint: 'VITE_API_BASE_URL · JWT',
    capability: 'PostgreSQL persistence, RBAC, Billing',
    status: 'Planned (Django)',
    note: 'Centralized apiClient.ts adapter prepared for seamless switch.',
  },
];

export function buildSimulatedChatResponse(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('code') || lower.includes('react') || lower.includes('typescript') || lower.includes('api')) {
    return `**[Simulated Demo Response]** — Connect a live Gemini API key on the server for real generation.

Here is a clean pattern addressing your request:

\`\`\`typescript
interface WorkspaceQuery {
  prompt: string;
  tool: 'chat' | 'code' | 'document' | 'education';
}

export async function dispatchWorkspaceQuery(query: WorkspaceQuery) {
  const response = await fetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: query.prompt }] }),
  });
  if (!response.ok) throw new Error('Backend request failed');
  return response.json();
}
\`\`\`

Key recommendations:
- Keep API calls isolated in a service module so swapping to Django REST Framework requires updating one base URL.
- Validate request payloads on both client and server before sending to any LLM endpoint.`;
  }

  return `**[Simulated Demo Response]** — This reply is generated locally because Demo Mode is active.

Based on your prompt — *"${prompt.trim().slice(0, 140)}"* — here is a structured breakdown you can use to present the workflow:

1. **Clarify the Goal**: Define the target audience, expected output format, and success criteria up front.
2. **Execute Inside One Workspace**: Combine research summaries, code drafts, and multilingual adaptations inside AERTIX AI without losing context.
3. **Verify Before Shipping**: Review factual claims, run unit checks on generated code, and enable server-side API keys before production rollout.

Switch to **Auto (Live API)** in the header toolbar whenever a server-side \`GEMINI_API_KEY\` is configured.`;
}

export function buildSimulatedCodeResponse(
  language: string,
  mode: 'generate' | 'explain' | 'debug',
  prompt: string,
): string {
  const langKey = language.toLowerCase().replace(/[^a-z0-9]/g, '') || 'text';
  if (mode === 'explain') {
    return `**[Simulated Demo Response — Code Explanation (${language})]**

1. **Core Purpose**: The snippet encapsulates input validation and deterministic state updates prior to side effects.
2. **Control Flow**: Early guard returns keep nesting shallow and prevent undefined-value propagation.
3. **Suggested Improvement**: Add explicit timeout/abort handling and typed error codes when integrating with a Django REST API.`;
  }
  if (mode === 'debug') {
    return `**[Simulated Demo Response — Debug Analysis (${language})]**

**Likely Root Cause**: Missing null/boundary validation or unhandled async rejection on the provided snippet.

\`\`\`${langKey}
// Corrected pattern with explicit guard and error boundary
function executeSafely(input) {
  if (!input || String(input).trim().length === 0) {
    throw new Error('Input payload cannot be empty.');
  }
  return { status: 'ok', processed: String(input).trim() };
}
\`\`\`

Verify edge cases with a unit test before deploying to production.`;
  }

  const sampleSnippet =
    language === 'Python'
      ? `from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def generate_completion(request):
    prompt = (request.data.get("prompt") or "").strip()
    if not prompt:
        return Response({"detail": "Prompt is required."}, status=400)
    # Call server-side Gemini adapter using os.environ["GEMINI_API_KEY"]
    return Response({"prompt": prompt, "status": "queued"})`
      : `export function buildApiHeaders(accessToken?: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: \`Bearer \${accessToken}\` } : {}),
  };
}

// Prompt context: ${prompt.trim().slice(0, 80)}`;

  return `**[Simulated Demo Response — Generated ${language}]**

\`\`\`${langKey}
${sampleSnippet}
\`\`\`

This template follows clean separation between transport, validation, and domain logic.`;
}

export function buildSimulatedTranslation(text: string, source: string, target: string): string {
  const dictionary: Record<string, Record<string, string>> = {
    Spanish: {
      'One Intelligence. Unlimited Possibilities.': 'Una inteligencia. Posibilidades ilimitadas.',
    },
    French: {
      'One Intelligence. Unlimited Possibilities.': 'Une intelligence. Des possibilités illimitées.',
    },
    German: {
      'One Intelligence. Unlimited Possibilities.': 'Eine Intelligenz. Unbegrenzte Möglichkeiten.',
    },
    Uzbek: {
      'One Intelligence. Unlimited Possibilities.': 'Yagona intellekt. Cheksiz imkoniyatlar.',
    },
  };
  const exact = dictionary[target]?.[text.trim()];
  if (exact) {
    return `${exact}\n\n[Demo translation preview · ${source} → ${target}]`;
  }
  return `[Demo preview — no live translation API connected in Demo Mode]\n\nTarget language: ${target} (from ${source})\nOriginal text:\n"${text.trim()}"\n\nSwitch to Live API mode with GEMINI_API_KEY configured for real neural translation.`;
}

export function buildSimulatedEducation(
  subject: string,
  level: string,
  mode: 'explain' | 'practice',
  topic: string,
): { content?: string; questions?: PracticeQuestion[] } {
  if (mode === 'practice') {
    return {
      questions: [
        {
          prompt: `In ${subject} (${level}), what is the primary advantage of separating API service logic from UI components?`,
          options: [
            'It allows switching backend providers without rewriting UI screens',
            'It removes the need for error handling completely',
            'It embeds secret API keys safely in the browser',
            'It eliminates all network latency automatically',
          ],
          correctIndex: 0,
          explanation:
            'Centralizing API calls in a service layer decouples presentation from transport, making future migrations (e.g., to Django REST Framework) straightforward.',
        },
        {
          prompt: `Which approach best handles long-running requests in a responsive workspace interface?`,
          options: [
            'Blocking the main thread until the response completes',
            'Passing an AbortSignal so users can cancel generation at any time',
            'Reloading the full browser window after every prompt',
            'Storing secrets directly in localStorage',
          ],
          correctIndex: 1,
          explanation:
            'AbortController and AbortSignal let the UI safely stop in-flight HTTP requests and keep the workspace responsive.',
        },
        {
          prompt: `When presenting ${topic || 'an AI feature'} in a client demo without a connected provider, what should the UI do?`,
          options: [
            'Hide failures and pretend real production output was generated',
            'Clearly label simulated outputs as Demo Mode',
            'Ask visitors to paste secret API keys into a modal form',
            'Disable all navigation links on the page',
          ],
          correctIndex: 1,
          explanation:
            'Transparency builds client trust: clearly distinguish live responses from simulated demo previews.',
        },
      ],
    };
  }

  return {
    content: `**[Simulated Demo Lesson — ${subject} · ${level}]**

### Understanding: ${topic}

**Core Intuition**
Think of **${topic}** as a structured system where each layer has one clear responsibility: inputs are validated, transformed through predictable rules, and returned in a consistent format.

**Worked Example**
1. Break the problem into measurable sub-tasks.
2. Test edge cases with small, deterministic inputs first.
3. Combine the verified building blocks into the complete workflow.

**Quick Self-Check**
Try explaining **${topic}** in two plain sentences without using technical jargon — then switch to **Practice Mode** to test your recall.`,
  };
}
