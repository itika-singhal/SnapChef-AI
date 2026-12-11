import React, { useState } from 'react';
import { KeyRound, Sparkles, X } from 'lucide-react';
import { loadCustomApiKey, saveCustomApiKey } from '../services/storageService';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [apiKey, setApiKey] = useState(() => loadCustomApiKey());

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomApiKey(apiKey);
    onUpdated();
    onClose();
  };

  const handleClear = () => {
    setApiKey('');
    saveCustomApiKey('');
    onUpdated();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1B2420]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Gemini API Settings"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full max-w-[430px] bg-[#FAF9F6] rounded-t-[28px] sm:rounded-[28px] border border-[#EAE7E0] p-5 pb-safe shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#EAF4EE] text-[#2D6A4F] flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-[17px] font-extrabold text-[#1B2420]">
                Gemini 2.5 Flash AI
              </h2>
              <p className="text-[12px] text-[#64706A]">
                Optional key · Demo Mode works offline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full bg-white border border-[#EAE7E0] flex items-center justify-center text-[#64706A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[13px] text-[#64706A] leading-relaxed">
          Configure <code className="px-1.5 py-0.5 rounded bg-white border border-[#EAE7E0] text-[#1B2420]">GEMINI_API_KEY</code> in <code className="px-1.5 py-0.5 rounded bg-white border border-[#EAE7E0] text-[#1B2420]">.env</code> or paste a key below to enable live Gemini multimodal vision. Leave empty to use built-in Demo Mode.
        </p>

        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            className="w-full min-h-[48px] px-4 rounded-2xl bg-white border border-[#EAE7E0] text-[14px] text-[#1B2420] focus:outline-none focus:border-[#2D6A4F]"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleClear}
              className="haptic-btn min-h-[48px] px-4 rounded-2xl bg-white border border-[#EAE7E0] text-[#64706A] font-semibold text-[13px]"
            >
              Use Demo Mode
            </button>
            <button
              type="submit"
              className="haptic-btn flex-1 min-h-[48px] px-4 rounded-2xl bg-[#2D6A4F] text-white font-bold text-[14px] flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Save Key
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
