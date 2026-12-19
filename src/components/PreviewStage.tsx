import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  DownloadSimple,
  Copy,
  Check,
  BookmarkSimple,
  ShieldCheck,
  Warning,
  WarningCircle,
  Sparkle,
  Sun,
  Moon,
  NoteBlank,
} from '@phosphor-icons/react';
import type { QrConfig, ScannabilityReport } from '../types/qr';
import {
  copyQrPngToClipboard,
  exportQrFile,
  generateFramedSvgString,
} from '../utils/qrRenderer';

interface PreviewStageProps {
  config: QrConfig;
  rawPayload: string;
  report: ScannabilityReport;
  onAutoFix: () => void;
  onSaveHistory: () => void;
}

type StageSurface = 'studio' | 'paper' | 'dark';
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export const PreviewStage: React.FC<PreviewStageProps> = ({
  config,
  rawPayload,
  report,
  onAutoFix,
  onSaveHistory,
}) => {
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [surface, setSurface] = useState<StageSurface>('studio');
  const [exporting, setExporting] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showChecks, setShowChecks] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    generateFramedSvgString(config, rawPayload, 360)
      .then(({ svg }) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        // retain previous render if payload is temporarily incomplete
      });
    return () => {
      active = false;
    };
  }, [config, rawPayload]);

  const handleExport = async (format: 'svg' | 'png' | 'webp' | 'jpeg') => {
    setExporting(format);
    try {
      await exportQrFile(config, rawPayload, format, `quadrat-${config.payloadType}`);
    } finally {
      setExporting(null);
    }
  };

  const handleCopy = async () => {
    try {
      await copyQrPngToClipboard(config, rawPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const handleSave = () => {
    onSaveHistory();
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };

  const gradeColors =
    report.grade === 'Excellent'
      ? {
          badge: 'bg-[#0E9F6E]/12 text-[#0A7A54] border-[#0E9F6E]/25',
          bar: 'bg-[#0E9F6E]',
          icon: ShieldCheck,
        }
      : report.grade === 'Caution'
        ? {
            badge: 'bg-[#D97706]/12 text-[#B45309] border-[#D97706]/25',
            bar: 'bg-[#D97706]',
            icon: Warning,
          }
        : {
            badge: 'bg-[#DC2626]/12 text-[#B91C1C] border-[#DC2626]/25',
            bar: 'bg-[#DC2626]',
            icon: WarningCircle,
          };

  const GradeIcon = gradeColors.icon;

  return (
    <div className="lg:sticky lg:top-24 space-y-4">
      {/* Live Canvas Stage */}
      <div className="rounded-2xl border border-[#DCE1E9] bg-[#FBFCFD] overflow-hidden shadow-[0_14px_34px_-18px_rgba(17,20,26,0.12)]">
        {/* Stage Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E6EAF0] bg-[#FBFCFD]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#1B4DFF]" aria-hidden="true" />
            <span className="text-xs font-bold text-[#11141A]">Live Stage</span>
            <span className="font-mono text-[11px] text-[#7C8698]">
              {config.exportSize}px · ECC {config.ecc}
            </span>
          </div>

          <div className="inline-flex rounded-lg bg-[#EEF1F6] p-0.5">
            {(
              [
                { id: 'studio', label: 'Grid', icon: Sun },
                { id: 'paper', label: 'Paper', icon: NoteBlank },
                { id: 'dark', label: 'Dark', icon: Moon },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSurface(id)}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  surface === id
                    ? 'bg-[#FBFCFD] text-[#11141A] shadow-xs'
                    : 'text-[#525B6A] hover:text-[#11141A]'
                }`}
              >
                <Icon size={12} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Stage Surface */}
        <div
          className={`relative flex items-center justify-center p-7 sm:p-10 min-h-[350px] transition-colors duration-250 ${
            surface === 'dark'
              ? 'studio-dark-grid'
              : surface === 'paper'
                ? 'bg-[#E5E8EE]'
                : 'studio-dot-grid'
          }`}
        >
          <motion.div
            key={surface}
            initial={reduceMotion ? false : { opacity: 0.7, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className={
              surface === 'paper'
                ? 'w-full max-w-[300px] rounded-xl bg-[#FAFBFD] p-6 shadow-[0_20px_42px_-16px_rgba(17,20,26,0.24)] border border-black/5'
                : 'w-full max-w-[290px] flex items-center justify-center drop-shadow-[0_14px_28px_rgba(17,20,26,0.14)]'
            }
          >
            <div
              className="w-full flex items-center justify-center [&>svg]:w-full [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          </motion.div>
        </div>

        {/* Scannability & Contrast Diagnostic Strip */}
        <div className="border-t border-[#E6EAF0] bg-[#FBFCFD] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${gradeColors.badge}`}
              >
                <GradeIcon size={14} weight="bold" />
                {report.grade} · {report.score}/100
              </span>
              <span className="font-mono text-xs text-[#525B6A]">
                {report.contrastRatio.toFixed(1)}:1 contrast
              </span>
            </div>

            <div className="flex items-center gap-2">
              {report.score < 85 && (
                <button
                  type="button"
                  onClick={onAutoFix}
                  className="inline-flex items-center gap-1 rounded-md bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-bold text-[#1B4DFF] hover:bg-[#DFE7FF] transition-colors cursor-pointer"
                >
                  <Sparkle size={12} weight="bold" />
                  Auto-Fix
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowChecks((v) => !v)}
                className="text-xs font-semibold text-[#525B6A] hover:text-[#11141A] cursor-pointer"
              >
                {showChecks ? 'Hide' : 'Details'}
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#E8ECF2] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${gradeColors.bar}`}
              style={{ width: `${report.score}%` }}
            />
          </div>

          <AnimatePresence initial={false}>
            {showChecks && (
              <motion.ul
                initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: EASE_OUT }}
                className="mt-3.5 space-y-2 border-t border-[#ECEFF4] pt-3"
              >
                {report.checks.map((chk) => (
                  <li key={chk.id} className="flex items-start justify-between gap-3 text-xs">
                    <div>
                      <span className="font-semibold text-[#11141A]">{chk.label}: </span>
                      <span className="text-[#525B6A]">{chk.detail}</span>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        chk.status === 'pass'
                          ? 'bg-[#0E9F6E]/12 text-[#0A7A54]'
                          : chk.status === 'caution'
                            ? 'bg-[#D97706]/12 text-[#B45309]'
                            : 'bg-[#DC2626]/12 text-[#B91C1C]'
                      }`}
                    >
                      {chk.status}
                    </span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Export Actions */}
      <div className="space-y-2.5 pt-1">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport('png')}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#1B4DFF] px-4 py-3 text-sm font-bold text-[#FBFCFD] hover:bg-[#143DD6] active:scale-[0.98] transition-all shadow-sm shadow-[#1B4DFF]/20 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <DownloadSimple size={17} weight="bold" />
            {exporting === 'png' ? 'Rendering...' : 'Download PNG'}
          </button>

          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport('svg')}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#11141A] px-4 py-3 text-sm font-bold text-[#FBFCFD] hover:bg-[#232936] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <DownloadSimple size={17} weight="bold" />
            {exporting === 'svg' ? 'Building...' : 'Vector SVG'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4DAE3] bg-[#FBFCFD] px-3 py-2.5 text-xs font-semibold text-[#11141A] hover:bg-[#EEF1F6] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check size={14} className="text-[#0E9F6E]" weight="bold" /> : <Copy size={14} />}
            {copied ? 'Copied' : 'Copy PNG'}
          </button>

          <button
            type="button"
            onClick={() => handleExport('webp')}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4DAE3] bg-[#FBFCFD] px-3 py-2.5 text-xs font-semibold text-[#11141A] hover:bg-[#EEF1F6] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <DownloadSimple size={14} />
            WebP
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#D4DAE3] bg-[#FBFCFD] px-3 py-2.5 text-xs font-semibold text-[#11141A] hover:bg-[#EEF1F6] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            {saved ? (
              <Check size={14} className="text-[#0E9F6E]" weight="bold" />
            ) : (
              <BookmarkSimple size={14} />
            )}
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};
