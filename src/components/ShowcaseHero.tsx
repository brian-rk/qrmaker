import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, Sparkle } from '@phosphor-icons/react';

interface ShowcaseHeroProps {
  onJumpToStudio: () => void;
  onOpenTemplates: () => void;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const ShowcaseHero: React.FC<ShowcaseHeroProps> = ({
  onJumpToStudio,
  onOpenTemplates,
}) => {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#DCE1E9] bg-[#ECEFF4]">
      {/* Full-bleed editorial photograph */}
      <div className="relative min-h-[420px] sm:min-h-[470px] lg:min-h-[500px] flex items-center">
        <img
          src="/images/hero-studio.webp"
          alt="Architect's studio table in morning daylight with a matte cotton-paper packaging box and brushed aluminum stand printed with crisp black-and-cobalt QR codes"
          className="absolute inset-0 h-full w-full object-cover object-right sm:object-center"
        />

        {/* Directional readability veil keeping the right two-thirds crisp and unobstructed */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#F4F5F7] via-[#F4F5F7]/90 to-[#F4F5F7]/15 sm:via-[#F4F5F7]/80 sm:to-transparent"
          aria-hidden="true"
        />

        {/* Asymmetric Left-Aligned Copy Block (Max 3 text elements, zero clutter) */}
        <div className="relative z-10 w-full max-w-[540px] px-6 py-12 sm:px-10 lg:px-14">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-[-0.035em] leading-[1.04] text-[#11141A]"
          >
            QR codes built for the physical world.
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="mt-4 text-sm sm:text-base leading-relaxed text-[#363E4D] max-w-[44ch]"
          >
            Design custom geometry, verify optical contrast before printing, and export crisp SVG or 4K PNG codes for packaging, menus, and venues.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE_OUT_EXPO }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={onJumpToStudio}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B4DFF] px-5 py-3 text-sm font-bold text-[#FBFCFD] hover:bg-[#143DD6] active:scale-[0.98] transition-all shadow-sm shadow-[#1B4DFF]/25 cursor-pointer whitespace-nowrap"
            >
              Start Designing
              <ArrowDownRight size={17} weight="bold" />
            </button>

            <button
              type="button"
              onClick={onOpenTemplates}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C6CEDB] bg-[#FBFCFD]/90 backdrop-blur-xs px-5 py-3 text-sm font-bold text-[#11141A] hover:bg-[#FBFCFD] hover:border-[#9FAAC0] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Sparkle size={16} weight="bold" className="text-[#1B4DFF]" />
              Browse Presets
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
