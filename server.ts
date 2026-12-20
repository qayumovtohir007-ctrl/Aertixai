import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sendMissingKey(res: Response) {
  res.status(503).json({
    error: 'GEMINI_NOT_CONFIGURED',
    message:
      'Live Gemini API is not configured on this server. Enable Simulated Demo Mode in the workspace to continue exploring with clearly labeled demo outputs.',
  });
}

function handleGeminiError(res: Response, err: unknown) {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch = raw.match(/\b(400|401|403|404|429|500|503)\b/);
  const status = statusMatch ? Number(statusMatch[1]) : 500;
  let message = 'The AI provider returned an error. Please try again.';
  if (raw.includes('API_KEY_INVALID') || status === 403) {
    message = 'API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.';
  } else if (status === 429 || raw.includes('RESOURCE_EXHAUSTED')) {
    message = 'API quota limit reached. Try again shortly or switch to Simulated Demo Mode.';
  }
  res.status(status >= 400 && status < 600 ? status : 500).json({
    error: 'GEMINI_API_ERROR',
    message,
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/ai/status', (_req: Request, res: Response) => {
    const geminiConfigured = getGeminiClient() !== null;
    res.json({
      geminiConfigured,
      imageProviderConnected: false,
      model: geminiConfigured ? 'gemini-helium' : null,
      backendMode: 'express-proxy',
      djangoTargetReady: true,
    });
  });

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      sendMissingKey(res);
      return;
    }

    const { messages, systemInstruction } = req.body as {
      messages?: Array<{ role: 'user' | 'assistant'; content: string }>;
      systemInstruction?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Messages array is required.' });
      return;
    }

    const transcript = messages
      .slice(-12)
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${String(m.content || '').slice(0, 6000)}`)
      .join('\n\n');

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: transcript,
        system_instruction:
          systemInstruction ||
          'You are AERTIX AI, a precise, helpful universal workspace assistant. Format answers cleanly with Markdown headings, bullet lists, and fenced code blocks with language identifiers when appropriate.',
        store: false,
      });

      res.json({
        content: interaction.output_text?.trim() || 'No text output was returned.',
        model: 'gemini-helium',
        isDemo: false,
      });
    } catch (err) {
      handleGeminiError(res, err);
    }
  });

  app.post('/api/ai/code', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      sendMissingKey(res);
      return;
    }

    const { language, mode, prompt } = req.body as {
      language?: string;
      mode?: 'generate' | 'explain' | 'debug';
      prompt?: string;
    };

    if (!prompt?.trim()) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Prompt is required.' });
      return;
    }

    const safeLang = String(language || 'TypeScript').slice(0, 40);
    const safeMode = mode === 'explain' || mode === 'debug' ? mode : 'generate';
    const taskPrompt =
      safeMode === 'explain'
        ? `Explain the following ${safeLang} code clearly step by step, highlighting architecture, edge cases, and potential improvements:\n\n${prompt}`
        : safeMode === 'debug'
          ? `Debug the following ${safeLang} issue. Identify the root cause, explain why it happens, and provide the corrected code in a fenced ${safeLang.toLowerCase()} block:\n\n${prompt}`
          : `Write clean, production-grade ${safeLang} code for the following requirement. Include brief inline rationale and a fenced ${safeLang.toLowerCase()} block:\n\n${prompt}`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: taskPrompt,
        system_instruction:
          'You are AERTIX Code Assistant, a senior staff software engineer. Always wrap code in proper Markdown fenced code blocks with the language name.',
        store: false,
      });
      res.json({
        content: interaction.output_text?.trim() || '',
        model: 'gemini-helium',
        isDemo: false,
      });
    } catch (err) {
      handleGeminiError(res, err);
    }
  });

  app.post('/api/ai/translate', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      sendMissingKey(res);
      return;
    }

    const { text, sourceLanguage, targetLanguage, tone } = req.body as {
      text?: string;
      sourceLanguage?: string;
      targetLanguage?: string;
      tone?: string;
    };

    if (!text?.trim() || !targetLanguage) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Text and target language are required.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Translate from ${sourceLanguage || 'auto-detected language'} to ${targetLanguage} using a ${tone || 'natural professional'} tone. Return only the translated text without quotes or preamble.\n\n${text}`,
        system_instruction:
          'You are a precision multilingual translator. Preserve formatting, punctuation, and technical terms accurately.',
        store: false,
      });
      res.json({
        translatedText: interaction.output_text?.trim() || '',
        model: 'gemini-helium',
        isDemo: false,
      });
    } catch (err) {
      handleGeminiError(res, err);
    }
  });

  app.post('/api/ai/document', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      sendMissingKey(res);
      return;
    }

    const { documentTitle, documentText, task, question } = req.body as {
      documentTitle?: string;
      documentText?: string;
      task?: 'summarize' | 'qa';
      question?: string;
    };

    if (!documentText?.trim()) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Document content is required.' });
      return;
    }

    const safeDoc = String(documentText).slice(0, 24000);
    const input =
      task === 'qa'
        ? `Document: "${documentTitle || 'Uploaded Document'}"\n\n${safeDoc}\n\nQuestion: ${question || 'Provide the main findings.'}\n\nAnswer concisely based only on the document content.`
        : `Summarize the following document ("${documentTitle || 'Uploaded Document'}") with: 1) Executive Summary, 2) Key Takeaways (bulleted), 3) Action Items or Open Questions.\n\n${safeDoc}`;

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input,
        system_instruction:
          'You are AERTIX Document Assistant. Ground every claim strictly in the provided document text.',
        store: false,
      });
      res.json({
        content: interaction.output_text?.trim() || '',
        model: 'gemini-helium',
        isDemo: false,
      });
    } catch (err) {
      handleGeminiError(res, err);
    }
  });

  app.post('/api/ai/education', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      sendMissingKey(res);
      return;
    }

    const { subject, level, mode, question } = req.body as {
      subject?: string;
      level?: string;
      mode?: 'explain' | 'practice';
      question?: string;
    };

    if (!question?.trim()) {
      res.status(400).json({ error: 'INVALID_REQUEST', message: 'Question or topic is required.' });
      return;
    }

    try {
      if (mode === 'practice') {
        const interaction = await ai.interactions.create({
          model: 'gemini-helium',
          input: `Create 3 multiple-choice practice questions on "${question}" in the subject of ${subject || 'General Science'} tailored to ${level || 'Intermediate'} level.`,
          system_instruction: 'You are an expert curriculum designer returning valid JSON quiz questions.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      prompt: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      correctIndex: { type: 'integer' },
                      explanation: { type: 'string' },
                    },
                    required: ['prompt', 'options', 'correctIndex', 'explanation'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });
        const parsed = JSON.parse(interaction.output_text?.trim() || '{"questions":[]}');
        res.json({ questions: parsed.questions ?? [], model: 'gemini-helium', isDemo: false });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Subject: ${subject || 'General'}\nLevel: ${level || 'Intermediate'}\nQuestion: ${question}\n\nProvide a clear structured explanation with intuition, a concrete example, and a quick self-check prompt.`,
        system_instruction:
          'You are AERTIX Education Assistant, a patient and rigorous tutor who adapts explanations precisely to the learner level.',
        store: false,
      });
      res.json({
        content: interaction.output_text?.trim() || '',
        model: 'gemini-helium',
        isDemo: false,
      });
    } catch (err) {
      handleGeminiError(res, err);
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname);
    const indexHtml = fs.existsSync(path.join(distPath, 'index.html'))
      ? path.join(distPath, 'index.html')
      : path.resolve(process.cwd(), 'dist', 'index.html');
    const staticRoot = path.dirname(indexHtml);

    app.use(express.static(staticRoot));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(indexHtml);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AERTIX AI server running on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start AERTIX AI server:', err);
  process.exit(1);
});
