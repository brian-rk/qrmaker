import React, { useEffect, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import type { QrConfig, TemplatePreset } from '../types/qr';
import { DEFAULT_QR_CONFIG, DESIGN_TEMPLATES } from '../data/presets';
import { buildQrPayload } from '../utils/payloadBuilder';
import { generateFramedSvgString } from '../utils/qrRenderer';

interface TemplatesViewProps {
  onApply: (preset: TemplatePreset) => void;
}

const TemplateCard: React.FC<{ preset: TemplatePreset; onApply: () => void }> = ({
  preset,
  onApply,
}) => {
  const [svg, setSvg] = useState<string>('');

  useEffect(() => {
    let active = true;
    const merged: QrConfig = {
      ...DEFAULT_QR_CONFIG,
      ...preset.config,
      payload: DEFAULT_QR_CONFIG.payload,
    };
    const data = buildQrPayload(merged.payloadType, merged.payload);
    generateFramedSvgString(merged, data, 240)
      .then((res) => {
        if (active) setSvg(res.svg);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [preset]);

  return (
    <div className="group flex flex-col rounded-2xl border border-[#DCE1E9] bg-[#FBFCFD] overflow-hidden transition-all hover:border-[#1B4DFF]/50 hover:shadow-md">
      <div className="studio-dot-grid flex items-center justify-center p-6 min-h-[220px]">
        <div
          className="w-full max-w-[168px] transition-transform duration-300 group-hover:scale-[1.03] drop-shadow-[0_10px_20px_rgba(17,20,26,0.1)] [&>svg]:w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
      <div className="flex flex-col flex-1 justify-between p-4 border-t border-[#E6EAF0]">
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#646F82]">
            {preset.category}
          </span>
          <h3 className="mt-1 text-base font-bold text-[#11141A]">{preset.name}</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#525B6A]">{preset.description}</p>
        </div>

        <button
          type="button"
          onClick={onApply}
          className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#11141A] px-3.5 py-2 text-xs font-bold text-[#FBFCFD] group-hover:bg-[#1B4DFF] transition-colors cursor-pointer"
        >
          Open in Studio
          <ArrowRight size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
};

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onApply }) => {
  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11141A]">
          Designer Templates
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6A] leading-relaxed">
          Start from calibrated print and digital presets. Each template balances geometry, contrast, and error correction out of the box.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {DESIGN_TEMPLATES.map((preset) => (
          <TemplateCard key={preset.id} preset={preset} onApply={() => onApply(preset)} />
        ))}
      </div>
    </div>
  );
};
