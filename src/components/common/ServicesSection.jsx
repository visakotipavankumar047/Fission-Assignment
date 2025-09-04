import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// --- Lines config ---
const LINE_WIDTH = '1.5px';
const LINE_OPACITY = 0.45;
const COLOR_START = '#A1F480';
const COLOR_END = '#C5C5C5';
const GREEN_OPACITY = 0.35;

/* Round arrow used by NON-address cards — animates on CARD hover */
function ArrowButton({ className = '', size = 54, dir = 'ne', contrast = 'light' }) {
  return (
    <div
      className={[
        'arrow-btn',
        `arrow-dir-${dir}`,
        contrast === 'light' ? 'arrow-contrast-light' : 'arrow-contrast-dark',
        className,
      ].join(' ')}
      style={{ '--size': `${size}px` }}
      aria-hidden="true"
    >
      {/* front arrow (leaves first) */}
      <svg className="arrow front" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {/* back arrow (enters from behind) */}
      <svg className="arrow back" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M6 18 L18 6 M18 6 V14 M18 6 H10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function ServicesSection({
  sectionLabel,
  sectionTitle,
  sectionDescription,
  boxes = [],
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [openSlideIndex, setOpenSlideIndex] = useState(null); // which card's inline slide is open

  const sectionRef = useRef(null);
  const gridRef = useRef(null);

  // Detect desktop (lg: ≥1024px)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    if (mq.addEventListener) mq.addEventListener('change', update);
    else mq.addListener(update);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', update);
      else mq.removeListener(update);
    };
  }, []);

  // Reveal header
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.3, rootMargin: '-50px 0px -50px 0px' }
    );
    const el = sectionRef.current;
    if (el) observer.observe(el);
    return () => el && observer.unobserve(el);
  }, []);

  // Snap ONLY on desktop, and only after all cards are fully visible once.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    if (!isDesktop) {
      grid.classList.remove('cards-snapped', 'cards-frozen');
      return;
    }

    const wraps = Array.from(grid.querySelectorAll('.card-wrap'));
    if (!wraps.length) return;

    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.intersectionRatio >= 0.95 && seen.add(e.target));
        if (seen.size === wraps.length) {
          grid.classList.add('cards-snapped');
          io.disconnect();
        }
      },
      { threshold: [0.5, 0.75, 0.95, 1], rootMargin: '0px' }
    );

    wraps.forEach((w) => io.observe(w));

    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      wraps.forEach((w) => {
        const r = w.getBoundingClientRect();
        if (r.top >= 0 && r.bottom <= vh) seen.add(w);
      });
      if (seen.size === wraps.length) {
        grid.classList.add('cards-snapped');
        io.disconnect();
      }
    });

    return () => io.disconnect();
  }, [isDesktop]);

  // Freeze AFTER it has been fully visible once, but DO NOT reset transforms.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !isDesktop) return;

    let hasLocked = false;

    const stopIO = new IntersectionObserver(
      ([entry]) => {
        const ratio = entry.intersectionRatio;
        if (ratio >= 0.95 && !hasLocked) {
          grid.classList.add('cards-frozen');
          hasLocked = true;
          return;
        }
        if (!hasLocked) grid.classList.remove('cards-frozen');
      },
      { threshold: [0, 0.95, 1.0] }
    );

    stopIO.observe(grid);
    return () => stopIO.disconnect();
  }, [isDesktop]);

  // Lines timing
  const lineDrawMs = 900;
  const colorSwapDelay = 350;
  const fadeMs = 400;
  const greenFadeOut = (d) =>
    `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;
  const greyFadeIn = (d) =>
    `opacity ${fadeMs}ms cubic-bezier(0.4,0,0.2,1) ${d + lineDrawMs + colorSwapDelay}ms`;

  return (
    <section ref={sectionRef} className="w-full bg-global-10 overflow-hidden">
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-6 lg:px-8">
        <div className="py-[40px] sm:py-[56px] md:py-[112px]">
          {/* Header */}
          <div className="flex flex-col lg:flex-row justify-between items-end gap-[20px] sm:gap-[30px] lg:gap-[60px]">
            <div className="flex flex-col items-start w-full lg:w-auto">
              {sectionLabel && (
                <div
                  className={`bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[8px] transform transition-all duration-1000 ease-out ${
                    isVisible ? 'translate-x-0 opacity-100' : '-translate-x-16 opacity-0'
                  }`}
                  style={{ transitionDelay: '0.2s' }}
                >
                  <span className="text-[16px] sm:text-[18px] md:text-[20px] font-dm-sans font-bold uppercase text-global-2">
                    {sectionLabel}
                  </span>
                </div>
              )}
              {sectionTitle && (
                <h2
                  className={`text-[60px] sm:text-[60px] md:text-[65px] lg:text-[80px] font-anton leading-tight uppercase text-global-1 transform transition-all ease-out ${
                    isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
                  }`}
                  style={{ transitionDuration: '1000ms', transitionDelay: '0.4s' }}
                >
                  {sectionTitle}
                </h2>
              )}
            </div>

            {sectionDescription && (
              <div
                className={`w-full lg:w-[48%] transform transition-all duration-1000 ease-out ${
                  isVisible ? 'translate-x-0 opacity-100' : 'translate-x-16 opacity-0'
                }`}
                style={{ transitionDelay: '0.6s' }}
              >
                <p className="text-[16px] sm:text-[16px] md:text-[18px] font-dm-sans text-global-4 leading-relaxed mt-[10px] lg:mt-[24px]">
                  {sectionDescription}
                </p>
              </div>
            )}
          </div>

          {/* Cards + FRAME */}
          <div
            className="relative  md:mt-12 lg:mt-16 overflow-hidden rounded-[16px] sm:rounded-[20px] md:rounded-[24px]
                       px-4 sm:px-8 md:px-2  pt-10 sm:pt-28 md:pt-32 pb-10 sm:pb-12 md:pb-14"
          >
            {/* Lines (desktop-only) */}
            <div
              className="hidden lg:block pointer-events-none absolute inset-0 z-20"
              aria-hidden="true"
            >
              {/* Vertical lines */}
              <>
                <span
                  className="absolute top-0 h-full"
                  style={{
                    left: '33.3333%',
                    width: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
                    transformOrigin: 'top',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 950ms, ${greenFadeOut(950)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-0 h-full"
                  style={{
                    left: '33.3333%',
                    width: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(950),
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-0 h-full"
                  style={{
                    left: '66.6666%',
                    width: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleY(1)' : 'scaleY(0)',
                    transformOrigin: 'bottom',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1000ms, ${greenFadeOut(1000)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-0 h-full"
                  style={{
                    left: '66.6666%',
                    width: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1000),
                    borderRadius: '1px',
                  }}
                />
              </>

              {/* Top horizontals */}
              <>
                <span
                  className="absolute top-[8%]"
                  style={{
                    left: '0%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1050ms, ${greenFadeOut(1050)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[8%]"
                  style={{
                    left: '0%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1050),
                    borderRadius: '1px',
                  }}
                />
              </>
              <>
                <span
                  className="absolute top-[5%]"
                  style={{
                    left: '33.3333%',
                    width: '33.3334%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1065ms, ${greenFadeOut(1065)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[5%]"
                  style={{
                    left: '33.3333%',
                    width: '33.3334%',
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1065),
                    borderRadius: '1px',
                  }}
                />
              </>
              <>
                <span
                  className="absolute top-[9%]"
                  style={{
                    left: '66.6667%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1080ms, ${greenFadeOut(1080)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[9%]"
                  style={{
                    left: '66.6667%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1080),
                    borderRadius: '1px',
                  }}
                />
              </>

              {/* Bottom horizontals */}
              <>
                <span
                  className="absolute top-[95.5%]"
                  style={{
                    left: '0%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'right',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1125ms, ${greenFadeOut(1125)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[95.5%]"
                  style={{
                    left: '0%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1125),
                    borderRadius: '1px',
                  }}
                />
              </>
              <>
                <span
                  className="absolute top-[87%]"
                  style={{
                    left: '33.3333%',
                    width: '33.3334%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'right',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1140ms, ${greenFadeOut(1140)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[87%]"
                  style={{
                    left: '33.3333%',
                    width: '33.3334%',
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1140),
                    borderRadius: '1px',
                  }}
                />
              </>
              {/* ✅ Right / bottom pair (FIXED grey width) */}
              <>
                <span
                  className="absolute top-[95.5%]"
                  style={{
                    left: '66.6667%',
                    width: '33.3333%',
                    height: LINE_WIDTH,
                    background: COLOR_START,
                    transform: isVisible ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'right',
                    transition: `transform 900ms cubic-bezier(0.4,0,0.2,1) 1155ms, ${greenFadeOut(1155)}`,
                    opacity: isVisible ? 0 : GREEN_OPACITY,
                    borderRadius: '1px',
                  }}
                />
                <span
                  className="absolute top-[95.5%]"
                  style={{
                    left: '66.6667%',
                    width: '33.3333%', // fixed full third width
                    height: LINE_WIDTH,
                    background: COLOR_END,
                    opacity: isVisible ? LINE_OPACITY : 0,
                    transition: greyFadeIn(1155),
                    borderRadius: '1px',
                  }}
                />
              </>
            </div>

            {/* Cards grid */}
            <div
              ref={gridRef}
              className="cards-grid relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[16px] sm:gap-[20px] md:gap-[40px]"
            >
              {boxes.map((box, index) => {
                const isAddress = Boolean(box.revealContent);
                const isOpen = openSlideIndex === index;

                return (
                  <div
                    key={index}
                    className={`card-wrap transform transition-opacity duration-700 ease-out ${
                      isVisible ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      willChange: 'transform, opacity',
                      transitionDelay: `${0.55 + index * 0.12}s`,
                    }}
                  >
                    <div
                      className={`${box.bgColor || ''} ${box.height || ''} service-card relative rounded-[40px] sm:rounded-[40px] md:rounded-[30px] p-[20px] md:p-[28px] overflow-hidden group flex flex-col h-full`}
                    >
                      {/* Regular card content */}
                      <div
                        className={[
                          'card-inner relative z-10 transition-transform duration-300 ease-out group-hover:scale-[1.02] flex flex-col h-full',
                          // ✅ reserve space for the arrow on mobile/tablet for non-address cards
                          !isAddress ? 'pb-[76px] lg:pb-0' : '',
                        ].join(' ')}
                      >
                        <div className="flex flex-col items-start gap-[10px] md:gap-[16px]">
                          {box.icon && (
                            <img
                              src={box.icon}
                              alt={box.title}
                              className={[
                                'w-[36px] h-[36px] md:w-[50px] md:h-[50px]',
                                'transition-transform duration-300 group-hover:scale-105',
                                index === 2 ? 'icon-visibility-fix' : '',
                              ].join(' ')}
                            />
                          )}
                          <h3
                            className={`text-[44px] md:text-[44px] lg:text-[44px] font-anton uppercase ${box.textColor || ''}`}
                          >
                            {box.title}
                          </h3>
                        </div>
                        {box.description && (
                          <p className="mt-2 text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans text-global-4 leading-relaxed">
                            {box.description}
                          </p>
                        )}
                      </div>

                      {/* Inline slide panel (ADDRESS ONLY) */}
                      {isAddress && (
                        <div
                          className={[
                            'absolute inset-y-0 left-0 right-[56px]', // leave space for toggle button
                            'z-20',
                            box.bgColor || 'bg-white', // inherit card BG
                            box.textColor || 'text-black', // inherit card text color
                            'transform transition-transform duration-300 ease-out',
                            isOpen ? 'translate-x-0' : '-translate-x-full pointer-events-none',
                          ].join(' ')}
                          style={{ borderRadius: 'inherit' }}
                        >
                          <div className="h-full overflow-auto p-4 sm:p-5 md:p-6 pr-7 sm:pr-8">
                            <h4 className="font-anton mb-2 text-lg sm:text-xl md:text-2xl">
                              {box.title}
                            </h4>
                            <div
                              className="font-dm-sans whitespace-pre-line opacity-90
                                         text-[12px] sm:text-[13.5px] md:text-[15px] lg:text-[16px]
                                         leading-[1.35] sm:leading-[1.4] md:leading-[1.5]"
                            >
                              {box.revealContent}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Toggle button: “>” when closed, “<” when open */}
                      {isAddress ? (
                        <button
                          type="button"
                          onClick={() => setOpenSlideIndex(isOpen ? null : index)}
                          aria-label={isOpen ? 'Hide address' : 'Show full address'}
                          className="absolute right-[12px] top-1/2 -translate-y-1/2 z-30
                                     w-9 h-9 rounded-full bg-white text-black border border-black/10
                                     grid place-items-center shadow-sm hover:shadow transition"
                        >
                          <span className="text-base leading-none">{isOpen ? '<' : '>'}</span>
                        </button>
                      ) : (
                        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 lg:bottom-5 lg:right-5 z-30">
                          <ArrowButton contrast="light" size={isDesktop ? 54 : 44} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        @media (max-width: 1023.98px) {
          .group:hover {
            animation: float 3s ease-in-out infinite;
          }
        }

        .icon-visibility-fix {
          filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.35));
        }

        /* ===== Snap logic is DESKTOP-ONLY ===== */
        .cards-grid .card-wrap {
          transform: translateY(0);
          transition: none;
          will-change: auto;
        }

        @media (min-width: 1024px) {
          .cards-grid .card-wrap {
            transform: translateY(0);
            transition: transform 120ms ease-out;
            will-change: transform;
          }
          .cards-grid.cards-snapped .card-wrap:nth-child(1) {
            transform: translateY(-25px);
          }
          .cards-grid.cards-snapped .card-wrap:nth-child(2) {
            transform: translateY(-70px);
          }
          .cards-grid.cards-snapped .card-wrap:nth-child(3) {
            transform: translateY(-45px);
          }
          .cards-grid.cards-frozen .card-wrap {
            transition: none !important;
            will-change: auto;
          }
        }

        /* Arrow button (triggered by CARD hover, not the button) */
        .arrow-btn {
          position: relative;
          width: var(--size, 54px);
          height: var(--size, 54px);
          border-radius: 9999px;
          overflow: hidden;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .arrow-contrast-light {
          background: #fff;
          border: 1px solid rgba(0, 0, 0, 0.12);
          color: #111;
        }
        .arrow-contrast-dark {
          background: #111;
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #fff;
        }

        .arrow {
          position: absolute;
          width: 50%;
          height: 50%;
          will-change: transform, opacity;
          pointer-events: none;
          transition:
            transform 0.7s cubic-bezier(0.25, 0.8, 0.25, 1),
            opacity 0.7s cubic-bezier(0.25, 0.8, 0.25, 1);
        }

        /* direction: ↗ */
        .arrow-dir-ne {
          --tx: 160%;
          --ty: -160%;
          --itx: -160%;
          --ity: 160%;
        }

        /* base state */
        .arrow.front {
          transform: translate(0, 0);
          opacity: 1;
        }
        .arrow.back {
          transform: translate(var(--itx), var(--ity));
          opacity: 0;
        }

        /* Hover the CARD to animate the glyphs */
        .service-card:hover .arrow.front {
          transform: translate(var(--tx), var(--ty));
          opacity: 0;
        }
        .service-card:hover .arrow.back {
          transform: translate(0, 0);
          opacity: 1;
        }
      `}</style>
    </section>
  );
}
