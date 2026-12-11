import React, { useRef } from 'react';
import {
  Camera,
  ChevronRight,
  Clock,
  ImagePlus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { DIET_GOALS, DietGoal, ScanRecord } from '../types/snapchef';

interface HomeScannerScreenProps {
  selectedDietGoal: DietGoal;
  onSelectDietGoal: (goal: DietGoal) => void;
  onImageFileSelected: (file: File) => void;
  onTrySamplePhoto: () => void;
  isScanningImage: boolean;
  recentScans: ScanRecord[];
  onOpenRecentScan: (scan: ScanRecord) => void;
  isLiveAi: boolean;
  onOpenApiKeyModal: () => void;
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export const HomeScannerScreen: React.FC<HomeScannerScreenProps> = ({
  selectedDietGoal,
  onSelectDietGoal,
  onImageFileSelected,
  onTrySamplePhoto,
  isScanningImage,
  recentScans,
  onOpenRecentScan,
  isLiveAi,
  onOpenApiKeyModal,
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageFileSelected(file);
    }
    e.target.value = '';
  };

  return (
    <div className="px-4 pt-safe pb-32 space-y-6 animate-fade-in">
      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Minimal Header */}
      <header className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#2D6A4F] text-white flex items-center justify-center shadow-sm">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-[20px] font-extrabold text-[#1B2420] leading-tight">
              SnapChef AI
            </h1>
            <p className="text-[12px] text-[#64706A] font-medium">
              Fridge-to-Meal AI Planner
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenApiKeyModal}
          className={`haptic-btn min-h-[38px] px-3 py-1.5 rounded-full text-[12px] font-semibold border flex items-center gap-1.5 ${
            isLiveAi
              ? 'bg-[#EAF4EE] text-[#2D6A4F] border-[#CBE3D5]'
              : 'bg-[#FDF0EC] text-[#C85C3F] border-[#F6D3C8]'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isLiveAi ? 'bg-[#2D6A4F]' : 'bg-[#E07A5F]'
            }`}
          />
          {isLiveAi ? 'Gemini 2.5 Live' : 'Demo Mode'}
        </button>
      </header>

      {/* Hero Scanner Card */}
      <section className="relative overflow-hidden bg-white rounded-[28px] border border-[#EAE7E0] shadow-[0_10px_30px_rgba(27,36,32,0.05)] p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[11px] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Zero-Friction AI Vision
            </span>
            <h2 className="text-[24px] font-extrabold text-[#1B2420] leading-[1.18]">
              Turn your fridge into dinner
            </h2>
            <p className="text-[14px] text-[#64706A] leading-relaxed">
              Snap ingredients, review detected items, and get 3 macro-tuned recipes in seconds.
            </p>
          </div>
        </div>

        {/* Scanning overlay state when analyzing image */}
        {isScanningImage ? (
          <div className="rounded-2xl bg-[#FAF9F6] border border-[#EAE7E0] p-5 flex flex-col items-center justify-center text-center space-y-3 min-h-[172px]">
            <div className="w-12 h-12 rounded-2xl bg-[#2D6A4F]/10 text-[#2D6A4F] flex items-center justify-center animate-pulse">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-[#1B2420]">
                Scanning fridge ingredients...
              </p>
              <p className="text-[13px] text-[#64706A] mt-0.5">
                Identifying produce, proteins & dairy
              </p>
            </div>
            <div className="w-44 h-1.5 rounded-full bg-[#EAE7E0] overflow-hidden">
              <div className="h-full w-2/3 bg-[#2D6A4F] rounded-full animate-pulse" />
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {/* Primary Camera Trigger */}
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="haptic-btn w-full min-h-[54px] rounded-2xl bg-[#2D6A4F] hover:bg-[#214E3A] text-white font-semibold text-[15px] px-4 flex items-center justify-center gap-2.5 shadow-[0_6px_18px_rgba(45,106,79,0.25)]"
            >
              <Camera className="w-5 h-5" />
              Scan Fridge / Ingredients
            </button>

            {/* Secondary Gallery + Sample Demo Row */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="haptic-btn min-h-[48px] rounded-2xl bg-[#FAF9F6] hover:bg-[#F1EFEA] border border-[#EAE7E0] text-[#1B2420] font-semibold text-[13px] px-3 flex items-center justify-center gap-2"
              >
                <ImagePlus className="w-4 h-4 text-[#2D6A4F]" />
                Upload Photo
              </button>

              <button
                type="button"
                onClick={onTrySamplePhoto}
                className="haptic-btn min-h-[48px] rounded-2xl bg-[#FDF0EC] hover:bg-[#FAE4DC] border border-[#F5D3C7] text-[#B84D31] font-semibold text-[13px] px-3 flex items-center justify-center gap-2"
              >
                <img
                  src="/sample-fridge.jpg"
                  alt=""
                  className="w-5 h-5 rounded-md object-cover border border-white/80 shrink-0"
                />
                <span className="truncate">Try Sample Photo</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Quick Diet Goal Filter Pills */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[15px] font-bold text-[#1B2420]">Diet Goal</h3>
          <span className="text-[12px] text-[#64706A]">Applies to next scan</span>
        </div>

        <div className="-mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {DIET_GOALS.map((goal) => {
            const active = selectedDietGoal === goal;
            return (
              <button
                key={goal}
                type="button"
                onClick={() => onSelectDietGoal(goal)}
                className={`haptic-btn shrink-0 min-h-[44px] px-4 rounded-full text-[13px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#2D6A4F] text-white border-[#2D6A4F] shadow-sm'
                    : 'bg-white text-[#64706A] border-[#EAE7E0] hover:border-[#2D6A4F]/40 hover:text-[#1B2420]'
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Scans Horizontal Carousel */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[15px] font-bold text-[#1B2420]">Recent Scans</h3>
          {recentScans.length > 0 && (
            <span className="text-[12px] text-[#64706A]">
              {recentScans.length} saved offline
            </span>
          )}
        </div>

        {recentScans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-[#DFDCD3] p-5 text-center space-y-2">
            <p className="text-[14px] font-semibold text-[#1B2420]">
              No fridge scans yet
            </p>
            <p className="text-[13px] text-[#64706A]">
              Tap <span className="font-semibold text-[#B84D31]">Try Sample Photo</span> above to test the full AI ingredient & recipe flow immediately.
            </p>
          </div>
        ) : (
          <div className="-mx-4 px-4 flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {recentScans.map((scan) => (
              <button
                key={scan.id}
                type="button"
                onClick={() => onOpenRecentScan(scan)}
                className="haptic-btn shrink-0 w-[232px] bg-white rounded-2xl border border-[#EAE7E0] shadow-[0_4px_16px_rgba(27,36,32,0.04)] p-3 text-left flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={scan.imageUrl}
                    alt="Scanned fridge"
                    className="w-14 h-14 rounded-xl object-cover bg-[#FAF9F6] border border-[#EAE7E0] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[10px] font-bold mb-1">
                      {scan.dietGoal}
                    </span>
                    <p className="text-[13px] font-bold text-[#1B2420] truncate">
                      {scan.ingredients.slice(0, 3).join(', ')}
                    </p>
                    <p className="text-[11px] text-[#64706A] flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(scan.createdAt)} · {scan.recipes.length} recipes
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F2EFE9] text-[12px] font-semibold text-[#2D6A4F]">
                  <span>{scan.ingredients.length} ingredients</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
