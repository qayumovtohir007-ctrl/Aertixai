import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Loader2, ShieldAlert } from 'lucide-react';
import type { AuthMode, DemoUser } from '../types';
import { authService } from '../services/authService';
import { ASSET_PATHS } from '../services/demoData';
import { AertixLogo } from './AertixLogo';
import { ImageWithFallback } from './ImageWithFallback';

interface AuthScreenProps {
  initialMode: AuthMode;
  onSuccess: (user: DemoUser, message: string) => void;
  onBackToLanding: () => void;
}

export function AuthScreen({ initialMode, onSuccess, onBackToLanding }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('alex.mercer@aertix.demo');
  const [password, setPassword] = useState('demo1234');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetNotice(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const result = await authService.login(email, password);
        onSuccess(result.user, result.message);
      } else if (mode === 'register') {
        const result = await authService.register(name, email, password);
        onSuccess(result.user, result.message);
      } else {
        const res = await authService.requestPasswordReset(email);
        setResetNotice(res.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete request.');
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await authService.loginAsDemo();
      onSuccess(result.user, result.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] grid lg:grid-cols-12">
      {/* Visual Side Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative overflow-hidden border-r border-[var(--border-subtle)] bg-[#090B14] flex-col justify-between p-12">
        <ImageWithFallback
          src={ASSET_PATHS.galleryArch}
          alt="Minimalist concrete and glass architectural pavilion at twilight"
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B14] via-[#090B14]/55 to-[#090B14]/35" />

        <div className="relative z-10">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to overview
          </button>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <AertixLogo size="lg" className="[&_span]:text-white" />
          <h2 className="font-display text-3xl font-bold text-white tracking-tight leading-tight">
            One workspace for every intelligence workflow.
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            Built with a clean API boundary ready for Python, Django REST Framework, PostgreSQL,
            and JWT rotation in production.
          </p>
        </div>
      </div>

      {/* Form Column */}
      <div className="lg:col-span-6 flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0.92, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="w-full max-w-md space-y-6"
        >
          <div className="flex items-center justify-between lg:hidden">
            <AertixLogo size="sm" />
            <button
              type="button"
              onClick={onBackToLanding}
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Back home
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {mode === 'login'
                ? 'Sign in to AERTIX AI'
                : mode === 'register'
                  ? 'Create a demo account'
                  : 'Reset password'}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              {mode === 'login'
                ? 'Access your local workspace, conversations, and tools.'
                : mode === 'register'
                  ? 'Explore all six AI tools using local browser persistence.'
                  : 'Preview the future Django password reset request flow.'}
            </p>
          </div>

          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              <strong>Local Demo Authentication:</strong> Sessions are saved only in your browser&apos;s
              local storage. Production deployment connects to Django REST + SimpleJWT.
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            {(['login', 'register', 'forgot'] as AuthMode[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setError(null);
                  setResetNotice(null);
                }}
                className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  mode === tab
                    ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab === 'login' ? 'Sign In' : tab === 'register' ? 'Register' : 'Forgot'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nadia Karimova"
                  autoComplete="name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] transition-colors"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)]">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                autoComplete="email"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] transition-colors"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-[#7865FF] dark:text-[#23C8E8] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full px-3.5 py-2.5 pr-11 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}

            {resetNotice && (
              <div role="status" className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-700 dark:text-emerald-300">
                {resetNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>
                {mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                    ? 'Create Demo Account'
                    : 'Preview Password Reset'}
              </span>
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[var(--border-subtle)]" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-xs text-[var(--text-tertiary)] bg-[var(--bg-canvas)]">
                or jump straight in
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleInstantDemo}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Continue as Alex Mercer (Demo Owner)
            <ArrowRight className="h-4 w-4 text-[#7865FF] dark:text-[#23C8E8]" />
          </button>
        </motion.div>
      </div>
    </div>
  );
}
