import React from 'react';
import type { FrameStyle, QrConfig } from '../types/qr';

interface FramePanelProps {
  config: QrConfig;
  onChange: (patch: Partial<QrConfig>) => void;
}

const FRAME_OPTIONS: { id: FrameStyle; label: string; glyph: React.ReactNode }[] = [
  {
    id: 'none',
    label: 'None',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <rect x="6" y="9" width="24" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    id: 'ribbon-bottom',
    label: 'Bottom Tag',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <rect x="3" y="3" width="30" height="36" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="8" y="8" width="20" height="19" rx="2" fill="currentColor" opacity="0.18" />
        <rect x="7" y="30" width="22" height="6" rx="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'ribbon-top',
    label: 'Top Tag',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <rect x="3" y="3" width="30" height="36" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="7" y="6" width="22" height="6" rx="2" fill="currentColor" />
        <rect x="8" y="15" width="20" height="19" rx="2" fill="currentColor" opacity="0.18" />
      </svg>
    ),
  },
  {
    id: 'card',
    label: 'Clean Card',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <rect x="3" y="3" width="30" height="36" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <rect x="8" y="8" width="20" height="20" rx="2" fill="currentColor" opacity="0.18" />
        <line x1="8" y1="31" x2="28" y2="31" stroke="currentColor" strokeWidth="1.2" opacity="0.4" />
        <rect x="11" y="34" width="14" height="2.2" rx="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'brackets',
    label: 'Brackets',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <path d="M5 12V5h7M24 5h7v7M5 24v7h7M24 31h7v-7" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <rect x="10" y="10" width="16" height="16" rx="1.5" fill="currentColor" opacity="0.18" />
        <rect x="10" y="35" width="16" height="2.4" rx="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    id: 'ticket',
    label: 'Ticket Stub',
    glyph: (
      <svg viewBox="0 0 36 42" className="w-7 h-8">
        <rect x="3" y="3" width="30" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="8" y="7" width="20" height="19" rx="2" fill="currentColor" opacity="0.18" />
        <rect x="3" y="29" width="30" height="10" rx="2" fill="currentColor" />
      </svg>
    ),
  },
];

const QUICK_CTA = ['SCAN ME', 'JOIN WI-FI', 'VIEW MENU', 'SAVE CONTACT', 'GET DIRECTIONS', 'CHAT NOW'];

export const FramePanel: React.FC<FramePanelProps> = ({ config, onChange }) => {
  return (
    <div className="space-y-5">
      <div>
        <span className="block text-xs font-semibold text-[#363E4D] mb-2.5">Call-to-Action Frame</span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {FRAME_OPTIONS.map((opt) => {
            const active = config.frameStyle === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ frameStyle: opt.id })}
                className={`flex flex-col items-center justify-center gap-1 rounded-lg border py-2.5 px-1.5 transition-all cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'border-[#1B4DFF] bg-[#EEF2FF] text-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] text-[#363E4D] hover:border-[#BFC7D5]'
                }`}
              >
                {opt.glyph}
                <span className="text-[11px] font-semibold">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {config.frameStyle !== 'none' && (
        <div className="space-y-4 border-t border-[#E6EAF0] pt-4">
          <div>
            <label htmlFor="frame-cta" className="block text-xs font-semibold text-[#363E4D] mb-1.5">
              Frame Label Text
            </label>
            <input
              id="frame-cta"
              type="text"
              maxLength={28}
              value={config.frameText}
              onChange={(e) => onChange({ frameText: e.target.value })}
              placeholder="SCAN ME"
              className="w-full rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-3.5 py-2.5 text-sm font-semibold tracking-wide text-[#11141A] placeholder:text-[#7C8698] focus:border-[#1B4DFF] focus:outline-none focus:ring-2 focus:ring-[#1B4DFF]/15"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {QUICK_CTA.map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onChange({ frameText: phrase })}
                  className="rounded-md bg-[#EEF1F6] px-2 py-1 text-[11px] font-semibold text-[#363E4D] hover:bg-[#E1E6EF] hover:text-[#11141A] transition-colors cursor-pointer"
                >
                  {phrase}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
                Frame Accent Color
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
                <input
                  type="color"
                  value={config.frameColor}
                  onChange={(e) => onChange({ frameColor: e.target.value })}
                  className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={config.frameColor.toUpperCase()}
                  onChange={(e) => onChange({ frameColor: e.target.value })}
                  className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
                Label Text Color
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
                <input
                  type="color"
                  value={config.frameTextColor}
                  onChange={(e) => onChange({ frameTextColor: e.target.value })}
                  className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={config.frameTextColor.toUpperCase()}
                  onChange={(e) => onChange({ frameTextColor: e.target.value })}
                  className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-[#646F82]">
            Frames are compiled natively into both vector SVG and high-resolution PNG downloads.
          </p>
        </div>
      )}
    </div>
  );
};
