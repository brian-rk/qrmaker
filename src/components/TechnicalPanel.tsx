import React from 'react';
import type { ErrorCorrectionLevel, QrConfig } from '../types/qr';

interface TechnicalPanelProps {
  config: QrConfig;
  onChange: (patch: Partial<QrConfig>) => void;
}

const ECC_OPTIONS: { level: ErrorCorrectionLevel; recovery: string; note: string }[] = [
  { level: 'L', recovery: '7%', note: 'Lowest density, clean screens only' },
  { level: 'M', recovery: '15%', note: 'Balanced default for general print' },
  { level: 'Q', recovery: '25%', note: 'High durability for signage & flyers' },
  { level: 'H', recovery: '30%', note: 'Required for logos & outdoor wear' },
];

const RESOLUTION_OPTIONS: { size: 512 | 1024 | 2048 | 4096; label: string; tag: string }[] = [
  { size: 512, label: '512px', tag: 'Web & UI' },
  { size: 1024, label: '1024px', tag: 'Social' },
  { size: 2048, label: '2048px', tag: 'Print 300 DPI' },
  { size: 4096, label: '4096px', tag: 'Large Format' },
];

export const TechnicalPanel: React.FC<TechnicalPanelProps> = ({ config, onChange }) => {
  return (
    <div className="space-y-6">
      {/* Error Correction */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#363E4D]">Reed-Solomon Error Correction</span>
          <span className="font-mono text-[11px] text-[#646F82]">ISO/IEC 18004</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ECC_OPTIONS.map((opt) => {
            const active = config.ecc === opt.level;
            return (
              <button
                key={opt.level}
                type="button"
                onClick={() => onChange({ ecc: opt.level })}
                className={`rounded-lg border p-3 text-left transition-all cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'border-[#1B4DFF] bg-[#EEF2FF] ring-1 ring-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] hover:border-[#BFC7D5]'
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <span className={`text-sm font-bold ${active ? 'text-[#1B4DFF]' : 'text-[#11141A]'}`}>
                    Level {opt.level}
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#525B6A]">{opt.recovery}</span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#525B6A]">{opt.note}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiet Zone */}
      <div className="border-t border-[#E6EAF0] pt-5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-[#363E4D]">Quiet Zone (Outer Margin)</span>
          <span className="font-mono text-xs font-semibold text-[#11141A]">{config.margin}px</span>
        </div>
        <input
          type="range"
          min={0}
          max={40}
          step={2}
          value={config.margin}
          onChange={(e) => onChange({ margin: Number(e.target.value) })}
          className="w-full"
        />
        <p className="mt-1.5 text-xs text-[#646F82]">
          ISO guidelines recommend at least 12px–16px of clear border around the finder patterns so smartphone cameras separate the grid from surrounding artwork.
        </p>
      </div>

      {/* Export Resolution */}
      <div className="border-t border-[#E6EAF0] pt-5">
        <span className="block text-xs font-semibold text-[#363E4D] mb-2">
          Raster Export Resolution (PNG / WebP / JPEG)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RESOLUTION_OPTIONS.map((opt) => {
            const active = config.exportSize === opt.size;
            return (
              <button
                key={opt.size}
                type="button"
                onClick={() => onChange({ exportSize: opt.size })}
                className={`rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[#1B4DFF] bg-[#EEF2FF] text-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] text-[#11141A] hover:border-[#BFC7D5]'
                }`}
              >
                <div className="font-mono text-xs font-bold">{opt.label}</div>
                <div className="text-[11px] text-[#525B6A] mt-0.5">{opt.tag}</div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-[#646F82]">
          SVG downloads are infinitely scalable vectors independent of pixel resolution.
        </p>
      </div>
    </div>
  );
};
