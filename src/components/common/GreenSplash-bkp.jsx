
// src/components/common/GreenSplash.jsx
import { useEffect, useRef, useCallback, useState } from 'react';

/* Viewport helper (used for dynamic sensitivity) */
const getViewport = () => {
  const vv = window.visualViewport;
  if (vv) return { w: Math.round(vv.width), h: Math.round(vv.height) };
  const de = document.documentElement;
  return {
    w: de?.clientWidth || window.innerWidth || 1024,
    h: de?.clientHeight || window.innerHeight || 768,
  };
};

export default function GreenSplash() {
  const splashRef = useRef(null);

  // animation state
  const [splashDone, setSplashDone] = useState(false);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef(0);
  const lockRef = useRef(true);          // lock page scroll during splash
  const touchStartY = useRef(0);

  // dynamic scroll sensitivity based on live viewport height
  const sensitivityRef = useRef(500);
  const updateSensitivity = useCallback(() => {
    const { h } = getViewport();
    sensitivityRef.current = Math.max(260, Math.min(h * 0.60, 560));
  }, []);

  const setSplashProgress = useCallback((p) => {
    const el = splashRef.current;
    if (el) el.style.setProperty('--p', String(Math.max(0, Math.min(1, p))));
  }, []);

  const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

  useEffect(() => {
    // init
    targetRef.current = 0;
    currentRef.current = 0;
    setSplashProgress(0);
    updateSensitivity();

    // RAF tick
    const tick = () => {
      const SMOOTH = 0.18;
      const c = currentRef.current;
      const t = targetRef.current;
      const next = c + (t - c) * SMOOTH;
      const eased = easeOutQuint(next);
      currentRef.current = next;
      setSplashProgress(eased);

      // mark done once fully opened
      if (t >= 1 && Math.abs(1 - next) < 0.001 && lockRef.current) {
        lockRef.current = false;
        setSplashProgress(1);
        setSplashDone(true);
      }

      if (lockRef.current || Math.abs(t - next) > 0.0005) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    const drive = (delta) => {
      const SENS = sensitivityRef.current;
      targetRef.current = Math.max(0, Math.min(1, targetRef.current + delta / SENS));
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
      if (lockRef.current) {
        // keep page from scrolling while splash is active
        (document.scrollingElement || document.documentElement).scrollTop = 0;
      }
    };

    const onWheel = (e) => {
      if (!lockRef.current) return;
      e.preventDefault();
      drive(e.deltaY);
    };

    const onTouchStart = (e) => {
      if (!e.touches?.length) return;
      touchStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (!e.touches?.length) return;
      const y = e.touches[0].clientY;
      const dy = touchStartY.current - y;
      e.preventDefault();
      drive(dy);
      touchStartY.current = y;
    };

    const onResizeLike = () => {
      updateSensitivity();
    };

    const optsNonPassive = { passive: false };
    const optsPassive = { passive: true };

    window.addEventListener('wheel', onWheel, optsNonPassive);
    window.addEventListener('touchstart', onTouchStart, optsPassive);
    window.addEventListener('touchmove', onTouchMove, optsNonPassive);
    window.addEventListener('resize', onResizeLike, optsPassive);
    window.addEventListener('orientationchange', onResizeLike, optsPassive);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', onResizeLike, optsPassive);
      window.visualViewport.addEventListener('scroll', onResizeLike, optsPassive);
    }

    // start loop
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResizeLike);
      window.removeEventListener('orientationchange', onResizeLike);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', onResizeLike);
        window.visualViewport.removeEventListener('scroll', onResizeLike);
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [setSplashProgress, updateSensitivity]);

  const scribble = `${import.meta.env.BASE_URL}images/scribble-black.svg`;

  return (
    <div
      ref={splashRef}
      className="splash fixed inset-0 z-[999] flex items-center justify-center pointer-events-none"
      style={{ '--p': 0, '--splash-bg': '#A1F480' }}
      aria-hidden={splashDone ? 'true' : 'false'}
    >
      <div className="text-center">
        <h2 className="font-anton uppercase tracking-tight text-black text-[40px] sm:text-[72px] md:text-[96px] leading-[1.1]">
          EVENTUALLY,
        </h2>
        <div className="relative h-[18px] mt-1 mb-2">
          <img src={scribble} alt="" className="mx-auto h-[18px] object-contain" draggable="false" />
        </div>
        <h2 className="font-anton uppercase tracking-tight text-black text-[40px] sm:text-[72px] md:text-[96px] leading-[1.1]">
          EVERYTHING CONNECTS!
        </h2>
      </div>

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
          transition: opacity 0.2s linear;
        }
        .splash::after {
          content: "";
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: var(--header-h, 72px);
          background: inherit;
          pointer-events: none;
        }
        .splash[aria-hidden="true"] {
          opacity: 0;
        }
      `}</style>
    </div>
  );
}
