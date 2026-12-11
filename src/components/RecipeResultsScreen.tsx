import React from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Heart,
  Pencil,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import { DietGoal, Recipe } from '../types/snapchef';

interface RecipeResultsScreenProps {
  recipes: Recipe[];
  ingredients: string[];
  dietGoal: DietGoal;
  savedRecipeIds: Set<string>;
  groceryItemNames: Set<string>;
  noticeMessage?: string;
  onBackToScanner: () => void;
  onEditIngredients: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onToggleSaveRecipe: (recipe: Recipe) => void;
  onAddMissingToGrocery: (recipe: Recipe) => void;
}

export const RecipeResultsScreen: React.FC<RecipeResultsScreenProps> = ({
  recipes,
  ingredients,
  dietGoal,
  savedRecipeIds,
  groceryItemNames,
  noticeMessage,
  onBackToScanner,
  onEditIngredients,
  onSelectRecipe,
  onToggleSaveRecipe,
  onAddMissingToGrocery,
}) => {
  return (
    <div className="pb-32 animate-fade-in">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-20 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE7E0]/80 px-4 pt-safe pb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToScanner}
          className="haptic-btn min-h-[48px] px-3.5 rounded-2xl bg-white border border-[#EAE7E0] text-[#1B2420] font-semibold text-[13px] flex items-center gap-1.5 shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <button
          type="button"
          onClick={onEditIngredients}
          className="haptic-btn min-h-[48px] px-3.5 rounded-2xl bg-[#EAF4EE] text-[#2D6A4F] font-semibold text-[13px] flex items-center gap-1.5"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit Ingredients ({ingredients.length})
        </button>
      </header>

      <div className="px-4 pt-4 space-y-5">
        {/* Summary Header */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[11px] font-bold">
              <Sparkles className="w-3 h-3" />
              {dietGoal}
            </span>
            <span className="text-[12px] text-[#64706A]">
              {recipes.length} curated meals
            </span>
          </div>
          <h1 className="text-[24px] font-extrabold text-[#1B2420] leading-tight">
            Your Smart Recipes
          </h1>
          <p className="text-[14px] text-[#64706A] truncate">
            Using: {ingredients.join(', ')}
          </p>
        </div>

        {noticeMessage && (
          <div className="rounded-2xl bg-[#FDF0EC] border border-[#F5D3C7] px-4 py-3 text-[12px] text-[#B84D31] font-medium">
            {noticeMessage}
          </div>
        )}

        {/* 3 Recipe Cards */}
        <div className="space-y-4">
        {recipes.map((recipe) => {
          const isSaved = savedRecipeIds.has(recipe.id);
          const missingCount = recipe.missingIngredients.length;
          const allMissingInGrocery =
            missingCount > 0 &&
            recipe.missingIngredients.every((item) =>
              groceryItemNames.has(item.trim().toLowerCase())
            );

          return (
            <article
              key={recipe.id}
              className="bg-white rounded-[26px] border border-[#EAE7E0] shadow-[0_8px_24px_rgba(27,36,32,0.05)] p-5 space-y-4"
            >
              {/* Top Badges + Favorite Button */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[12px] font-bold">
                    Uses {recipe.matchScore}% of your items
                  </span>

                  {missingCount > 0 ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FDF0EC] text-[#C85C3F] text-[12px] font-bold">
                      Missing {missingCount}{' '}
                      {missingCount === 1 ? 'item' : 'items'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[12px] font-bold">
                      Ready to cook!
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSaveRecipe(recipe)}
                  aria-label={isSaved ? 'Remove from saved' : 'Save recipe'}
                  className={`haptic-btn w-12 h-12 -mt-1 -mr-1 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isSaved
                      ? 'bg-[#FDF0EC] text-[#E07A5F]'
                      : 'bg-[#FAF9F6] text-[#64706A] hover:text-[#E07A5F]'
                  }`}
                >
                  <Heart
                    className="w-5 h-5"
                    fill={isSaved ? '#E07A5F' : 'none'}
                  />
                </button>
              </div>

              {/* Title & Description */}
              <div
                onClick={() => onSelectRecipe(recipe)}
                className="cursor-pointer space-y-1.5"
              >
                <h2 className="text-[19px] font-extrabold text-[#1B2420] leading-snug">
                  {recipe.title}
                </h2>
                <p className="text-[14px] text-[#64706A] leading-relaxed">
                  {recipe.tagline}
                </p>
              </div>

              {/* Prep Time + Macro Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] text-[12px] font-semibold text-[#1B2420]">
                  <Clock className="w-3.5 h-3.5 text-[#2D6A4F]" />
                  {recipe.prepTimeMinutes} min
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] text-[12px] font-semibold text-[#1B2420]">
                  <Flame className="w-3.5 h-3.5 text-[#E07A5F]" />
                  {recipe.calories} kcal
                </span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] text-[12px] font-semibold text-[#2D6A4F]">
                  {recipe.proteinGrams}g protein
                </span>
              </div>

              {/* Card Action Row */}
              <div className="pt-1 flex items-center gap-2.5">
                {missingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onAddMissingToGrocery(recipe)}
                    disabled={allMissingInGrocery}
                    className={`haptic-btn flex-1 min-h-[48px] px-3 rounded-2xl text-[13px] font-semibold flex items-center justify-center gap-1.5 border transition-colors ${
                      allMissingInGrocery
                        ? 'bg-[#EAF4EE] border-[#CBE3D5] text-[#2D6A4F]'
                        : 'bg-[#FDF0EC] hover:bg-[#FAE4DC] border-[#F5D3C7] text-[#B84D31]'
                    }`}
                  >
                    {allMissingInGrocery ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span className="truncate">In Grocery List</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBasket className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          + Add {missingCount} Missing
                        </span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onSelectRecipe(recipe)}
                  className="haptic-btn flex-1 min-h-[48px] px-4 rounded-2xl bg-[#2D6A4F] hover:bg-[#214E3A] text-white text-[13px] font-bold flex items-center justify-center shadow-xs"
                >
                  Start Cooking
                </button>
              </div>
            </article>
          );
        })}
        </div>
      </div>
    </div>
  );
};
