import React, { useRef } from 'react';
import { UploadSimple, Trash, ShieldCheck } from '@phosphor-icons/react';
import type { QrConfig } from '../types/qr';
import { LOGO_PRESETS, makeSvgDataUrl } from '../data/presets';

interface LogoPanelProps {
  config: QrConfig;
  onChange: (patch: Partial<QrConfig>) => void;
}

export const LogoPanel: React.FC<LogoPanelProps> = ({ config, onChange }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          logoDataUrl: reader.result,
          logoPresetId: null,
          ecc: 'H',
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      {/* Upload zone */}
      <div>
        <span className="block text-xs font-semibold text-[#363E4D] mb-2">Custom Brand Mark</span>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileUpload(e.dataTransfer.files[0]);
          }}
          className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[#C5CEDB] bg-[#F6F8FB] p-4 transition-colors hover:border-[#1B4DFF]"
        >
          <div className="flex items-center gap-3 min-w-0">
            {config.logoDataUrl ? (
              <img
                src={config.logoDataUrl}
                alt="Selected center logo"
                className="h-11 w-11 rounded-lg object-contain bg-white border border-[#E2E6EC] p-1 shrink-0"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E9EEF5] text-[#525B6A] shrink-0">
                <UploadSimple size={20} />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#11141A] truncate">
                {config.logoDataUrl ? 'Center emblem active' : 'Drop SVG, PNG, or JPG logo'}
              </p>
              <p className="text-[11px] text-[#646F82]">
                Auto-upgrades Error Correction to Level H (30%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-lg bg-[#11141A] px-3 py-1.5 text-xs font-semibold text-[#FBFCFD] hover:bg-[#232936] transition-colors cursor-pointer"
            >
              Browse
            </button>
            {config.logoDataUrl && (
              <button
                type="button"
                onClick={() => onChange({ logoDataUrl: null, logoPresetId: null })}
                title="Remove logo"
                className="rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] p-1.5 text-[#525B6A] hover:text-[#DC2626] hover:border-[#DC2626]/40 transition-colors cursor-pointer"
              >
                <Trash size={15} />
              </button>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
        </div>
      </div>

      {/* Built-in crisp emblems */}
      <div>
        <span className="block text-xs font-semibold text-[#363E4D] mb-2">Quick Vector Emblems</span>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
          {LOGO_PRESETS.map((preset) => {
            const url = makeSvgDataUrl(preset.svgInner, preset.bg, preset.fg);
            const active = config.logoPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange(
                    active
                      ? { logoDataUrl: null, logoPresetId: null }
                      : { logoDataUrl: url, logoPresetId: preset.id, ecc: 'H' }
                  )
                }
                title={preset.label}
                className={`flex flex-col items-center gap-1 rounded-lg border p-2 transition-all cursor-pointer active:scale-[0.96] ${
                  active
                    ? 'border-[#1B4DFF] bg-[#EEF2FF] ring-1 ring-[#1B4DFF]'
                    : 'border-[#E2E6EC] bg-[#FBFCFD] hover:border-[#BFC7D5]'
                }`}
              >
                <img src={url} alt={preset.label} className="h-7 w-7 rounded-md" />
                <span className="text-[10px] font-semibold text-[#363E4D]">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Logo geometry sliders */}
      {config.logoDataUrl && (
        <div className="space-y-4 border-t border-[#E6EAF0] pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-[#363E4D]">Emblem Scale</span>
                <span className="font-mono text-xs text-[#11141A]">
                  {Math.round(config.logoSize * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.16}
                max={0.38}
                step={0.02}
                value={config.logoSize}
                onChange={(e) => onChange({ logoSize: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-[#363E4D]">Clearance Margin</span>
                <span className="font-mono text-xs text-[#11141A]">{config.logoMargin}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={1}
                value={config.logoMargin}
                onChange={(e) => onChange({ logoMargin: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#363E4D] cursor-pointer">
              <input
                type="checkbox"
                checked={config.hideBgDots}
                onChange={(e) => onChange({ hideBgDots: e.target.checked })}
                className="h-4 w-4 rounded accent-[#1B4DFF]"
              />
              Excavate modules behind emblem
            </label>

            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E9F6E]">
              <ShieldCheck size={14} weight="bold" />
              ECC Level {config.ecc}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
