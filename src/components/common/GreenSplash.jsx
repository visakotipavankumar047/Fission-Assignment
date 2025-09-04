// src/components/common/GreenSplash.jsx
import { useEffect, useRef, useCallback, useState } from 'react';

/* viewport helper (for scroll sensitivity only) */
const getViewport = () => {
  const vv = window.visualViewport;
  if (vv) return { w: Math.round(vv.width), h: Math.round(vv.height) };
  const de = document.documentElement;
  return {
    w: de?.clientWidth || window.innerWidth || 1024,
    h: de?.clientHeight || window.innerHeight,
  };
};

export default function GreenSplash() {
  const splashRef = useRef(null);

  /* ---------------- scroll-to-reveal ---------------- */
  const [splashDone, setSplashDone] = useState(false);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef(0);
  const lockRef = useRef(true);
  const touchStartY = useRef(0);
  const sensitivityRef = useRef(500);

  // NEW: store how much scroll we blocked while locked
  const preventedDeltaYRef = useRef(0);

  const cleanupInterceptors = useRef(() => {});

  const updateSensitivity = useCallback(() => {
    sensitivityRef.current = Math.max(260, Math.min(getViewport().h * 0.6, 560));
  }, []);

  const setSplashProgress = useCallback((p) => {
    splashRef.current?.style.setProperty('--p', String(Math.max(0, Math.min(1, p))));
  }, []);

  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

  useEffect(() => {
    targetRef.current = 0;
    currentRef.current = 0;
    setSplashProgress(0);
    updateSensitivity();

    const drive = (delta) => {
      targetRef.current = Math.max(
        0,
        Math.min(1, targetRef.current + delta / sensitivityRef.current)
      );
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
      
    };
    

    const onWheel = (e) => {
      if (!lockRef.current) return; // do nothing once unlocked
      e.preventDefault();
      preventedDeltaYRef.current += e.deltaY; // accumulate blocked wheel delta
      drive(e.deltaY);
    };

    const onTouchStart = (e) => {
      if (!lockRef.current) return; // ignore when unlocked to allow native scroll
      if (!e.touches?.length) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!lockRef.current) return; // critical: don't block native scroll after unlock
      if (!e.touches?.length) return;
      const y = e.touches[0].clientY;
      e.preventDefault(); // only while locked
      const dy = touchStartY.current - y;
      preventedDeltaYRef.current += dy; // accumulate blocked touch delta
      drive(dy);
      touchStartY.current = y;
    };

    const optsNP = { passive: false };
    const optsP = { passive: true };

    window.addEventListener('wheel', onWheel, optsNP);
    window.addEventListener('touchstart', onTouchStart, optsP);
    window.addEventListener('touchmove', onTouchMove, optsNP);
    window.addEventListener('resize', updateSensitivity, optsP);
    window.addEventListener('orientationchange', updateSensitivity, optsP);

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateSensitivity, optsP);
      window.visualViewport.addEventListener('scroll', updateSensitivity, optsP);
    }

    // allow calling cleanup from inside tick when we unlock
    cleanupInterceptors.current = () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', updateSensitivity);
      window.removeEventListener('orientationchange', updateSensitivity);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateSensitivity);
        window.visualViewport.removeEventListener('scroll', updateSensitivity);
      }
    };

    const applyBlockedDelta = () => {
      const scroller = document.scrollingElement || document.documentElement;
      const dy = preventedDeltaYRef.current;
      
       // Discard blocked scroll to prevent jump after splash unlock
       preventedDeltaYRef.current = 0;
      
    };

    const unlockNow = () => {
      if (!lockRef.current) return;
      lockRef.current = false;
      setSplashProgress(1);
      setSplashDone(true);
      cleanupInterceptors.current?.();
      // replay the blocked scroll in the next frame so layout is stable
      requestAnimationFrame(applyBlockedDelta);
    };

    const tick = () => {
      const c = currentRef.current;
      const t = targetRef.current;
      const next = c + (t - c) * 0.18;
      currentRef.current = next;
      setSplashProgress(easeOutQuint(next));

      // unlock immediately once target hits 1 (don’t wait for convergence)
      if (t >= 1 && lockRef.current) {
        unlockNow();
      }

      rafRef.current =
        lockRef.current || Math.abs(t - next) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cleanupInterceptors.current?.();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [setSplashProgress, updateSensitivity]);

  /* --------- pixel-match loader (measure ONLY "Eventually,") --------- */
  const rootRef = useRef(null);
  const wordRef = useRef(null);
  const slotRef = useRef(null);
  const roRef = useRef(null);

  // same ratios as Loading_Page
  const LEFT_INSET_RATIO = 0.05; // 5% into "Eventually," width
  const SLOT_W_RATIO = 0.9; // slot reserves 90% of "Eventually," width
  const SCRIBBLE_W_RATIO = 0.93; // scribble itself is 93% of "Eventually," width

  // pin CSS custom props from the FIRST LINE width, never the whole block
  const measureAndPin = useCallback(() => {
    const root = rootRef.current,
      word = wordRef.current,
      slot = slotRef.current;
    if (!root || !word || !slot) return;

    // IMPORTANT: use the rendered width of the "Eventually," span only
    const w = Math.round(word.getBoundingClientRect().width || 0);
    root.style.setProperty('--ev-w', `${w}px`);
    root.style.setProperty('--ev-w-locked', `${w}px`);

    // viewport pin like the loader
    const wordRect = word.getBoundingClientRect();
    const slotRect = slot.getBoundingClientRect();
    const leftFixed = Math.round(wordRect.left + w * LEFT_INSET_RATIO);
    const topFixed = Math.round(slotRect.top);
    root.style.setProperty('--ev-left-fixed', `${leftFixed}px`);
    root.style.setProperty('--ev-top-fixed', `${topFixed}px`);
  }, []);

  useEffect(() => {
    measureAndPin();

    const ro = new ResizeObserver(measureAndPin);
    roRef.current = ro;
    if (wordRef.current) ro.observe(wordRef.current);

    const onResize = () => measureAndPin();
    window.addEventListener('resize', onResize);

    // ensure fonts are loaded before final pin
    const done = () => requestAnimationFrame(measureAndPin);
    if ('fonts' in document && document.fonts?.ready) {
      document.fonts.ready.then(done).catch(done);
    } else {
      done();
    }

    return () => {
      window.removeEventListener('resize', onResize);
      try {
        ro.disconnect();
      } catch {}
    };
  }, [measureAndPin]);

  const scribbleUrl = `${import.meta.env.BASE_URL}images/scribble-black-1.svg`; // no animation

  return (
    <section
      ref={splashRef}
      className="splash fixed inset-0 z-[1100] flex items-center justify-center pointer-events-none"
      style={{ '--p': 0, '--splash-bg': '#A1F480' }}
      aria-hidden={splashDone ? 'true' : 'false'}
    >
      <h1
        ref={rootRef}
        className="font-anton uppercase text-black text-center leading-[0.95] tracking-normal text-[36px] sm:text-[56px] md:text-[72px] lg:text-[96px]"
      >
        <span className="block w-fit mx-auto">
          {/* line 1 (measured) */}
          <span ref={wordRef} className="block">
            Eventually,
          </span>

          {/* interline slot identical to loader */}
          <span
            ref={slotRef}
            className="relative block overflow-visible"
            style={{
              width: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * ' + SLOT_W_RATIO + ')',
              aspectRatio: '452 / 20',
              lineHeight: 0,
              marginLeft: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * 0.02)',
            }}
          >
            {/* the actual scribble, pinned to viewport with loader math */}
            <span
              className="block pointer-events-none"
              style={{
                color: 'currentColor',
                WebkitMaskImage: `url(${scribbleUrl})`,
                WebkitMaskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskImage: `url(${scribbleUrl})`,
                maskRepeat: 'no-repeat',
                maskPosition: 'center',
                maskSize: 'contain',
                backgroundColor: 'currentColor',

                position: 'fixed',
                left: 'var(--ev-left-fixed, 0px)',
                top: 'var(--ev-top-fixed, 0px)',
                width: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * ' + SCRIBBLE_W_RATIO + ')',
                aspectRatio: '452 / 15',
              }}
              aria-hidden="true"
            />
          </span>

          {/* line 2 (does NOT affect the scribble width) */}
          <span className="block" aria-live="polite" aria-atomic="true">
            <span className="relative inline-block align-baseline">
              Everything connects!
              {/* Invisible spacer keeps line width identical to loader */}
              <span className="inline-block invisible w-[1ch]">|</span>
            </span>
          </span>
        </span>
      </h1>

      <style>{`
        .splash {
          --p: 0;
          background: var(--splash-bg, #A1F480);
          -webkit-mask-image: radial-gradient(circle at 50% 50%, transparent calc(var(--p) * 120vmax), #000 calc(var(--p) * 120vmax));
          mask-image: radial-gradient(circle at 50% 50%, transparent calc(var(--p) * 120vmax), #000 calc(var(--p) * 120vmax));
          -webkit-mask-size: 100% 100%;
          mask-size: 100% 100%;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          transition: opacity 0.4s ease-out;
        }
        /* keep covering the fixed header until splash is gone */
        .splash::after {
          content: "";
          position: fixed;
          top: 0; left: 0; right: 0;
          height: var(--header-h, 72px);
          background: inherit;
          pointer-events: none;
        }
        .splash[aria-hidden="true"] {
          opacity: 0;
          pointer-events: none;
        }
      `}</style>
    </section>
  );
}
