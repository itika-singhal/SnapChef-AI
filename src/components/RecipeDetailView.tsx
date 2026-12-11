import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Heart,
  Pause,
  Play,
  RotateCcw,
  ShoppingBasket,
  Users,
} from 'lucide-react';
import { Recipe } from '../types/snapchef';

interface RecipeDetailViewProps {
  recipe: Recipe;
  isSaved: boolean;
  groceryItemNames: Set<string>;
  onClose: () => void;
  onToggleSave: (recipe: Recipe) => void;
  onAddMissingToGrocery: (recipe: Recipe) => void;
}

interface TimerState {
  remaining: number;
  running: boolean;
  finished: boolean;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio context restrictions
  }
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  isSaved,
  groceryItemNames,
  onClose,
  onToggleSave,
  onAddMissingToGrocery,
}) => {
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [timers, setTimers] = useState<Record<number, TimerState>>(() => {
    const initial: Record<number, TimerState> = {};
    for (const step of recipe.steps) {
      if (step.timerSeconds && step.timerSeconds > 0) {
        initial[step.stepNumber] = {
          remaining: step.timerSeconds,
          running: false,
          finished: false,
        };
      }
    }
    return initial;
  });

  const chimePlayedRef = useRef<Set<number>>(new Set());
  const detailScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (detailScrollRef.current) {
      detailScrollRef.current.scrollTop = 0;
    }
  }, [recipe.id]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimers((prev) => {
        let changed = false;
        const next: Record<number, TimerState> = { ...prev };

        for (const [key, state] of Object.entries(prev)) {
          const stepNum = Number(key);
          if (state.running && state.remaining > 0) {
            changed = true;
            const newRemaining = state.remaining - 1;
            const isNowDone = newRemaining <= 0;
            next[stepNum] = {
              remaining: Math.max(0, newRemaining),
              running: !isNowDone,
              finished: isNowDone,
            };
            if (isNowDone && !chimePlayedRef.current.has(stepNum)) {
              chimePlayedRef.current.add(stepNum);
              playGentleChime();
            }
          }
        }

        return changed ? next : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const toggleStepComplete = (stepNumber: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(stepNumber)) {
        next.delete(stepNumber);
      } else {
        next.add(stepNumber);
      }
      return next;
    });
  };

  const toggleTimer = (stepNumber: number) => {
    setTimers((prev) => {
      const current = prev[stepNumber];
      if (!current) return prev;
      if (current.remaining === 0) return prev;
      return {
        ...prev,
        [stepNumber]: {
          ...current,
          running: !current.running,
          finished: false,
        },
      };
    });
  };

  const resetTimer = (stepNumber: number, originalSeconds: number) => {
    chimePlayedRef.current.delete(stepNumber);
    setTimers((prev) => ({
      ...prev,
      [stepNumber]: {
        remaining: originalSeconds,
        running: false,
        finished: false,
      },
    }));
  };

  const missingCount = recipe.missingIngredients.length;
  const allMissingInGrocery =
    missingCount > 0 &&
    recipe.missingIngredients.every((item) =>
      groceryItemNames.has(item.trim().toLowerCase())
    );
  const progressPct =
    recipe.steps.length > 0
      ? Math.round((completedSteps.size / recipe.steps.length) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center bg-[#FAF9F6]"
      role="dialog"
      aria-modal="true"
      aria-label={recipe.title}
    >
      <div className="w-full max-w-[430px] h-[100dvh] flex flex-col bg-[#FAF9F6] animate-fade-in">
        {/* Sticky Top Header */}
        <header className="px-4 pt-safe pb-3 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE7E0] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="haptic-btn min-h-[48px] px-3.5 rounded-2xl bg-[#FAF9F6] border border-[#EAE7E0] text-[#1B2420] font-semibold text-[13px] flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          <span className="text-[13px] font-bold text-[#2D6A4F]">
            Cooking Mode
          </span>

          <button
            type="button"
            onClick={() => onToggleSave(recipe)}
            className={`haptic-btn min-h-[48px] px-3.5 rounded-2xl border font-semibold text-[13px] flex items-center gap-1.5 transition-colors ${
              isSaved
                ? 'bg-[#FDF0EC] border-[#F5D3C7] text-[#C85C3F]'
                : 'bg-white border-[#EAE7E0] text-[#1B2420]'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isSaved ? '#E07A5F' : 'none'}
              color={isSaved ? '#E07A5F' : '#1B2420'}
            />
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </header>

        {/* Scrollable Cooking Content */}
        <div
          ref={detailScrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-4 py-5 pb-12 space-y-6"
        >
          {/* Title & Metadata */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[12px] font-bold">
                Uses {recipe.matchScore}% of your items
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EAE7E0] text-[12px] font-semibold text-[#64706A]">
                <Clock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                {recipe.prepTimeMinutes} mins
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#EAE7E0] text-[12px] font-semibold text-[#64706A]">
                <Users className="w-3.5 h-3.5 text-[#2D6A4F]" />
                {recipe.servings} serving
              </span>
            </div>

            <h1 className="text-[24px] font-extrabold text-[#1B2420] leading-tight">
              {recipe.title}
            </h1>
            <p className="text-[14px] text-[#64706A] leading-relaxed">
              {recipe.tagline}
            </p>
          </section>

          {/* Macro Breakdown Grid */}
          <section className="grid grid-cols-4 gap-2">
            {[
              { label: 'Calories', value: `${recipe.calories}`, unit: 'kcal' },
              { label: 'Protein', value: `${recipe.proteinGrams}g`, unit: 'macro' },
              { label: 'Carbs', value: `${recipe.carbsGrams}g`, unit: 'macro' },
              { label: 'Fat', value: `${recipe.fatGrams}g`, unit: 'macro' },
            ].map((macro) => (
              <div
                key={macro.label}
                className="bg-white rounded-2xl border border-[#EAE7E0] p-3 text-center"
              >
                <p className="text-[16px] font-extrabold text-[#1B2420]">
                  {macro.value}
                </p>
                <p className="text-[11px] font-medium text-[#64706A] mt-0.5">
                  {macro.label}
                </p>
              </div>
            ))}
          </section>

          {/* Ingredients & Missing Items */}
          <section className="bg-white rounded-3xl border border-[#EAE7E0] p-4 space-y-4">
            <h2 className="text-[16px] font-extrabold text-[#1B2420]">
              Ingredients
            </h2>

            <div className="space-y-2">
              <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D6A4F]">
                In Your Fridge ({recipe.usedIngredients.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {recipe.usedIngredients.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[13px] font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {missingCount > 0 && (
              <div className="pt-3 border-t border-[#F2EFE9] space-y-3">
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#C85C3F]">
                  Missing ({missingCount})
                </p>
                <div className="flex flex-wrap gap-2">
                  {recipe.missingIngredients.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FDF0EC] text-[#B84D31] text-[13px] font-semibold"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onAddMissingToGrocery(recipe)}
                  disabled={allMissingInGrocery}
                  className={`haptic-btn w-full min-h-[48px] rounded-2xl text-[13px] font-bold flex items-center justify-center gap-2 border ${
                    allMissingInGrocery
                      ? 'bg-[#EAF4EE] border-[#CBE3D5] text-[#2D6A4F]'
                      : 'bg-[#E07A5F] hover:bg-[#CF6A4F] border-transparent text-white'
                  }`}
                >
                  {allMissingInGrocery ? (
                    <>
                      <Check className="w-4 h-4" />
                      All Missing Items Added to Grocery List
                    </>
                  ) : (
                    <>
                      <ShoppingBasket className="w-4 h-4" />
                      Add {missingCount} Missing Items to Grocery List
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Interactive Step-by-Step Cooking Mode */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-extrabold text-[#1B2420]">
                Cooking Steps
              </h2>
              <span className="text-[12px] font-semibold text-[#2D6A4F]">
                {completedSteps.size}/{recipe.steps.length} done ({progressPct}%)
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 rounded-full bg-[#EAE7E0] overflow-hidden">
              <div
                className="h-full bg-[#2D6A4F] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-3 pt-1">
              {recipe.steps.map((step) => {
                const isDone = completedSteps.has(step.stepNumber);
                const timer = timers[step.stepNumber];

                return (
                  <div
                    key={step.stepNumber}
                    className={`rounded-3xl border p-4 transition-colors ${
                      isDone
                        ? 'bg-[#EAF4EE]/60 border-[#CBE3D5]'
                        : 'bg-white border-[#EAE7E0] shadow-[0_4px_14px_rgba(27,36,32,0.03)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStepComplete(step.stepNumber)}
                      className="w-full text-left flex items-start gap-3 min-h-[48px]"
                    >
                      <span
                        className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 transition-colors ${
                          isDone
                            ? 'bg-[#2D6A4F] text-white'
                            : 'bg-[#FAF9F6] border border-[#DFDCD3] text-[#1B2420]'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : step.stepNumber}
                      </span>
                      <span
                        className={`text-[14px] leading-relaxed ${
                          isDone
                            ? 'line-through text-[#64706A]'
                            : 'text-[#1B2420] font-medium'
                        }`}
                      >
                        {step.instruction}
                      </span>
                    </button>

                    {/* Built-in Step Countdown Timer */}
                    {step.timerSeconds && step.timerSeconds > 0 && timer && (
                      <div className="mt-3 ml-10 flex items-center justify-between gap-2 rounded-2xl bg-[#FAF9F6] border border-[#EAE7E0] px-3 py-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Clock
                            className={`w-4 h-4 shrink-0 ${
                              timer.finished
                                ? 'text-[#E07A5F] animate-bounce'
                                : timer.running
                                  ? 'text-[#2D6A4F]'
                                  : 'text-[#64706A]'
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-[14px] font-extrabold tabular-nums text-[#1B2420]">
                              {timer.finished
                                ? 'Done!'
                                : formatClock(timer.remaining)}
                            </p>
                            {step.timerLabel && (
                              <p className="text-[11px] text-[#64706A] truncate">
                                {step.timerLabel}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleTimer(step.stepNumber)}
                            disabled={timer.remaining === 0}
                            aria-label={timer.running ? 'Pause timer' : 'Start timer'}
                            className={`haptic-btn min-w-[48px] min-h-[40px] px-3 rounded-xl text-[12px] font-bold flex items-center justify-center gap-1 ${
                              timer.running
                                ? 'bg-[#FDF0EC] text-[#C85C3F]'
                                : 'bg-[#2D6A4F] disabled:bg-[#2D6A4F]/40 text-white'
                            }`}
                          >
                            {timer.running ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                Pause
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5" />
                                Start
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              resetTimer(step.stepNumber, step.timerSeconds!)
                            }
                            aria-label="Reset timer"
                            className="haptic-btn w-10 h-10 rounded-xl bg-white border border-[#EAE7E0] text-[#64706A] flex items-center justify-center"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
