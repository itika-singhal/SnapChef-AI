import React, { useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Plus,
  ShoppingBasket,
  Trash2,
} from 'lucide-react';
import { GroceryItem } from '../types/snapchef';

interface GroceryListScreenProps {
  items: GroceryItem[];
  onToggleItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onAddManualItem: (name: string) => void;
  onClearChecked: () => void;
  onGoToScanner: () => void;
}

export const GroceryListScreen: React.FC<GroceryListScreenProps> = ({
  items,
  onToggleItem,
  onDeleteItem,
  onAddManualItem,
  onClearChecked,
  onGoToScanner,
}) => {
  const [newItem, setNewItem] = useState('');
  const [copiedToast, setCopiedToast] = useState(false);

  const uncheckedItems = items.filter((i) => !i.checked);
  const checkedCount = items.length - uncheckedItems.length;

  const formatShareText = (): string => {
    const active = uncheckedItems.length > 0 ? uncheckedItems : items;
    const lines = active.map((item) => `• ${item.name}`);
    return `SnapChef AI Grocery List:\n${lines.join('\n')}`;
  };

  const handleCopy = async () => {
    if (items.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatShareText());
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2000);
    } catch {
      // Fallback if clipboard API restricted
      setCopiedToast(false);
    }
  };

  const handleWhatsAppShare = () => {
    if (items.length === 0) return;
    const text = encodeURIComponent(formatShareText());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newItem.trim();
    if (!clean) return;
    onAddManualItem(clean);
    setNewItem('');
  };

  return (
    <div className="pb-32 animate-fade-in">
      <header className="sticky top-0 z-20 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#EAE7E0]/70 px-4 pt-safe pb-3 flex items-start justify-between gap-2">
        <div>
          <h1 className="text-[24px] font-extrabold text-[#1B2420]">
            Grocery List
          </h1>
          <p className="text-[14px] text-[#64706A]">
            {uncheckedItems.length} remaining · {checkedCount} checked
          </p>
        </div>

        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onClearChecked}
            className="haptic-btn min-h-[44px] px-3.5 rounded-2xl bg-white border border-[#EAE7E0] text-[#64706A] hover:text-[#C85C3F] text-[12px] font-semibold"
          >
            Clear Checked
          </button>
        )}
      </header>

      <div className="px-4 pt-4 space-y-5">

      {/* Manual Quick Add */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add missing item..."
          className="flex-1 min-h-[48px] px-4 rounded-2xl bg-white border border-[#EAE7E0] text-[14px] text-[#1B2420] placeholder:text-[#64706A]/65 focus:outline-none focus:border-[#2D6A4F]"
        />
        <button
          type="submit"
          disabled={!newItem.trim()}
          aria-label="Add grocery item"
          className="haptic-btn min-h-[48px] min-w-[52px] px-4 rounded-2xl bg-[#2D6A4F] disabled:bg-[#2D6A4F]/40 text-white font-semibold flex items-center justify-center"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      {/* Share / Copy Bar */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="haptic-btn min-h-[48px] px-3.5 rounded-2xl bg-white border border-[#EAE7E0] text-[#1B2420] font-semibold text-[13px] flex items-center justify-center gap-2"
          >
            {copiedToast ? (
              <>
                <Check className="w-4 h-4 text-[#2D6A4F]" />
                <span className="text-[#2D6A4F]">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#2D6A4F]" />
                <span>Copy List</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="haptic-btn min-h-[48px] px-3.5 rounded-2xl bg-[#2D6A4F] hover:bg-[#214E3A] text-white font-semibold text-[13px] flex items-center justify-center gap-2 shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share to WhatsApp</span>
          </button>
        </div>
      )}

      {/* List Items */}
      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#EAE7E0] p-7 text-center space-y-3 mt-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FDF0EC] text-[#E07A5F] flex items-center justify-center">
            <ShoppingBasket className="w-6 h-6" />
          </div>
          <h2 className="text-[18px] font-bold text-[#1B2420]">
            Your checklist is empty
          </h2>
          <p className="text-[14px] text-[#64706A] leading-relaxed">
            Scan your fridge and tap “+ Add Missing” on any recipe to build a 1-tap grocery checklist.
          </p>
          <button
            type="button"
            onClick={onGoToScanner}
            className="haptic-btn min-h-[48px] px-5 rounded-2xl bg-[#2D6A4F] text-white font-semibold text-[14px] inline-flex items-center justify-center mt-1"
          >
            Scan Fridge Now
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#EAE7E0] divide-y divide-[#F2EFE9] overflow-hidden shadow-[0_6px_20px_rgba(27,36,32,0.04)]">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 px-4 py-2.5 min-h-[56px]"
            >
              <button
                type="button"
                onClick={() => onToggleItem(item.id)}
                className="flex-1 flex items-center gap-3 text-left min-h-[48px]"
              >
                <span
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                    item.checked
                      ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white'
                      : 'border-[#D5D1C7] bg-[#FAF9F6]'
                  }`}
                >
                  {item.checked && <Check className="w-4 h-4" />}
                </span>

                <div className="min-w-0">
                  <p
                    className={`text-[15px] font-semibold truncate ${
                      item.checked
                        ? 'line-through text-[#64706A]'
                        : 'text-[#1B2420]'
                    }`}
                  >
                    {item.name}
                  </p>
                  {item.recipeTitle && (
                    <p className="text-[11px] text-[#64706A] truncate">
                      For {item.recipeTitle}
                    </p>
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteItem(item.id)}
                aria-label={`Delete ${item.name}`}
                className="haptic-btn w-11 h-11 rounded-xl text-[#64706A] hover:text-[#C85C3F] hover:bg-[#FDF0EC] flex items-center justify-center shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};
