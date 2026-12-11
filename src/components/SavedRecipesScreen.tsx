import React, { useState } from 'react';
import { Bookmark, Clock, Flame, Heart } from 'lucide-react';
import { DIET_GOALS, DietGoal, Recipe } from '../types/snapchef';

interface SavedRecipesScreenProps {
  savedRecipes: Recipe[];
  onSelectRecipe: (recipe: Recipe) => void;
  onRemoveSavedRecipe: (recipe: Recipe) => void;
  onGoToScanner: () => void;
}

export const SavedRecipesScreen: React.FC<SavedRecipesScreenProps> = ({
  savedRecipes,
  onSelectRecipe,
  onRemoveSavedRecipe,
  onGoToScanner,
}) => {
  const [filterGoal, setFilterGoal] = useState<DietGoal>('All');

  const filtered =
    filterGoal === 'All'
      ? savedRecipes
      : savedRecipes.filter((r) => r.dietTags.includes(filterGoal));

  return (
    <div className="pb-32 animate-fade-in">
      <header className="sticky top-0 z-20 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE7E0]/70 px-4 pt-safe pb-3 space-y-0.5">
        <h1 className="text-[24px] font-extrabold text-[#1B2420]">
          Saved Recipes
        </h1>
        <p className="text-[14px] text-[#64706A]">
          Available offline anytime · {savedRecipes.length}{' '}
          {savedRecipes.length === 1 ? 'recipe' : 'recipes'}
        </p>
      </header>

      <div className="px-4 pt-4 space-y-5">

      {savedRecipes.length > 0 && (
        <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {DIET_GOALS.map((goal) => {
            const active = filterGoal === goal;
            return (
              <button
                key={goal}
                type="button"
                onClick={() => setFilterGoal(goal)}
                className={`haptic-btn shrink-0 min-h-[42px] px-4 rounded-full text-[13px] font-semibold border ${
                  active
                    ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                    : 'bg-white text-[#64706A] border-[#EAE7E0]'
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>
      )}

      {savedRecipes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE7E0] p-7 text-center space-y-3 mt-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EAF4EE] text-[#2D6A4F] flex items-center justify-center">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-[18px] font-bold text-[#1B2420]">
            No saved recipes yet
          </h2>
          <p className="text-[14px] text-[#64706A] leading-relaxed">
            Tap the heart on any generated recipe to keep it handy offline for busy weeknights.
          </p>
          <button
            type="button"
            onClick={onGoToScanner}
            className="haptic-btn min-h-[48px] px-5 rounded-2xl bg-[#2D6A4F] text-white font-semibold text-[14px] inline-flex items-center justify-center mt-1"
          >
            Scan Your Fridge
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE7E0] p-6 text-center space-y-2">
          <p className="text-[15px] font-bold text-[#1B2420]">
            No saved recipes match "{filterGoal}"
          </p>
          <button
            type="button"
            onClick={() => setFilterGoal('All')}
            className="haptic-btn min-h-[44px] px-4 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[13px] font-semibold"
          >
            Show All Saved
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((recipe) => (
            <article
              key={recipe.id}
              className="bg-white rounded-[24px] border border-[#EAE7E0] shadow-[0_6px_20px_rgba(27,36,32,0.04)] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="text-left flex-1 space-y-1"
                >
                  <h2 className="text-[17px] font-extrabold text-[#1B2420] leading-snug">
                    {recipe.title}
                  </h2>
                  <p className="text-[13px] text-[#64706A] line-clamp-2">
                    {recipe.tagline}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveSavedRecipe(recipe)}
                  aria-label="Remove from saved"
                  className="haptic-btn w-12 h-12 -mt-1 -mr-1 rounded-full bg-[#FDF0EC] text-[#E07A5F] flex items-center justify-center shrink-0"
                >
                  <Heart className="w-5 h-5" fill="#E07A5F" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] text-[12px] font-semibold text-[#1B2420]">
                    <Clock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                    {recipe.prepTimeMinutes}m
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] text-[12px] font-semibold text-[#1B2420]">
                    <Flame className="w-3.5 h-3.5 text-[#E07A5F]" />
                    {recipe.calories} kcal
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[12px] font-bold">
                    {recipe.proteinGrams}g P
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="haptic-btn min-h-[44px] px-4 rounded-2xl bg-[#2D6A4F] text-white text-[13px] font-bold shrink-0"
                >
                  Cook
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};
