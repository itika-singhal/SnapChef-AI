import React, { useState } from 'react';
import { Check, Pencil, Plus, Sparkles, X } from 'lucide-react';
import { DIET_GOALS, DietGoal } from '../types/snapchef';

interface IngredientVerificationDrawerProps {
  isOpen: boolean;
  imagePreviewUrl: string;
  ingredients: string[];
  dietGoal: DietGoal;
  detectionMode: 'gemini' | 'mock';
  noticeMessage?: string;
  onChangeIngredients: (next: string[]) => void;
  onChangeDietGoal: (goal: DietGoal) => void;
  onClose: () => void;
  onGenerateRecipes: () => void;
}

const QUICK_PANTRY_STAPLES = [
  'Olive Oil',
  'Garlic',
  'Onion',
  'Avocado',
  'Chickpeas',
  'Cheddar Cheese',
];

export const IngredientVerificationDrawer: React.FC<
  IngredientVerificationDrawerProps
> = ({
  isOpen,
  imagePreviewUrl,
  ingredients,
  dietGoal,
  detectionMode,
  noticeMessage,
  onChangeIngredients,
  onChangeDietGoal,
  onClose,
  onGenerateRecipes,
}) => {
  const [newItemText, setNewItemText] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');

  if (!isOpen) return null;

  const handleRemove = (index: number) => {
    onChangeIngredients(ingredients.filter((_, i) => i !== index));
    if (editingIndex === index) {
      setEditingIndex(null);
    }
  };

  const handleStartEdit = (index: number) => {
    setEditingIndex(index);
    setEditingValue(ingredients[index]);
  };

  const handleCommitEdit = () => {
    if (editingIndex === null) return;
    const trimmed = editingValue.trim();
    if (!trimmed) {
      handleRemove(editingIndex);
    } else {
      const updated = [...ingredients];
      updated[editingIndex] = trimmed;
      onChangeIngredients(Array.from(new Set(updated)));
    }
    setEditingIndex(null);
    setEditingValue('');
  };

  const handleAddItem = (rawValue: string) => {
    const clean = rawValue.trim();
    if (!clean) return;
    const exists = ingredients.some(
      (item) => item.toLowerCase() === clean.toLowerCase()
    );
    if (!exists) {
      onChangeIngredients([...ingredients, clean]);
    }
    setNewItemText('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddItem(newItemText);
  };

  const availableQuickAdds = QUICK_PANTRY_STAPLES.filter(
    (staple) =>
      !ingredients.some((item) => item.toLowerCase() === staple.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1B2420]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Verify Detected Ingredients"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full max-w-[430px] max-h-[90dvh] bg-[#FAF9F6] rounded-t-[32px] border-t border-[#EAE7E0] shadow-2xl flex flex-col"
      >
        {/* Drag Handle */}
        <div className="pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-11 h-1.5 rounded-full bg-[#D8D4CA]" />
        </div>

        {/* Drawer Header */}
        <div className="px-5 py-3 flex items-center justify-between gap-3 border-b border-[#EAE7E0] bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {imagePreviewUrl && (
              <img
                src={imagePreviewUrl}
                alt="Scanned fridge preview"
                className="w-12 h-12 rounded-2xl object-cover border border-[#EAE7E0] shrink-0"
              />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-extrabold text-[#1B2420] truncate">
                  Verify Ingredients
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[11px] font-bold shrink-0">
                  {ingredients.length}
                </span>
              </div>
              <p className="text-[12px] text-[#64706A]">
                {detectionMode === 'gemini'
                  ? 'Detected by Gemini Vision · Tap any pill to edit'
                  : 'Demo Vision preview · Tap any pill to edit'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="haptic-btn w-11 h-11 rounded-full bg-[#FAF9F6] border border-[#EAE7E0] flex items-center justify-center text-[#64706A] hover:text-[#1B2420]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {noticeMessage && (
            <div className="rounded-2xl bg-[#FDF0EC] border border-[#F5D3C7] px-3.5 py-2.5 text-[12px] text-[#B84D31] font-medium">
              {noticeMessage}
            </div>
          )}

          {/* Editable Ingredient Pills */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-[#1B2420]">
                Detected Items
              </span>
              <span className="text-[12px] text-[#64706A]">
                Tap name to rename
              </span>
            </div>

            {ingredients.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-[#DFDCD3] p-4 text-center text-[13px] text-[#64706A]">
                Add at least 1 ingredient below to generate recipes.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {ingredients.map((item, idx) => {
                  const isEditing = editingIndex === idx;
                  if (isEditing) {
                    return (
                      <div
                        key={`edit-${idx}`}
                        className="inline-flex items-center gap-1 min-h-[44px] bg-white border-2 border-[#2D6A4F] rounded-full pl-3.5 pr-1.5"
                      >
                        <input
                          type="text"
                          value={editingValue}
                          onChange={(e) => setEditingValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCommitEdit();
                            }
                            if (e.key === 'Escape') {
                              setEditingIndex(null);
                            }
                          }}
                          autoFocus
                          className="w-28 text-[13px] font-semibold text-[#1B2420] bg-transparent outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleCommitEdit}
                          aria-label="Save edit"
                          className="w-8 h-8 rounded-full bg-[#2D6A4F] text-white flex items-center justify-center"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={`${item}-${idx}`}
                      className="inline-flex items-center min-h-[44px] bg-white border border-[#EAE7E0] rounded-full pl-3.5 pr-1.5 shadow-[0_2px_8px_rgba(27,36,32,0.03)]"
                    >
                      <button
                        type="button"
                        onClick={() => handleStartEdit(idx)}
                        className="inline-flex items-center gap-1.5 py-2 pr-1 text-[13px] font-semibold text-[#1B2420]"
                      >
                        <span>{item}</span>
                        <Pencil className="w-3 h-3 text-[#64706A]/70" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemove(idx)}
                        aria-label={`Remove ${item}`}
                        className="w-8 h-8 rounded-full hover:bg-[#FDF0EC] text-[#64706A] hover:text-[#E07A5F] flex items-center justify-center transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* + Add Item Quick Input */}
          <form onSubmit={handleFormSubmit} className="space-y-2.5">
            <label
              htmlFor="add-ingredient-input"
              className="block text-[13px] font-bold text-[#1B2420]"
            >
              + Add item
            </label>
            <div className="flex gap-2">
              <input
                id="add-ingredient-input"
                type="text"
                value={newItemText}
                onChange={(e) => setNewItemText(e.target.value)}
                placeholder="e.g., Avocado, Rice, Tofu..."
                className="flex-1 min-h-[48px] px-4 rounded-2xl bg-white border border-[#EAE7E0] text-[14px] text-[#1B2420] placeholder:text-[#64706A]/65 focus:outline-none focus:border-[#2D6A4F]"
              />
              <button
                type="submit"
                disabled={!newItemText.trim()}
                className="haptic-btn min-h-[48px] min-w-[52px] px-4 rounded-2xl bg-[#2D6A4F] disabled:bg-[#2D6A4F]/40 text-white font-semibold text-[14px] flex items-center justify-center gap-1"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            </div>

            {availableQuickAdds.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
                <span className="text-[11px] font-medium text-[#64706A] shrink-0 mr-1">
                  Quick add:
                </span>
                {availableQuickAdds.map((staple) => (
                  <button
                    key={staple}
                    type="button"
                    onClick={() => handleAddItem(staple)}
                    className="haptic-btn shrink-0 min-h-[36px] px-3 rounded-full bg-[#EAF4EE]/70 hover:bg-[#EAF4EE] text-[#2D6A4F] text-[12px] font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    {staple}
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* Diet Goal Selector inside drawer */}
          <div className="space-y-2">
            <span className="block text-[13px] font-bold text-[#1B2420]">
              Goal Preference
            </span>
            <div className="flex flex-wrap gap-2">
              {DIET_GOALS.map((goal) => {
                const active = dietGoal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => onChangeDietGoal(goal)}
                    className={`haptic-btn min-h-[40px] px-3.5 rounded-full text-[12px] font-semibold border ${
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
          </div>
        </div>

        {/* Sticky Bottom CTA */}
        <div className="px-5 pt-3 pb-safe bg-white border-t border-[#EAE7E0] shrink-0">
          <button
            type="button"
            disabled={ingredients.length === 0}
            onClick={onGenerateRecipes}
            className="haptic-btn w-full min-h-[54px] rounded-2xl bg-[#2D6A4F] hover:bg-[#214E3A] disabled:bg-[#2D6A4F]/40 text-white font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(45,106,79,0.28)]"
          >
            <Sparkles className="w-5 h-5" />
            Generate 3 Smart Recipes
          </button>
        </div>
      </div>
    </div>
  );
};
