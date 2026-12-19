import React, { useMemo, useState } from 'react';
import { FileZip, DownloadSimple, Rows, CheckCircle } from '@phosphor-icons/react';
import type { QrConfig } from '../types/qr';
import { exportBatchZip, type BatchEntry } from '../utils/qrRenderer';

interface BatchViewProps {
  config: QrConfig;
}

const SAMPLE_BATCH = `Table 01, https://menu.kilicafe.co.tz/table-1
Table 02, https://menu.kilicafe.co.tz/table-2
Table 03, https://menu.kilicafe.co.tz/table-3
VIP Lounge, https://menu.kilicafe.co.tz/vip`;

export const BatchView: React.FC<BatchViewProps> = ({ config }) => {
  const [rawInput, setRawInput] = useState(SAMPLE_BATCH);
  const [format, setFormat] = useState<'png' | 'svg'>('png');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [finished, setFinished] = useState(false);

  const entries: BatchEntry[] = useMemo(() => {
    return rawInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 100)
      .map((line, index) => {
        const commaIdx = line.indexOf(',');
        if (commaIdx > 0) {
          const label = line.slice(0, commaIdx).trim();
          const data = line.slice(commaIdx + 1).trim();
          return { id: `${index}-${label}`, label, data: data || label };
        }
        return { id: `${index}-${line}`, label: `Item ${index + 1}`, data: line };
      });
  }, [rawInput]);

  const handleGenerateZip = async () => {
    if (!entries.length) return;
    setFinished(false);
    setProgress({ done: 0, total: entries.length });
    try {
      await exportBatchZip(entries, config, format, (done, total) => {
        setProgress({ done, total });
      });
      setFinished(true);
    } finally {
      setTimeout(() => setProgress(null), 600);
    }
  };

  return (
    <div className="space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#11141A]">
          Batch QR Generator
        </h1>
        <p className="mt-1.5 text-sm text-[#525B6A] leading-relaxed">
          Generate up to 100 styled QR codes in one click using your active Studio theme. Each label automatically updates the frame text and filename inside the ZIP archive.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#DCE1E9] bg-[#FBFCFD] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="batch-lines" className="text-xs font-bold text-[#11141A]">
              Entries (one per line: <span className="font-mono font-normal text-[#525B6A]">Label, URL or Text</span>)
            </label>
            <span className="font-mono text-xs font-semibold text-[#1B4DFF]">
              {entries.length} queued
            </span>
          </div>

          <textarea
            id="batch-lines"
            rows={10}
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              setFinished(false);
            }}
            placeholder="Table 01, https://example.com/1&#10;Table 02, https://example.com/2"
            className="w-full rounded-xl border border-[#D4DAE3] bg-[#F8F9FB] p-3.5 font-mono text-xs leading-relaxed text-[#11141A] placeholder:text-[#7C8698] focus:border-[#1B4DFF] focus:bg-[#FBFCFD] focus:outline-none focus:ring-2 focus:ring-[#1B4DFF]/15"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="inline-flex rounded-lg bg-[#EEF1F6] p-0.5">
              <button
                type="button"
                onClick={() => setFormat('png')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  format === 'png' ? 'bg-[#FBFCFD] text-[#11141A] shadow-xs' : 'text-[#525B6A]'
                }`}
              >
                PNG ({Math.min(config.exportSize, 2048)}px)
              </button>
              <button
                type="button"
                onClick={() => setFormat('svg')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  format === 'svg' ? 'bg-[#FBFCFD] text-[#11141A] shadow-xs' : 'text-[#525B6A]'
                }`}
              >
                Vector SVG
              </button>
            </div>

            <button
              type="button"
              disabled={!entries.length || progress !== null}
              onClick={handleGenerateZip}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B4DFF] px-5 py-2.5 text-sm font-bold text-[#FBFCFD] hover:bg-[#143DD6] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50"
            >
              <FileZip size={18} weight="bold" />
              {progress
                ? `Exporting ${progress.done}/${progress.total}...`
                : `Download ${entries.length} as ZIP`}
            </button>
          </div>

          {finished && (
            <div className="flex items-center gap-2 rounded-lg bg-[#0E9F6E]/10 px-3.5 py-2.5 text-xs font-semibold text-[#0A7A54]">
              <CheckCircle size={16} weight="bold" />
              ZIP archive compiled and downloaded successfully.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#DCE1E9] bg-[#FBFCFD] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#11141A]">
              <Rows size={15} />
              Parsed Queue Preview
            </span>
            <span className="text-[11px] text-[#646F82]">Uses current Studio style</span>
          </div>

          {entries.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D4DAE3] p-6 text-center text-xs text-[#646F82]">
              Paste at least one URL or text line on the left to queue a batch.
            </div>
          ) : (
            <ul className="divide-y divide-[#ECEFF4] max-h-[360px] overflow-y-auto pr-1">
              {entries.map((entry, idx) => (
                <li key={entry.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#7C8698]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-bold text-[#11141A] truncate">
                        {entry.label}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-[#525B6A] truncate mt-0.5 pl-6">
                      {entry.data}
                    </p>
                  </div>
                  <DownloadSimple size={14} className="text-[#94A0B4] shrink-0" />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
