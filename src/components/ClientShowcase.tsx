import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from '@phosphor-icons/react';

interface ClientShowcaseProps {
  onSelectTemplateId: (templateId: string) => void;
}

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const STORIES = [
  {
    id: 'cafe-wifi',
    image: '/images/showcase-hospitality.webp',
    alt: 'Matte white cardstock QR menu stand slotted into a smoked-oak block on a terrazzo cafe table next to an espresso cup',
    context: 'Hospitality & Dining',
    title: 'Tabletop menus and instant guest Wi-Fi',
    caption: 'High-contrast cotton stock and friendly rounded modules that focus reliably in warm cafe lighting.',
    cta: 'Load hospitality style',
    spanClass: 'lg:col-span-7',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'swiss-editorial',
    image: '/images/showcase-packaging.webp',
    alt: 'Matte-slate rigid product box on pale limestone sealed with a crisp white cotton QR code label',
    context: 'Retail & Packaging',
    title: 'Unboxing seals and care guides',
    caption: 'Sharp vector SVG marks engineered to stay crisp down to 22mm on textured packaging stock.',
    cta: 'Load packaging style',
    spanClass: 'lg:col-span-5',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'event-pass',
    image: '/images/showcase-events.webp',
    alt: 'Heavyweight museum exhibition pass with perforated QR ticket stub and cobalt woven lanyard on a concrete bench',
    context: 'Events & Venues',
    title: 'Exhibition passes and calendar stubs',
    caption: 'Perforated ticket framing with Level H error correction built for fast check-in queues.',
    cta: 'Load event pass style',
    spanClass: 'lg:col-span-12',
    aspectClass: 'aspect-[21/9]',
  },
];

export const ClientShowcase: React.FC<ClientShowcaseProps> = ({ onSelectTemplateId }) => {
  const reduce = useReducedMotion();

  return (
    <section className="pt-14 sm:pt-18 border-t border-[#DCE1E9]">
      <div className="max-w-xl mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.025em] text-[#11141A]">
          Designed to hold up in real print.
        </h2>
        <p className="mt-2 text-sm text-[#525B6A] leading-relaxed">
          Select any real-world application below to load its calibrated geometry, frame, and error correction directly into the workbench.
        </p>
      </div>

      {/* Asymmetric Gallery Grid (Titles & actions outside and below images) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
        {STORIES.map((story, idx) => (
          <motion.article
            key={story.id}
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: idx * 0.07, ease: EASE_OUT_EXPO }}
            className={`group flex flex-col ${story.spanClass}`}
          >
            <button
              type="button"
              onClick={() => onSelectTemplateId(story.id)}
              className="block w-full overflow-hidden rounded-2xl bg-[#E4E8F0] border border-[#DCE1E9] cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#1B4DFF]"
            >
              <div className={`w-full overflow-hidden ${story.aspectClass}`}>
                <img
                  src={story.image}
                  alt={story.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="mt-3.5 flex flex-col sm:flex-row sm:items-end justify-between gap-2 px-0.5">
              <div>
                <p className="text-xs font-semibold text-[#646F82]">{story.context}</p>
                <h3 className="mt-0.5 font-display text-lg font-bold tracking-tight text-[#11141A]">
                  {story.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#525B6A] max-w-[58ch] leading-relaxed">
                  {story.caption}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectTemplateId(story.id)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1B4DFF] hover:text-[#143DD6] shrink-0 cursor-pointer self-start sm:self-end pt-1"
              >
                {story.cta}
                <ArrowUpRight size={14} weight="bold" />
              </button>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
};
