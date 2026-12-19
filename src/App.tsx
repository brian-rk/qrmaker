import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  SlidersHorizontal,
  Palette,
  FrameCorners,
  ImageSquare,
  GearSix,
  Sparkle,
  Stack,
  ClockCounterClockwise,
  ArrowCounterClockwise,
} from '@phosphor-icons/react';
import type { HistoryItem, PayloadState, PayloadType, QrConfig, TemplatePreset } from './types/qr';
import { DEFAULT_QR_CONFIG, DESIGN_TEMPLATES } from './data/presets';
import { buildQrPayload, getPayloadSummary } from './utils/payloadBuilder';
import { analyzeScannability } from './utils/scannability';
import { ShowcaseHero } from './components/ShowcaseHero';
import { ClientShowcase } from './components/ClientShowcase';
import { PayloadEditor } from './components/PayloadEditor';
import { StylePanel } from './components/StylePanel';
import { FramePanel } from './components/FramePanel';
import { LogoPanel } from './components/LogoPanel';
import { TechnicalPanel } from './components/TechnicalPanel';
import { PreviewStage } from './components/PreviewStage';
import { TemplatesView } from './components/TemplatesView';
import { BatchView } from './components/BatchView';
import { HistoryView } from './components/HistoryView';

type AppMode = 'studio' | 'templates' | 'batch' | 'history';
type StudioTab = 'content' | 'style' | 'frame' | 'logo' | 'technical';

const HISTORY_KEY = 'quadrat_qr_history_v1';
const TAB_SPRING = { type: 'spring' as const, stiffness: 460, damping: 36 };
const PANEL_EASE = [0.22, 1, 0.36, 1] as const;

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('studio');
  const [studioTab, setStudioTab] = useState<StudioTab>('content');
  const [config, setConfig] = useState<QrConfig>(DEFAULT_QR_CONFIG);
  const [history, setHistory] = useState<HistoryItem[]>(loadInitialHistory);
  const workbenchRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const rawPayload = useMemo(
    () => buildQrPayload(config.payloadType, config.payload),
    [config.payloadType, config.payload]
  );

  const report = useMemo(() => analyzeScannability(config, rawPayload), [config, rawPayload]);

  const scrollToWorkbench = () => {
    workbenchRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const updateConfig = (patch: Partial<QrConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const updatePayload = <K extends PayloadType>(type: K, next: Partial<PayloadState[K]>) => {
    setConfig((prev) => ({
      ...prev,
      payload: {
        ...prev.payload,
        [type]: {
          ...prev.payload[type],
          ...next,
        },
      },
    }));
  };

  const handleAutoFix = () => {
    setConfig((prev) => ({
      ...prev,
      fgColor: '#11141A',
      bgColor: '#FFFFFF',
      transparentBg: false,
      useGradient: false,
      margin: Math.max(prev.margin, 16),
      ecc: prev.logoDataUrl ? 'H' : prev.ecc === 'L' ? 'M' : prev.ecc,
      logoSize: prev.logoDataUrl ? Math.min(prev.logoSize, 0.28) : prev.logoSize,
    }));
  };

  const handleSaveHistory = () => {
    const summary = getPayloadSummary(config.payloadType, config.payload);
    const entry: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: config.frameStyle !== 'none' && config.frameText ? `${config.frameText} (${summary})` : summary,
      createdAt: Date.now(),
      payloadPreview: rawPayload.replace(/\s+/g, ' ').slice(0, 72),
      config,
    };
    const next = [entry, ...history].slice(0, 30);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const handleDeleteHistory = (id: string) => {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // ignore
    }
  };

  const handleApplyTemplate = (preset: TemplatePreset) => {
    setConfig((prev) => ({
      ...prev,
      ...preset.config,
      payload: prev.payload,
    }));
    setMode('studio');
    setStudioTab('content');
    requestAnimationFrame(() => scrollToWorkbench());
  };

  const handleApplyTemplateById = (templateId: string) => {
    const found = DESIGN_TEMPLATES.find((t) => t.id === templateId);
    if (found) {
      handleApplyTemplate(found);
    }
  };

  const STUDIO_TABS: {
    id: StudioTab;
    label: string;
    icon: React.ComponentType<{ size?: number; weight?: 'regular' | 'bold' }>;
  }[] = [
    { id: 'content', label: 'Content', icon: SlidersHorizontal },
    { id: 'style', label: 'Style', icon: Palette },
    { id: 'frame', label: 'Frame', icon: FrameCorners },
    { id: 'logo', label: 'Logo', icon: ImageSquare },
    { id: 'technical', label: 'Precision', icon: GearSix },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F4F5F7] text-[#11141A]">
      {/* Single-line Studio Header (64px height) */}
      <header className="sticky top-0 z-30 h-16 border-b border-[#DCE1E9] bg-[#FBFCFD]/92 backdrop-blur-md">
        <div className="max-w-[1340px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          {/* Geometric Brand Mark */}
          <button
            type="button"
            onClick={() => setMode('studio')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 28 28" className="h-7 w-7 text-[#1B4DFF]" aria-hidden="true">
              <rect x="2" y="2" width="10" height="10" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2.8" />
              <rect x="5.5" y="5.5" width="3" height="3" rx="0.8" fill="currentColor" />
              <rect x="16" y="2" width="10" height="10" rx="2.5" fill="none" stroke="#11141A" strokeWidth="2.8" />
              <rect x="19.5" y="5.5" width="3" height="3" rx="0.8" fill="#11141A" />
              <rect x="2" y="16" width="10" height="10" rx="2.5" fill="none" stroke="#11141A" strokeWidth="2.8" />
              <rect x="5.5" y="19.5" width="3" height="3" rx="0.8" fill="#11141A" />
              <rect x="16" y="16" width="4.5" height="4.5" rx="1" fill="#1B4DFF" />
              <rect x="21.5" y="21.5" width="4.5" height="4.5" rx="1" fill="#11141A" />
            </svg>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#11141A]">
              QUADRAT
            </span>
          </button>

          {/* Animated Shared-Element Mode Navigation */}
          <nav
            aria-label="Primary studio modes"
            className="flex items-center gap-1 rounded-xl bg-[#ECEFF4] p-1 overflow-x-auto no-scrollbar"
          >
            {(
              [
                { id: 'studio', label: 'Studio', icon: SlidersHorizontal },
                { id: 'templates', label: 'Templates', icon: Sparkle },
                { id: 'batch', label: 'Batch', icon: Stack },
                { id: 'history', label: `Saved${history.length ? ` (${history.length})` : ''}`, icon: ClockCounterClockwise },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = mode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMode(id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'text-[#11141A]' : 'text-[#525B6A] hover:text-[#11141A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-mode-pill"
                      transition={reduceMotion ? { duration: 0 } : TAB_SPRING}
                      className="absolute inset-0 rounded-lg bg-[#FBFCFD] shadow-xs"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    <Icon size={14} weight={active ? 'bold' : 'regular'} />
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Reset Action */}
          <button
            type="button"
            onClick={() => setConfig(DEFAULT_QR_CONFIG)}
            title="Reset studio to defaults"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#D4DAE3] bg-[#FBFCFD] px-3 py-1.5 text-xs font-semibold text-[#363E4D] hover:bg-[#F0F2F6] active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <ArrowCounterClockwise size={14} />
            Reset
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1340px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {mode === 'studio' && (
          <div className="space-y-14 sm:space-y-18">
            {/* Editorial Photographic Hero */}
            <ShowcaseHero
              onJumpToStudio={scrollToWorkbench}
              onOpenTemplates={() => setMode('templates')}
            />

            {/* Live QR Workbench */}
            <div
              id="workbench"
              ref={workbenchRef}
              className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
            >
              {/* Left Controls */}
              <section className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE1E9] pb-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#11141A]">
                      Studio Workbench
                    </h2>
                    <p className="mt-1 text-sm text-[#525B6A]">
                      Every change updates the vector preview and optical scan score live.
                    </p>
                  </div>
                </div>

                {/* Architectural Tab Bar (No nested card-inside-card) */}
                <div>
                  <div className="flex items-center gap-1 border-b border-[#DCE1E9] overflow-x-auto no-scrollbar">
                    {STUDIO_TABS.map(({ id, label, icon: Icon }) => {
                      const active = studioTab === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setStudioTab(id)}
                          className={`relative inline-flex items-center gap-1.5 px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                            active ? 'text-[#1B4DFF]' : 'text-[#525B6A] hover:text-[#11141A]'
                          }`}
                        >
                          <Icon size={15} weight={active ? 'bold' : 'regular'} />
                          <span>{label}</span>
                          {active && (
                            <motion.span
                              layoutId="studio-tab-underline"
                              transition={reduceMotion ? { duration: 0 } : TAB_SPRING}
                              className="absolute bottom-0 left-2 right-2 h-[2.5px] rounded-t-full bg-[#1B4DFF]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Panel with clean crossfade */}
                  <div className="pt-6">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={studioTab}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.18, ease: PANEL_EASE }}
                      >
                        {studioTab === 'content' && (
                          <PayloadEditor
                            payloadType={config.payloadType}
                            payload={config.payload}
                            rawPayload={rawPayload}
                            onTypeChange={(payloadType) => updateConfig({ payloadType })}
                            onPayloadChange={updatePayload}
                          />
                        )}
                        {studioTab === 'style' && <StylePanel config={config} onChange={updateConfig} />}
                        {studioTab === 'frame' && <FramePanel config={config} onChange={updateConfig} />}
                        {studioTab === 'logo' && <LogoPanel config={config} onChange={updateConfig} />}
                        {studioTab === 'technical' && (
                          <TechnicalPanel config={config} onChange={updateConfig} />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </section>

              {/* Right Sticky Preview & Export Stage */}
              <aside className="lg:col-span-5">
                <PreviewStage
                  config={config}
                  rawPayload={rawPayload}
                  report={report}
                  onAutoFix={handleAutoFix}
                  onSaveHistory={handleSaveHistory}
                />
              </aside>
            </div>

            {/* Real-World Photographic Client Showcase */}
            <ClientShowcase onSelectTemplateId={handleApplyTemplateById} />
          </div>
        )}

        {mode === 'templates' && <TemplatesView onApply={handleApplyTemplate} />}
        {mode === 'batch' && <BatchView config={config} />}
        {mode === 'history' && (
          <HistoryView
            items={history}
            onLoad={(item) => {
              setConfig(item.config);
              setMode('studio');
              requestAnimationFrame(() => scrollToWorkbench());
            }}
            onDelete={handleDeleteHistory}
            onClearAll={handleClearHistory}
          />
        )}
      </main>

      {/* Clean Studio Footer */}
      <footer className="mt-16 border-t border-[#DCE1E9] bg-[#FBFCFD] py-5">
        <div className="max-w-[1340px] mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-[#646F82]">
          <span>
            <strong className="font-display font-bold text-[#11141A]">QUADRAT</strong> · Client-side static QR generation with zero redirects or expiration
          </span>
          <span className="font-mono text-[11px]">ISO/IEC 18004 · WCAG 2.1 Optical Guard</span>
        </div>
      </footer>
    </div>
  );
}
