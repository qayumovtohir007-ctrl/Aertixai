import { useState } from 'react';
import { CheckCircle2, GraduationCap, Loader2, XCircle } from 'lucide-react';
import type { PracticeQuestion, ResponseMode } from '../../types';
import { aiService } from '../../services/aiService';
import { calculateQuizScore } from '../../utils/chatLogic';
import { MarkdownRenderer } from '../MarkdownRenderer';

interface EducationAssistantViewProps {
  responseMode: ResponseMode;
  onSwitchToDemoMode: () => void;
}

const SUBJECTS = ['Software Engineering', 'Mathematics', 'Physics', 'Economics', 'Biology', 'Languages'];
const LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'University'];

export function EducationAssistantView({
  responseMode,
  onSwitchToDemoMode,
}: EducationAssistantViewProps) {
  const [subject, setSubject] = useState('Software Engineering');
  const [level, setLevel] = useState('Intermediate');
  const [mode, setMode] = useState<'explain' | 'practice'>('explain');
  const [topic, setTopic] = useState('How JWT authentication works');
  const [explanation, setExplanation] = useState('');
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [meta, setMeta] = useState('');
  const [error, setError] = useState<{ message: string; canSuggestDemo: boolean } | null>(null);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    setError(null);
    setLoading(true);
    setSubmitted(false);
    setAnswers({});
    try {
      const res = await aiService.runEducation(
        { subject, level, mode, question: topic.trim() },
        responseMode,
      );
      setMeta(res.isDemo ? 'Simulated Demo Tutor' : res.model);
      if (mode === 'practice') {
        setQuestions(res.questions || []);
      } else {
        setExplanation(res.content || '');
      }
    } catch (err) {
      setError(aiService.formatErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const score = calculateQuizScore(
    questions.map((q) => q.correctIndex),
    answers,
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#7865FF] dark:text-[#23C8E8] mb-1">
            Tool 06 · Learning
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Education Assistant
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Learn complex subjects step by step or switch to Practice Mode for graded multiple-choice quizzes.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start">
          <button
            type="button"
            onClick={() => setMode('explain')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'explain'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Learn Mode
          </button>
          <button
            type="button"
            onClick={() => setMode('practice')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              mode === 'practice'
                ? 'bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Practice Mode
          </button>
        </div>
      </div>

      <form
        onSubmit={handleRun}
        className="p-5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="edu-subject" className="block text-xs font-medium text-[var(--text-secondary)]">
              Subject
            </label>
            <select
              id="edu-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="edu-level" className="block text-xs font-medium text-[var(--text-secondary)]">
              Learning level
            </label>
            <select
              id="edu-level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#7865FF]"
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a question or topic..."
            aria-label="Topic or question"
            className="flex-1 px-4 py-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[#7865FF]"
          />
          <button
            type="submit"
            disabled={!topic.trim() || loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === 'practice' ? 'Generate Quiz' : 'Explain Topic'}
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-sm text-rose-600 dark:text-rose-300 flex items-center justify-between gap-3">
          <span>{error.message}</span>
          {error.canSuggestDemo && (
            <button
              type="button"
              onClick={onSwitchToDemoMode}
              className="px-3 py-1.5 rounded-lg bg-[#7865FF] text-white text-xs font-medium cursor-pointer"
            >
              Use Demo Mode
            </button>
          )}
        </div>
      )}

      {/* Results Area */}
      <div className="p-6 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] min-h-[260px]">
        {loading ? (
          <div className="py-12 flex flex-col items-center gap-2 text-sm text-[var(--text-secondary)]">
            <Loader2 className="h-6 w-6 animate-spin text-[#7865FF] dark:text-[#23C8E8]" />
            <span>Preparing {mode === 'practice' ? 'practice quiz' : 'explanation'}...</span>
          </div>
        ) : mode === 'explain' ? (
          explanation ? (
            <div className="space-y-3">
              {meta && <p className="text-xs text-[var(--text-tertiary)]">{meta} · {subject} · {level}</p>}
              <MarkdownRenderer content={explanation} />
            </div>
          ) : (
            <div className="py-12 text-center space-y-2 text-[var(--text-secondary)]">
              <GraduationCap className="h-8 w-8 mx-auto opacity-50" />
              <p className="text-sm font-medium text-[var(--text-primary)]">Ask anything to begin learning</p>
              <p className="text-xs">Choose your subject and level above, then click Explain Topic.</p>
            </div>
          )
        ) : questions.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-[var(--text-secondary)]">
            <GraduationCap className="h-8 w-8 mx-auto opacity-50" />
            <p className="text-sm font-medium text-[var(--text-primary)]">Generate a practice quiz</p>
            <p className="text-xs">Test your mastery with 3 multiple-choice questions and instant explanations.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="text-xs text-[var(--text-secondary)]">
                {meta} · {questions.length} questions
              </span>
              {submitted && (
                <span className="text-sm font-semibold text-[#7865FF] dark:text-[#23C8E8] tabular-nums">
                  Score: {score.correct}/{score.total} ({score.percentage}%)
                </span>
              )}
            </div>

            {questions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {qIdx + 1}. {q.prompt}
                </p>
                <div className="grid gap-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[qIdx] === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let stateClass =
                      'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[#7865FF]/60';
                    if (submitted) {
                      if (isCorrect) {
                        stateClass = 'bg-emerald-500/12 border-emerald-500/50 text-emerald-700 dark:text-emerald-300';
                      } else if (selected && !isCorrect) {
                        stateClass = 'bg-rose-500/12 border-rose-500/50 text-rose-700 dark:text-rose-300';
                      }
                    } else if (selected) {
                      stateClass = 'bg-[#7865FF]/14 border-[#7865FF] text-[var(--text-primary)]';
                    }
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${stateClass}`}
                      >
                        <span>{opt}</span>
                        {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                        {submitted && selected && !isCorrect && <XCircle className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <p className="text-xs text-[var(--text-secondary)] bg-[var(--bg-elevated)] p-3 rounded-lg">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))}

            <div className="pt-2 flex items-center gap-3">
              {!submitted ? (
                <button
                  type="button"
                  disabled={Object.keys(answers).length < questions.length}
                  onClick={() => setSubmitted(true)}
                  className="px-5 py-2.5 rounded-lg bg-[#7865FF] hover:bg-[#6752F5] disabled:opacity-45 text-white text-sm font-semibold cursor-pointer"
                >
                  Check Answers
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setAnswers({});
                  }}
                  className="px-5 py-2.5 rounded-lg border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
                >
                  Retry Quiz
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
