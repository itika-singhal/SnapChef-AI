import React from 'react';
import { Bookmark, Camera, ShoppingBasket } from 'lucide-react';
import { ActiveTab } from '../types/snapchef';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  savedCount: number;
  uncheckedGroceryCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  savedCount,
  uncheckedGroceryCount,
}) => {
  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 flex justify-center pointer-events-none"
    >
      <div className="w-full max-w-[430px] pointer-events-auto bg-white/95 backdrop-blur-md border-t border-[#EAE7E0] shadow-[0_-8px_28px_rgba(27,36,32,0.06)] px-4 pt-2 pb-safe">
        <div className="grid grid-cols-3 items-end gap-2">
          {/* Saved Recipes Tab */}
          <button
            type="button"
            onClick={() => onSelectTab('saved')}
            className={`haptic-btn relative flex flex-col items-center justify-center min-h-[48px] rounded-2xl py-1.5 px-2 transition-colors ${
              activeTab === 'saved'
                ? 'text-[#2D6A4F] font-semibold'
                : 'text-[#64706A] hover:text-[#1B2420]'
            }`}
          >
            <div className="relative">
              <Bookmark
                className="w-5 h-5"
                strokeWidth={activeTab === 'saved' ? 2.4 : 1.9}
                fill={activeTab === 'saved' ? '#EAF4EE' : 'none'}
              />
              {savedCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#2D6A4F] text-white text-[10px] font-bold flex items-center justify-center">
                  {savedCount > 99 ? '99+' : savedCount}
                </span>
              )}
            </div>
            <span className="text-[11px] mt-1 tracking-tight">Saved Recipes</span>
          </button>

          {/* Center Prominent Floating Scan Button */}
          <div className="flex flex-col items-center justify-end -mt-6">
            <button
              type="button"
              onClick={() => onSelectTab('scan')}
              aria-label="Scan Fridge"
              className={`haptic-btn w-14 h-14 rounded-full flex items-center justify-center shadow-[0_8px_22px_rgba(45,106,79,0.34)] border-4 border-[#FAF9F6] transition-colors ${
                activeTab === 'scan'
                  ? 'bg-[#2D6A4F] text-white'
                  : 'bg-[#2D6A4F]/95 text-white hover:bg-[#214E3A]'
              }`}
            >
              <Camera className="w-6 h-6" strokeWidth={2.2} />
            </button>
            <span
              className={`text-[11px] mt-1 tracking-tight ${
                activeTab === 'scan'
                  ? 'text-[#2D6A4F] font-semibold'
                  : 'text-[#64706A] font-medium'
              }`}
            >
              Scan
            </span>
          </div>

          {/* Grocery List Tab */}
          <button
            type="button"
            onClick={() => onSelectTab('grocery')}
            className={`haptic-btn relative flex flex-col items-center justify-center min-h-[48px] rounded-2xl py-1.5 px-2 transition-colors ${
              activeTab === 'grocery'
                ? 'text-[#2D6A4F] font-semibold'
                : 'text-[#64706A] hover:text-[#1B2420]'
            }`}
          >
            <div className="relative">
              <ShoppingBasket
                className="w-5 h-5"
                strokeWidth={activeTab === 'grocery' ? 2.4 : 1.9}
                fill={activeTab === 'grocery' ? '#EAF4EE' : 'none'}
              />
              {uncheckedGroceryCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E07A5F] text-white text-[10px] font-bold flex items-center justify-center">
                  {uncheckedGroceryCount > 99 ? '99+' : uncheckedGroceryCount}
                </span>
              )}
            </div>
            <span className="text-[11px] mt-1 tracking-tight">Grocery List</span>
          </button>
        </div>
      </div>
    </nav>
  );
};
