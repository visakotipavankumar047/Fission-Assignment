import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom'; // ← NEW
import Button from '../ui/Button';
import HeroGridCanvas from '../common/HeroGridCanvas';

export default function HeroSection({
  size = 'full',
  offset = 24,
  subtitle,
  title,
  underlineImage,
  description,
  buttonText,
  buttonLink,
  leftImage,
  rightImage,
  taglineText,
  taglineHighlight,
  inlineUnderlineTarget,
}) {
  const heroRef = useRef(null);
  const contentRef = useRef(null);

  const { pathname } = useLocation();                                // ← NEW
  const isHome = pathname === '/' || pathname.startsWith('/home');   // ← NEW
  const WINDOWED_HOME_BIAS = 42;   // px, move down a bit on Home     // ← NEW (tweak if you like)
  const WINDOWED_OTHER_BIAS = -32; // px, move up a bit elsewhere     // ← NEW (tweak if you like)

  /* ---- Only enable inline underline when the prop is present AND found in title ---- */
  const { hasInline, preTitle, inlinePhrase, postTitle } = useMemo(() => {
    if (!inlineUnderlineTarget || typeof title !== 'string') {
      return { hasInline: false, preTitle: title, inlinePhrase: '', postTitle: '' };
    }
    const idx = title.lastIndexOf(inlineUnderlineTarget);
    if (idx === -1) {
      return { hasInline: false, preTitle: title, inlinePhrase: '', postTitle: '' };
    }
    return {
      hasInline: true,
      preTitle: title.slice(0, idx),
      inlinePhrase: inlineUnderlineTarget,
      postTitle: title.slice(idx + inlineUnderlineTarget.length),
    };
  }, [title, inlineUnderlineTarget]);

  const isAboutTitle = useMemo(
    () => typeof title === 'string' && /built on 15 years of grit/i.test(title),
    [title]
  );

  const inlineWordDisplay = useMemo(() => {
    if (!inlineUnderlineTarget) return '';
    return inlineUnderlineTarget.slice(0, 1).toUpperCase() + inlineUnderlineTarget.slice(1);
  }, [inlineUnderlineTarget]);

  /* ----------------------------- WINDOW FIT ----------------------------- */
  const setSizingVars = useCallback(() => {
    const root = heroRef.current;
    if (!root) return;
    const viewportH =
      (window.visualViewport && Math.round(window.visualViewport.height)) || window.innerHeight;
    root.style.setProperty('--vh', `${viewportH}px`);
  }, []);

  useEffect(() => {
    setSizingVars();
    const onResize = () => setSizingVars();
    const onScroll = () => setSizingVars();
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResize);
      window.visualViewport.addEventListener('scroll', onResize);
    }
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', onResize);
        window.visualViewport.removeEventListener('scroll', onResize);
      }
    };
  }, [setSizingVars]);

  /* ----------------------------- TYPEWRITER (unchanged) ----------------------------- */
  const prefix = useMemo(() => ({ text: 'Delivering excellence in', className: 'font-light' }), []);
  const varSegments = useMemo(
    () => [
      { text: 'IT services', className: 'font-extrabold' },
      { text: '\u00A0for\u00A0', className: 'font-light' },
      { text: '15+ years', className: 'font-extrabold text-[#A1F480]' },
    ],
    []
  );
  const varFull = useMemo(() => varSegments.map((s) => s.text).join(''), [varSegments]);
  const TOTAL = varFull.length;
  const [count, setCount] = useState(0);
  const [dir, setDir] = useState(1);
  const getSpeed = useCallback(() => {
    const w = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1024;
    if (w < 480) return 85;
    if (w < 768) return 75;
    if (w < 1024) return 65;
    if (w < 1440) return 55;
    return 45;
  }, []);
  const getHold = useCallback(() => {
    const w = (window.visualViewport && window.visualViewport.width) || window.innerWidth || 1024;
    if (w < 768) return 900;
    if (w < 1024) return 800;
    return 650;
  }, []);
  useEffect(() => {
    let delay = getSpeed();
    if (dir === 1 && count >= TOTAL) delay = getHold();
    if (dir === -1 && count <= 0) delay = getHold();
    const id = setTimeout(() => {
      if (dir === 1 && count >= TOTAL) {
        setDir(-1);
        setCount(Math.max(TOTAL - 1, 0));
      } else if (dir === -1 && count <= 0) {
        setDir(1);
        setCount(Math.min(1, TOTAL));
      } else {
        setCount((c) => c + dir);
      }
    }, delay);
    return () => clearTimeout(id);
  }, [count, dir, TOTAL, getSpeed, getHold]);

  const renderVarTyped = (limit) => {
    let remaining = Math.max(0, Math.min(limit, TOTAL));
    const out = [];
    for (let i = 0; i < varSegments.length; i += 1) {
      const { text, className } = varSegments[i];
      if (remaining <= 0) break;
      if (remaining >= text.length) {
        out.push(<span key={`vseg-${i}`} className={className}>{text}</span>);
        remaining -= text.length;
      } else {
        out.push(<span key={`vseg-${i}`} className={className}>{text.slice(0, remaining)}</span>);
        remaining = 0;
      }
    }
    return out;
  };

  const [breakLine, setBreakLine] = useState(false);
  const handlePointerDown = () => !breakLine && setBreakLine(true);

  /* ----------------------------- EXACT VERTICAL CENTER ----------------------------- */
  const isFullscreenLike = () => {
    const docFS = !!document.fullscreenElement;
    const mediaFS = window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches;
    const vpH =
      (window.visualViewport && Math.round(window.visualViewport.height)) || window.innerHeight;
    const scrH = window.screen?.height || 0;
    const closeToScreen = scrH ? Math.abs(vpH - scrH) <= 2 : false;
    return docFS || mediaFS || closeToScreen;
  };

  const recenter = useCallback(() => {
    const section = heroRef.current;
    const content = contentRef.current;
    if (!section || !content) return;

    // reset offset to measure true content height
    content.style.setProperty('--hero-offset', '0px');

    requestAnimationFrame(() => {
      const sectionRect = section.getBoundingClientRect();
      const sectionH = sectionRect.height || 0;

      const headerH = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue('--header-h')
      ) || 0;

      const fullscreen = isFullscreenLike();
      const basisH = fullscreen ? sectionH : Math.max(0, sectionH - headerH);

      const baseRect = content.getBoundingClientRect();
      let top = baseRect.top;
      let bottom = baseRect.bottom;
      content.querySelectorAll('*').forEach((node) => {
        const r = node.getBoundingClientRect?.();
        if (r && Number.isFinite(r.top) && Number.isFinite(r.bottom)) {
          top = Math.min(top, r.top);
          bottom = Math.max(bottom, r.bottom);
        }
      });

      const contentH = Math.max(0, bottom - top);
      let offsetPx = Math.floor((basisH - contentH) / 2);

      // ********** WINDOWED-ONLY BIAS BY ROUTE **********
      if (!fullscreen) {
        offsetPx += isHome ? WINDOWED_HOME_BIAS : WINDOWED_OTHER_BIAS;
      }
      // **************************************************

      content.style.setProperty('--hero-offset', `${offsetPx}px`);
    });
  }, [isHome]); // ← CHANGED: rerun when route changes

  useEffect(() => {
    recenter();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => recenter()).catch(() => {});
    }

    const onR = () => requestAnimationFrame(() => recenter());
    const ro = new ResizeObserver(onR);
    if (heroRef.current) ro.observe(heroRef.current);
    if (contentRef.current) ro.observe(contentRef.current);
    let ticking = false;
      const throttledRecenter = () => {
        if (!ticking) {
          window.requestAnimationFrame(() => {
            onR();
            ticking = false;
          });
          ticking = true;
        }
      };

    window.addEventListener('resize', throttledRecenter);
window.addEventListener('load', throttledRecenter);
if (window.visualViewport) window.visualViewport.addEventListener('resize', throttledRecenter);
document.addEventListener('fullscreenchange', throttledRecenter);
window.addEventListener('orientationchange', throttledRecenter);

    return () => {
  ro.disconnect();
  window.removeEventListener('resize', throttledRecenter);
  window.removeEventListener('load', throttledRecenter);
  if (window.visualViewport) window.visualViewport.removeEventListener('resize', throttledRecenter);
  document.removeEventListener('fullscreenchange', throttledRecenter);
  window.removeEventListener('orientationchange', throttledRecenter);
};
  }, [recenter]);
  

  const handleUnderlineLoad = () => recenter();

  return (
    <>
      <section
        ref={heroRef}
        className={`w-full bg-global-1 relative overflow-hidden hero-fit hero-grid-skin ${size === 'full' ? 'size-full' : 'size-sub'} overlap-header`}
      >
        <HeroGridCanvas attachRef={heroRef} />

        <div className="w-full h-full ">
          <div
            ref={contentRef}
            className="w-full h-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 relative z-10 flex flex-col md:pt-[25%] lg:pt-[5%] justify-center hero-content"
            style={{ '--hero-offset': typeof offset === 'number' ? `${offset}px` : offset }}
          >
            {subtitle && (
              <p className="text-[20px] sm:text-[25px] md:text-[30px] font-dm-sans text-global-5 mb-[17px] md:mb-[20px] animate-fade-in-up opacity-0 animation-delay-300">
                {subtitle}
              </p>
            )}

            <h1 className="font-anton uppercase text-global-8 text-[40px] sm:text-[75px] md:text-[90px] leading-[55px] sm:leading-[83px] md:leading-[110px] max-w-[1102px] relative animate-scale-in-bounce opacity-0 animation-delay-600">
              <span className="relative inline-block">
                {!hasInline ? (
                  <>
                    {title}
                    {underlineImage && (
                      <img
                        src={underlineImage}
                        alt="Decorative underline"
                        className="absolute lg:top-[85%] left-0 w-[70%] sm:w-[50%] lg:w-[30%]"
                        style={{ opacity: 1 }}
                        onLoad={handleUnderlineLoad}
                      />
                    )}
                  </>
                ) : (
                  <>
                    {isAboutTitle ? (
                      <span>
                        <span className="block md:inline">
                          Built on <span className="text-[#A1F480]">15</span>
                        </span>
                        <span className="block md:inline md:ml-2">
                          <span className="text-[#A1F480]">Years</span> of grit
                        </span>
                        <br className="hidden md:block" />
                        <span className="block md:inline md:ml-0">
                          &{' '}
                          <span className="relative inline-block align-baseline md:whitespace-nowrap">
                            {inlineWordDisplay || inlinePhrase}
                            {underlineImage && (
                              <img
                                src={underlineImage}
                                alt=""
                                aria-hidden="true"
                                className="absolute left-0 bottom-[-0.18em] w-full max-w-full h-auto pointer-events-none select-none block"
                                style={{ transform: 'translateZ(0)' }}
                                onLoad={handleUnderlineLoad}
                              />
                            )}
                          </span>
                        </span>
                      </span>
                    ) : (
                      <span>
                        {preTitle.split(/(15\s*Years)/i).map((chunk, i) =>
                          /15\s*Years/i.test(chunk) ? (
                            <span key={i} className="text-[#A1F480]">{chunk}</span>
                          ) : (
                            <span key={i}>{chunk}</span>
                          )
                        )}
                        <span className="relative inline-block align-baseline md:whitespace-nowrap">
                          {inlinePhrase}
                          {underlineImage && (
                            <img
                              src={underlineImage}
                              alt=""
                              aria-hidden="true"
                              className="absolute left-0 bottom-[-0.18em] w-full max-w-full h-auto pointer-events-none select-none block"
                              style={{ transform: 'translateZ(0)' }}
                              onLoad={handleUnderlineLoad}
                            />
                          )}
                        </span>
                        {postTitle}
                      </span>
                    )}
                  </>
                )}

                {description && (
                  <span className="align-top inline-flex flex-col items-start max-w-[520px] mt-8 md:ml-8">
                    <div className="text-[16px] sm:text-[18px] font-dm-sans font-normal leading-[1.3] text-global-4 normal-case space-y-1.5">
                      {Array.isArray(description)
                        ? description.map((p, i) => <p key={i}>{p}</p>)
                        : description}
                    </div>
                    {buttonText && (
                      <Button
                        variant="primary"
                        size="medium"
                        rightImage={{
                          src: `${import.meta.env.BASE_URL}images/img_vector.svg`,
                          width: 30,
                          height: 30,
                        }}
                        className="mt-4 bg-[#A1F480] text-black px-[20px] sm:px-[35px] md:px-[50px] py-[6px] sm:py-[8px] md:py-[10px] rounded-[22px] transition-all duration-200 hover:brightness-95 active:scale-[0.99]">
                        {buttonText}
                      </Button>
                    )}
                  </span>
                )}
              </span>
            </h1>

            {taglineText && (
              <div className="text-center mt-[40px] md:mt-[80px] ">
                <p
                  className="text-[18px] sm:text-[21px] md:text-[24px] font-dm-sans text-[#6D7769] inline-flex items-end justify-end flex-wrap"
                  onPointerDown={handlePointerDown}
                >
                  <span className={prefix.className}>{prefix.text}</span>
                  <span
                    className={`typewriter items-baseline ${
                      breakLine ? 'block w-full mt-2' : 'inline-flex ml-[4px] sm:ml-[6px] md:ml-[8px]'
                    }`}
                  >
                    {renderVarTyped(count)}
                    <span className="caret" aria-hidden="true" />
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Scoped CSS */}
        <style>{`
          .hero-fit { overflow: visible; touch-action: pan-y; }
          .overlap-header { margin-top: calc(-1 * var(--header-h, 0px)); }

          @supports (height: 100dvh) {
            .hero-fit.size-full { min-height: 100dvh; }
          }
          @supports not (height: 100dvh) {
            .hero-fit.size-full { min-height: var(--vh, 100vh); }
          }

          @supports (height: 100dvh) {
            .hero-fit.size-sub { min-height: 100dvh; }
            @media (min-width: 768px) {
              .hero-fit.size-sub { min-height: max(860px, 100dvh); }
            }
          }
          @supports not (height: 100dvh) {
            .hero-fit.size-sub { min-height: var(--vh, 100vh); }
            @media (min-width: 768px) {
              .hero-fit.size-sub { min-height: max(860px, var(--vh, 100vh)); }
            }
          }

          .hero-fit > .w-full.h-full { min-height: 100%; }
          .hero-grid-skin {
            --grid-gap: 56px;
            --line-w: 1px;
            --grid-line: rgba(255, 255, 255, 0.08);
            --grid-accent: #a1f480;
          }
          @media (max-width: 1024px) { .hero-grid-skin { --grid-gap: 44px; } }
          @media (max-width: 640px)  { .hero-grid-skin { --grid-gap: 34px; } }

          .typewriter, .typewriter span { white-space: pre; }
          .typewriter .caret {
            display: inline-block; width: 1px; height: 1em; margin-left: 2px; background: currentColor;
            animation: caret-blink 1s steps(1, end) infinite; transform: translateY(2px);
          }
          @keyframes caret-blink { 0%,49%{opacity:1} 50%,100%{opacity:0} }

          @keyframes fadeInDown { from{opacity:0;transform:translateY(-30px)} to{opacity:1;transform:translateY(0)} }
          @keyframes fadeInUp   { from{opacity:0;transform:translateY(30px)}  to{opacity:1;transform:translateY(0)} }
          @keyframes slideInLeft  { from{opacity:0;transform:translateX(-100px) translateY(-50%)} to{opacity:1;transform:translateX(0) translateY(-50%)} }
          @keyframes slideInRight { from{opacity:0;transform:translateX(100px)  translateY(-50%)} to{opacity:1;transform:translateX(0) translateY(-50%)} }
          @keyframes scaleInBounce { 0%{opacity:0;transform:scale(.3)} 50%{opacity:1;transform:scale(1.05)} 70%{transform:scale(.95)} 100%{opacity:1;transform:scale(1)} }

          .animate-fade-in-up { animation: fadeInUp 0.8s ease-out forwards; }
          .animate-slide-in-left { animation: slideInLeft 1s ease-out forwards; }
          .animate-slide-in-right { animation: slideInRight 1s ease-out forwards; }
          .animate-scale-in-bounce { animation: scaleInBounce 1.2s ease-out forwards; }

          .hero-content { 
          transform: translate3d(0, var(--hero-offset, 0px), 0); 
          will-change: transform;
          transition: transform 0.3s ease-out; /* smooths the jump */
        }
          @media (max-width: 767px) { .hero-content { --hero-offset: 12px; } }

          .animate-fade-in-up,
          .animate-scale-in-bounce { opacity: 1; }

          @media (prefers-reduced-motion: reduce) {
            .animate-fade-in-up, .animate-scale-in-bounce { animation: none !important; }
          }
        `}</style>
      </section>
    </>
  );
}
