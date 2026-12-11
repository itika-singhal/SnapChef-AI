import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { GenerationStage } from '../types/snapchef';

interface RecipeSkeletonLoaderProps {
  stage: GenerationStage;
}

const STAGES: Array<{ key: Exclude<GenerationStage, 'idle'>; label: string }> = [
  { key: 'scanning', label: 'Scanning ingredients...' },
  { key: 'macros', label: 'Calculating macros...' },
  { key: 'curating', label: 'Curating 3 recipes...' },
];

export const RecipeSkeletonLoader: React.FC<RecipeSkeletonLoaderProps> = ({
  stage,
}) => {
  const currentIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key === stage)
  );
  const currentLabel = STAGES[currentIdx]?.label ?? 'Curating 3 recipes...';

  return (
    <div className="px-4 pt-safe pb-32 space-y-5 animate-fade-in">
      {/* AI Step Progress Card */}
      <div className="bg-white rounded-3xl border border-[#EAE7E0] shadow-[0_8px_24px_rgba(27,36,32,0.05)] p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EAF4EE] text-[#2D6A4F] flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[16px] font-extrabold text-[#1B2420]">
              {currentLabel}
            </p>
            <p className="text-[13px] text-[#64706A]">
              Tailoring portions, prep time & missing items
            </p>
          </div>
        </div>

        {/* 3 Step Indicators */}
        <div className="space-y-2 pt-1">
          {STAGES.map((item, idx) => {
            const done = idx < currentIdx;
            const active = idx === currentIdx;
            return (
              <div key={item.key} className="flex items-center gap-2.5 text-[13px]">
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors ${
                    done
                      ? 'bg-[#2D6A4F] text-white'
                      : active
                        ? 'bg-[#EAF4EE] text-[#2D6A4F] ring-2 ring-[#2D6A4F]/30'
                        : 'bg-[#F2EFE9] text-[#64706A]'
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : idx + 1}
                </span>
                <span
                  className={
                    active
                      ? 'font-semibold text-[#1B2420]'
                      : done
                        ? 'text-[#2D6A4F] font-medium'
                        : 'text-[#64706A]'
                  }
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3 Skeleton Recipe Cards */}
      <div className="space-y-4">
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className="bg-white rounded-3xl border border-[#EAE7E0] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <div className="h-6 w-32 rounded-full skeleton-shimmer" />
              <div className="h-8 w-8 rounded-full skeleton-shimmer" />
            </div>
            <div className="h-6 w-4/5 rounded-xl skeleton-shimmer" />
            <div className="h-4 w-full rounded-lg skeleton-shimmer" />
            <div className="flex gap-2 pt-1">
              <div className="h-7 w-20 rounded-full skeleton-shimmer" />
              <div className="h-7 w-20 rounded-full skeleton-shimmer" />
              <div className="h-7 w-24 rounded-full skeleton-shimmer" />
            </div>
            <div className="pt-2 flex gap-2">
              <div className="h-12 flex-1 rounded-2xl skeleton-shimmer" />
              <div className="h-12 flex-1 rounded-2xl skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
