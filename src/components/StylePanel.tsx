import React from 'react';
import { Swatches, ArrowsClockwise } from '@phosphor-icons/react';
import type { CornerDotStyle, CornerSquareStyle, DotStyle, QrConfig } from '../types/qr';
import { COLOR_PALETTES } from '../data/presets';

interface StylePanelProps {
  config: QrConfig;
  onChange: (patch: Partial<QrConfig>) => void;
}

const DOT_STYLES: { id: DotStyle; label: string; preview: React.ReactNode }[] = [
  {
    id: 'square',
    label: 'Square',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="7" height="7" />
        <rect x="11" y="2" width="7" height="7" />
        <rect x="20" y="11" width="7" height="7" />
        <rect x="2" y="11" width="7" height="7" />
        <rect x="11" y="20" width="7" height="7" />
        <rect x="20" y="20" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: 'rounded',
    label: 'Rounded',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="7" height="7" rx="2.2" />
        <rect x="11" y="2" width="7" height="7" rx="2.2" />
        <rect x="20" y="11" width="7" height="7" rx="2.2" />
        <rect x="2" y="11" width="7" height="7" rx="2.2" />
        <rect x="11" y="20" width="7" height="7" rx="2.2" />
        <rect x="20" y="20" width="7" height="7" rx="2.2" />
      </svg>
    ),
  },
  {
    id: 'dots',
    label: 'Dots',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <circle cx="5.5" cy="5.5" r="3.5" />
        <circle cx="14.5" cy="5.5" r="3.5" />
        <circle cx="23.5" cy="14.5" r="3.5" />
        <circle cx="5.5" cy="14.5" r="3.5" />
        <circle cx="14.5" cy="23.5" r="3.5" />
        <circle cx="23.5" cy="23.5" r="3.5" />
      </svg>
    ),
  },
  {
    id: 'extra-rounded',
    label: 'Fluid',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <rect x="2" y="2" width="16" height="7" rx="3.5" />
        <rect x="2" y="11" width="7" height="16" rx="3.5" />
        <rect x="11" y="20" width="16" height="7" rx="3.5" />
        <circle cx="23.5" cy="14.5" r="3.5" />
      </svg>
    ),
  },
  {
    id: 'classy',
    label: 'Classy',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <path d="M2 2h7v5a2 2 0 0 1-2 2H2V2z" />
        <path d="M11 2h7v7h-5a2 2 0 0 1-2-2V2z" />
        <path d="M2 11h5a2 2 0 0 1 2 2v5H2v-7z" />
        <path d="M11 20h7v7h-7v-7z" />
        <path d="M20 11h7v7h-5a2 2 0 0 1-2-2v-5z" />
      </svg>
    ),
  },
  {
    id: 'classy-rounded',
    label: 'Organic',
    preview: (
      <svg viewBox="0 0 28 28" className="w-6 h-6 fill-current">
        <path d="M2 5a3 3 0 0 1 3-3h13v7H5a3 3 0 0 1-3-3V5z" />
        <path d="M2 14a3 3 0 0 1 3-3h4v13a3 3 0 0 1-3 3H2V14z" />
        <rect x="13" y="13" width="13" height="13" rx="6.5" />
      </svg>
    ),
  },
];

const CORNER_SQUARES: { id: CornerSquareStyle; label: string }[] = [
  { id: 'square', label: 'Sharp' },
  { id: 'extra-rounded', label: 'Rounded' },
  { id: 'dot', label: 'Circle' },
];

const CORNER_DOTS: { id: CornerDotStyle; label: string }[] = [
  { id: 'square', label: 'Square' },
  { id: 'dot', label: 'Dot' },
];

export const StylePanel: React.FC<StylePanelProps> = ({ config, onChange }) => {
  return (
    <div className="space-y-6">
      {/* Designer Color Palettes */}
      <div>
        <div className="flex items-center gap-1.5 mb-2.5">
          <Swatches size={15} className="text-[#525B6A]" />
          <span className="text-xs font-semibold text-[#363E4D]">Curated Studio Palettes</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {COLOR_PALETTES.map((p) => {
            const isSelected =
              config.fgColor.toLowerCase() === p.fgColor.toLowerCase() &&
              config.bgColor.toLowerCase() === p.bgColor.toLowerCase() &&
              config.useGradient === p.useGradient;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() =>
                  onChange({
                    fgColor: p.fgColor,
                    useGradient: p.useGradient,
                    gradientColor2: p.gradientColor2,
                    gradientType: p.gradientType,
                    gradientRotation: p.gradientRotation,
                    bgColor: p.bgColor,
                    transparentBg: false,
                    customEyeColors: p.customEyeColors,
                    eyeOuterColor: p.eyeOuterColor,
                    eyeInnerColor: p.eyeInnerColor,
                    frameColor: p.frameColor,
                    frameTextColor: p.frameTextColor,
                  })
                }
                className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-all cursor-pointer active:scale-[0.98] ${
                  isSelected
                    ? 'border-[#1B4DFF] bg-[#EEF2FF]/60 ring-1 ring-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] hover:border-[#C2CAD6]'
                }`}
              >
                <span className="flex -space-x-1 shrink-0">
                  <span
                    className="h-4 w-4 rounded-full border border-black/10"
                    style={{
                      background: p.useGradient
                        ? `linear-gradient(135deg, ${p.fgColor}, ${p.gradientColor2})`
                        : p.fgColor,
                    }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-black/10"
                    style={{ backgroundColor: p.eyeOuterColor }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: p.bgColor }}
                  />
                </span>
                <span className="text-xs font-semibold text-[#11141A] truncate">{p.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Data Module Shape */}
      <div>
        <span className="block text-xs font-semibold text-[#363E4D] mb-2.5">Module Pattern</span>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {DOT_STYLES.map((item) => {
            const active = config.dotStyle === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ dotStyle: item.id })}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-lg border py-2.5 px-2 transition-all cursor-pointer active:scale-[0.98] ${
                  active
                    ? 'border-[#1B4DFF] bg-[#EEF2FF] text-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] text-[#363E4D] hover:border-[#BFC7D5]'
                }`}
              >
                {item.preview}
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Corner Finder Geometry */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <span className="block text-xs font-semibold text-[#363E4D] mb-2">Corner Outer Ring</span>
          <div className="grid grid-cols-3 gap-1.5">
            {CORNER_SQUARES.map((opt) => {
              const active = config.cornerSquareStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ cornerSquareStyle: opt.id })}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-[#1B4DFF] bg-[#EEF2FF] text-[#1B4DFF]'
                      : 'border-[#E2E6EC] bg-[#FBFCFD] text-[#363E4D] hover:border-[#BFC7D5]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#363E4D] mb-2">Corner Inner Pupil</span>
          <div className="grid grid-cols-2 gap-1.5">
            {CORNER_DOTS.map((opt) => {
              const active = config.cornerDotStyle === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ cornerDotStyle: opt.id })}
                  className={`rounded-lg border py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-[#1B4DFF] bg-[#EEF2FF] text-[#1B4DFF]'
                      : 'border-[#E2E6EC] bg-[#FBFCFD] text-[#363E4D] hover:border-[#BFC7D5]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Color & Gradient Controls */}
      <div className="border-t border-[#E6EAF0] pt-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#363E4D]">Foreground Fill</span>
          <div className="inline-flex rounded-lg bg-[#ECEFF4] p-0.5">
            <button
              type="button"
              onClick={() => onChange({ useGradient: false })}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                !config.useGradient ? 'bg-[#FBFCFD] text-[#11141A] shadow-xs' : 'text-[#525B6A]'
              }`}
            >
              Solid
            </button>
            <button
              type="button"
              onClick={() => onChange({ useGradient: true })}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                config.useGradient ? 'bg-[#FBFCFD] text-[#11141A] shadow-xs' : 'text-[#525B6A]'
              }`}
            >
              Gradient
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
              {config.useGradient ? 'Gradient Stop 1' : 'Module Color'}
            </label>
            <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
              <input
                type="color"
                value={config.fgColor}
                onChange={(e) => onChange({ fgColor: e.target.value })}
                className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
              />
              <input
                type="text"
                value={config.fgColor.toUpperCase()}
                onChange={(e) => onChange({ fgColor: e.target.value })}
                className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
              />
            </div>
          </div>

          {config.useGradient ? (
            <div>
              <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
                Gradient Stop 2
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
                <input
                  type="color"
                  value={config.gradientColor2}
                  onChange={(e) => onChange({ gradientColor2: e.target.value })}
                  className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={config.gradientColor2.toUpperCase()}
                  onChange={(e) => onChange({ gradientColor2: e.target.value })}
                  className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-[#525B6A]">Background Color</label>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#525B6A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.transparentBg}
                    onChange={(e) => onChange({ transparentBg: e.target.checked })}
                    className="h-3.5 w-3.5 rounded accent-[#1B4DFF]"
                  />
                  Transparent
                </label>
              </div>
              <div
                className={`flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5 ${
                  config.transparentBg ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <input
                  type="color"
                  value={config.bgColor}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={config.bgColor.toUpperCase()}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {config.useGradient && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-end">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-medium text-[#525B6A]">Gradient Angle</span>
                <span className="font-mono text-[11px] text-[#11141A]">{config.gradientRotation}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={15}
                value={config.gradientRotation}
                onChange={(e) => onChange({ gradientRotation: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-[#525B6A]">Background</label>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#525B6A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.transparentBg}
                    onChange={(e) => onChange({ transparentBg: e.target.checked })}
                    className="h-3.5 w-3.5 rounded accent-[#1B4DFF]"
                  />
                  Transparent
                </label>
              </div>
              <div
                className={`flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5 ${
                  config.transparentBg ? 'opacity-45 pointer-events-none' : ''
                }`}
              >
                <input
                  type="color"
                  value={config.bgColor}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={config.bgColor.toUpperCase()}
                  onChange={(e) => onChange({ bgColor: e.target.value })}
                  className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Independent Finder Eye Colors */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#363E4D] cursor-pointer">
              <input
                type="checkbox"
                checked={config.customEyeColors}
                onChange={(e) => onChange({ customEyeColors: e.target.checked })}
                className="h-4 w-4 rounded accent-[#1B4DFF]"
              />
              Custom Corner Eye Colors
            </label>
            <button
              type="button"
              onClick={() =>
                onChange({
                  fgColor: config.bgColor,
                  bgColor: config.fgColor,
                  transparentBg: false,
                })
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#525B6A] hover:text-[#1B4DFF] cursor-pointer"
            >
              <ArrowsClockwise size={13} />
              Swap FG/BG
            </button>
          </div>

          {config.customEyeColors && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
                  Outer Ring
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
                  <input
                    type="color"
                    value={config.eyeOuterColor}
                    onChange={(e) => onChange({ eyeOuterColor: e.target.value })}
                    className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.eyeOuterColor.toUpperCase()}
                    onChange={(e) => onChange({ eyeOuterColor: e.target.value })}
                    className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#525B6A] mb-1">
                  Inner Pupil
                </label>
                <div className="flex items-center gap-2 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-2.5 py-1.5">
                  <input
                    type="color"
                    value={config.eyeInnerColor}
                    onChange={(e) => onChange({ eyeInnerColor: e.target.value })}
                    className="h-6 w-7 rounded border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    type="text"
                    value={config.eyeInnerColor.toUpperCase()}
                    onChange={(e) => onChange({ eyeInnerColor: e.target.value })}
                    className="w-full font-mono text-xs text-[#11141A] bg-transparent focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
