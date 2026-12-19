import React from 'react';
import { ClockCounterClockwise, Trash, ArrowUpRight } from '@phosphor-icons/react';
import type { HistoryItem } from '../types/qr';

interface HistoryViewProps {
  items: HistoryItem[];
  onLoad: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  items,
  onLoad,
  onDelete,
  onClearAll,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11141A]">
            Saved Designs
          </h1>
          <p className="mt-1.5 text-sm text-[#525B6A]">
            Stored locally in your browser so you can restore and re-export previous QR configurations anytime.
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-3 py-1.5 text-xs font-semibold text-[#525B6A] hover:text-[#DC2626] hover:border-[#DC2626]/40 transition-colors cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD2DD] bg-[#FBFCFD] p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF1F6] text-[#525B6A]">
            <ClockCounterClockwise size={24} />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#11141A]">No saved QR codes yet</h2>
          <p className="mt-1 text-xs text-[#646F82] max-w-sm mx-auto">
            Click <span className="font-semibold text-[#11141A]">Save</span> in the Studio Export Dock to snapshot your current QR design, colors, and payload.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE1E9] bg-[#FBFCFD] p-4 hover:border-[#1B4DFF]/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/10"
                      style={{ backgroundColor: item.config.fgColor }}
                    />
                    <span className="font-mono text-[10px] font-bold uppercase text-[#525B6A]">
                      {item.config.payloadType} · {item.config.dotStyle}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] text-[#7C8698]">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <h3 className="mt-2 text-sm font-bold text-[#11141A] truncate">{item.name}</h3>
                <p className="mt-1 font-mono text-xs text-[#525B6A] truncate">
                  {item.payloadPreview}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#ECEFF4] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onLoad(item)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1B4DFF] hover:underline cursor-pointer"
                >
                  Restore to Studio
                  <ArrowUpRight size={14} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item.id)}
                  title="Delete saved item"
                  className="rounded-md p-1.5 text-[#7C8698] hover:bg-[#FEE2E2] hover:text-[#DC2626] transition-colors cursor-pointer"
                >
                  <Trash size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
