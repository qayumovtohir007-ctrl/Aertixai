import { useState } from 'react';
import { AlertTriangle, Clock, Image as ImageIcon, Layers, Trash2 } from 'lucide-react';
import { APP_CONFIG } from '../../config/env';
import type { ImageGalleryItem } from '../../types';
import { CURATED_GALLERY_SAMPLES } from '../../services/demoData';
import { ImageWithFallback } from '../ImageWithFallback';

interface ImageGeneratorViewProps {
  onNotify: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
}

const STYLES = ['Editorial Photo', 'Studio Macro', 'Architectural', 'Product Render', 'Minimalist 3D'];
const ASPECT_RATIOS = ['16:9', '4:3', '1:1', '3:4'];

export function ImageGeneratorView({ onNotify }: ImageGeneratorViewProps) {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(STYLES[0]);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [queuedItems, setQueuedItems] = useState<ImageGalleryItem[]>(() => {
    try {
      const saved = localStorage.getItem(APP_CONFIG.storageKeys.imageQueue);
      return saved ? (JSON.parse(saved) as ImageGalleryItem[]) : [];
    } catch {
      return [];
    }
  });

  const handleQueuePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    const item: ImageGalleryItem = {
      id: `queue_${Date.now()}`,
      title: prompt.trim().slice(0, 34),
      prompt: prompt.trim(),
      style,
      aspectRatio,
      source: 'queued_demo',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const next = [item, ...queuedItems];
    setQueuedItems(next);
    localStorage.setItem(APP_CONFIG.storageKeys.imageQueue, JSON.stringify(next));
    setStatusMessage(
      'No image generation provider is connected in this environment. Your prompt was saved to the local demo queue instead of fabricating an output image.',
    );
    setPrompt('');
    onNotify('Prompt queued locally — no image provider connected.', 'warning');
  };

  const handleRemoveQueued = (id: string) => {
    const next = queuedItems.filter((item) => item.id !== id);
    setQueuedItems(next);
    localStorage.setItem(APP_CONFIG.storageKeys.imageQueue, JSON.stringify(next));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
          Tool 03 · Visual Studio
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Image Studio
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Compose structured image prompts, select style presets, and browse curated studio reference assets.
        </p>
      </div>

      {/* Honest Provider Notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <strong>Image provider not connected:</strong> Live text-to-image generation requires a
          billing-enabled image endpoint (configured on your future Django backend or server proxy).
          This interface lets you compose and queue prompts honestly without pretending an image was generated.
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Prompt Controls */}
        <form
          onSubmit={handleQueuePrompt}
          className="lg:col-span-5 p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="img-prompt" className="block text-xs font-medium text-[var(--text-secondary)]">
              Image prompt
            </label>
            <textarea
              id="img-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              placeholder="Describe subject, material, camera framing, lighting, and atmosphere..."
              className="w-full p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] resize-none"
            />
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">Style preset</span>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStyle(item)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    style === item
                      ? 'bg-[#7865FF] border-[#7865FF] text-white'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--text-secondary)]">Aspect ratio</span>
            <div className="grid grid-cols-4 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 rounded-lg font-mono text-xs border transition-colors cursor-pointer ${
                    aspectRatio === ratio
                      ? 'bg-[#7865FF]/15 border-[#7865FF] text-[#7865FF] dark:text-[#23C8E8]'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={!prompt.trim()}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Layers className="h-4 w-4" />
            Generate (Queue Locally)
          </button>

          <div className="pt-2 border-t border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center justify-between">
            <span>Generation status</span>
            <span className="font-medium text-amber-600 dark:text-amber-300">Provider disconnected</span>
          </div>
        </form>

        {/* Gallery & Queue */}
        <div className="lg:col-span-7 space-y-6">
          {statusMessage && (
            <div role="status" className="p-4 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
              {statusMessage}
            </div>
          )}

          {queuedItems.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Saved prompt queue (awaiting provider)
                </h2>
                <span className="text-xs text-[var(--text-tertiary)] tabular-nums">
                  {queuedItems.length} queued
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)] rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)]">
                {queuedItems.map((q) => (
                  <div key={q.id} className="p-4 flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                        <span>Queued · {q.style} · {q.aspectRatio} · {q.createdAt}</span>
                      </div>
                      <p className="text-sm text-[var(--text-primary)]">{q.prompt}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveQueued(q.id)}
                      aria-label={`Remove queued prompt ${q.title}`}
                      className="p-1.5 rounded-md text-[var(--text-tertiary)] hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                Curated studio reference gallery
              </h2>
              <span className="text-xs text-[var(--text-tertiary)]">Pre-bundled sample assets</span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {CURATED_GALLERY_SAMPLES.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl overflow-hidden bg-[var(--bg-card)] border border-[var(--border-subtle)] flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#0D1120]">
                    <ImageWithFallback
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {item.title}
                      </h3>
                      <span className="font-mono text-[11px] text-[var(--text-tertiary)] shrink-0">
                        {item.aspectRatio}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{item.prompt}</p>
                    <div className="pt-1 flex items-center justify-between text-[11px] text-[var(--text-tertiary)]">
                      <span>{item.style} · Sample asset</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPrompt(item.prompt);
                          setStyle(item.style);
                          setAspectRatio(item.aspectRatio);
                        }}
                        className="text-[#7865FF] dark:text-[#23C8E8] hover:underline font-medium cursor-pointer"
                      >
                        Use prompt
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {CURATED_GALLERY_SAMPLES.length === 0 && (
            <div className="p-8 text-center rounded-xl border border-dashed border-[var(--border-subtle)] text-[var(--text-secondary)]">
              <ImageIcon className="h-6 w-6 mx-auto mb-2 opacity-60" />
              No reference assets available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
