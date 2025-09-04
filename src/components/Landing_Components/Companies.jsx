import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export const Companies = () => {
  const companies = ['Lorem Ipsum', 'Lorem Ipsum', 'Lorem Ipsum', 'Lorem Ipsum'];

  // Refs
  const marqueeRef = useRef(null);
  const rafRef = useRef(null);
  const lastTsRef = useRef(0);
  const offsetRef = useRef(0); // pixels scrolled left within current first item
  const speedRef = useRef(60); // px/sec, set on start

  // UI state (kept for your bumps)
  const [bumpLeft, setBumpLeft] = useState(false);
  const [bumpRight, setBumpRight] = useState(false);

  const SPEED = { desktop: 60, mobile: 30 };

  const onTouchCancel = () => {
    draggingRef.current = false;
    // Nuke any paused state and restart rAF immediately
    startAutoScroll();
  };

  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 300);
  };

  // Drag refs
  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const movedRef = useRef(false);

  // Move multiple items from right to left until offset is back in range
  const recycleRightWhileNeeded = () => {
    const track = marqueeRef.current;
    if (!track) return;

    const gap = getGapPx();
    let guard = 100;
    while (guard-- > 0 && offsetRef.current < 0) {
      const last = track.lastElementChild;
      if (!last) break;
      const step = last.getBoundingClientRect().width + gap;
      track.insertBefore(last, track.firstElementChild);
      offsetRef.current += step; // keep visual position stable
    }
  };

  // Touch handlers
  const onTouchStart = (e) => {
    // Only single-finger drags
    if (!e.touches || e.touches.length !== 1) return;
    draggingRef.current = true;
    movedRef.current = false;
    startXRef.current = e.touches[0].clientX;
    startOffsetRef.current = offsetRef.current;
    stopAutoScroll();
  };

  const onTouchMove = (e) => {
    if (!draggingRef.current || !e.touches || e.touches.length !== 1) return;
    // Prevent page scroll so the drag feels direct
    e.preventDefault();

    const x = e.touches[0].clientX;
    const dx = startXRef.current - x; // dragging left => positive dx
    if (Math.abs(dx) > 2) movedRef.current = true;

    offsetRef.current = startOffsetRef.current + dx;

    // Recycle both directions if needed
    recycleLeftToRight();
    recycleRightWhileNeeded();
    applyTransform();
  };

  const onTouchEnd = () => {
    draggingRef.current = false;
    // Resume auto after a moment
    setTimeout(startAutoScroll, 120);
  };

  const splitTwo = (label) => {
    const parts = label.trim().split(/\s+/);
    const first = parts.shift() || '';
    const second = parts.join(' ') || '';
    return { first, second };
  };

  const getGapPx = () => {
    const el = marqueeRef.current;
    if (!el) return 100;
    const gap = getComputedStyle(el).gap || '100px';
    const n = parseFloat(gap);
    return Number.isFinite(n) ? n : 100;
  };

  const stopAutoScroll = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  // Ensure there are enough nodes to cover 2.5x viewport width
  const ensureFilled = () => {
    const track = marqueeRef.current;
    if (!track) return;
    const viewport = track.parentElement; // .marquee-viewport
    if (!viewport) return;

    const targetWidth = viewport.offsetWidth * 2.5;
    let guard = 200; // safety loop guard, we’re not building a black hole
    while (track.scrollWidth < targetWidth && guard-- > 0) {
      // clone children in order
      const kids = Array.from(track.children);
      if (kids.length === 0) break;
      for (const k of kids) {
        const clone = k.cloneNode(true);
        clone.classList.add('cloned'); // debug-friendly
        track.appendChild(clone);
        if (track.scrollWidth >= targetWidth) break;
      }
    }
  };

  const recycleLeftToRight = () => {
    const track = marqueeRef.current;
    if (!track) return;

    const gap = getGapPx();

    // Move as many items as needed in the SAME frame
    // Recompute 'first' and 'step' each iteration so it handles varied widths
    let guard = 100; // sanity guard
    while (guard-- > 0) {
      const first = track.firstElementChild;
      if (!first) break;

      const itemWidth = first.getBoundingClientRect().width;
      const step = itemWidth + gap;

      if (offsetRef.current >= step) {
        offsetRef.current -= step;
        track.appendChild(first);
        // loop again in case we're still past the next item
        continue;
      }
      break; // no more to recycle this frame
    }
  };

  const recycleRightToLeft = () => {
    // Used when scrolling left manually
    const track = marqueeRef.current;
    if (!track) return;

    const last = track.lastElementChild;
    if (!last) return;

    const gap = getGapPx();
    const itemWidth = last.getBoundingClientRect().width;
    const step = itemWidth + gap;

    // Move last to front and advance offset so visual stays put
    track.insertBefore(last, track.firstElementChild);
    offsetRef.current += step;
  };

  const applyTransform = () => {
    const track = marqueeRef.current;
    if (!track) return;

    // Snap to integer pixels to avoid half-pixel shimmer
    const x = -offsetRef.current;
    track.style.transform = `translate3d(${x.toFixed(3)}px,0,0)`;
  };

  const loop = (ts) => {
    const track = marqueeRef.current;
    if (!track) return;

    if (!lastTsRef.current) lastTsRef.current = ts;
    const dt = Math.min(48, Math.max(0, ts - lastTsRef.current));
    lastTsRef.current = ts;

    offsetRef.current += (speedRef.current * dt) / 1000;

    recycleLeftToRight();
    applyTransform();

    rafRef.current = requestAnimationFrame(loop);
  };

  const startAutoScroll = () => {
    stopAutoScroll();
    const track = marqueeRef.current;
    if (!track) return;

    // transition off; we’re rAF-driven
    track.style.transition = 'none';
    track.style.willChange = 'transform';

    const isMobile = window.matchMedia('(max-width: 640px)').matches;
    speedRef.current = isMobile ? SPEED.mobile : SPEED.desktop;

    lastTsRef.current = 0;
    rafRef.current = requestAnimationFrame(loop);
  };

  // Manual buttons: move exactly one chip at a time, no snapback
  const scrollRight = () => {
    // visually move left
    runBump(setBumpRight);
    stopAutoScroll();

    const track = marqueeRef.current;
    if (!track) return;

    const gap = getGapPx();
    const first = track.firstElementChild;
    if (!first) return;

    // Advance by one chip width + gap
    const stepOnce = first.getBoundingClientRect().width + gap;
    offsetRef.current += stepOnce;

    // In case we overshoot across more than one chip due to throttling,
    // recycle as many as needed right now to avoid any whitespace.
    recycleLeftToRight();
    applyTransform();

    setTimeout(startAutoScroll, 400);
  };

  const scrollLeft = () => {
    // visually move right
    runBump(setBumpLeft);
    stopAutoScroll();

    recycleRightToLeft();
    applyTransform();

    setTimeout(startAutoScroll, 400);
  };

  useLayoutEffect(() => {
    // 1) Wait for fonts to avoid width drift
    const ready = 'fonts' in document ? document.fonts.ready : Promise.resolve();
    let resizeObs = null;

    ready.then(() => {
      ensureFilled();
      // Reset offset to a sane value and paint
      offsetRef.current = 0;
      applyTransform();
      startAutoScroll();

      // Track content size, keep it filled if container grows
      const track = marqueeRef.current;
      if (track && 'ResizeObserver' in window) {
        resizeObs = new ResizeObserver(() => {
          ensureFilled();
          applyTransform();
        });
        resizeObs.observe(track);
        // Watch viewport too, in case max-width changes
        track.parentElement && resizeObs.observe(track.parentElement);
      }
    });

    // Reveal animation as before
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in-view');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    els.forEach((el) => io.observe(el));

    const onResize = () => {
      ensureFilled();
      applyTransform();
      startAutoScroll();
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onVisibility = () => (document.hidden ? stopAutoScroll() : startAutoScroll());
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      stopAutoScroll();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (resizeObs) resizeObs.disconnect();
    };
  }, []);

  return (
    <section className="w-full bg-global-9">
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8">
        <div className="py-[57px] sm:py-[86px] md:py-[114px]">
          <div className="flex flex-col items-center gap-[22px] md:gap-[44px]">
            <div className="relative w-full max-w-[820px] text-center reveal">
              <h2 className="text-[30px] sm:text-[40px] md:text-[50px] font-anton leading-[45px] sm:leading-[50px] md:leading-[60px] text-center uppercase text-global-1 mb-2">
                <span className="text-[30px] sm:text-[40px] md:text-[40px]">
                  Trusted by Leading{' '}
                  <span className="relative inline-block align-baseline">
                    Companies
                    <img
                      src={`${import.meta.env.BASE_URL}images/img_vector_3.svg`}
                      alt=""
                      aria-hidden="true"
                      className="absolute left-0 -bottom-1 w-full h-auto pointer-events-none select-none block"
                    />
                  </span>
                </span>
              </h2>

              <p className="text-[24px] sm:text-[30px] md:text-[30px] font-dm-sans font-light italic leading-[28px] sm:leading-[35px] md:leading-[40px] text-center text-global-4">
                in Technology, Healthcare, Finance, and more...
              </p>
            </div>

            <div
              className="w-full pt-6 md:pt-8 relative"
              onMouseEnter={stopAutoScroll}
              onMouseLeave={startAutoScroll}
              onTouchStart={stopAutoScroll}
              onTouchEnd={startAutoScroll}
            >
              <button
                className={`marquee-btn marquee-btn-left ${bumpLeft ? 'bump' : ''}`}
                onClick={scrollLeft}
                aria-label="Scroll marquee left"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="marquee-btn-svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 0C15.1826 0 18.2348 1.26428 20.4853 3.51472C22.7357 5.76515 24 8.8174 24 12C24 15.1826 22.7357 18.2348 20.4853 20.4853C18.2348 22.7357 15.1826 24 12 24C8.8174 24 5.76516 22.7357 3.51472 20.4853C1.26428 18.2348 0 15.1826 0 12C0 8.8174 1.26428 5.76515 3.51472 3.51472C5.76516 1.26428 8.8174 0 12 0ZM12.96 7.68L8.64 11.9981L13.4342 16.8829C13.6199 17.0721 13.9236 17.0751 14.113 16.8897C14.3027 16.704 14.3058 16.3996 14.1198 16.2101L9.98592 11.9981L14.1283 7.78103C14.3101 7.59596 14.3072 7.29848 14.1218 7.11699C13.9307 6.92996 13.6223 6.94013 13.444 7.13932L12.96 7.68Z"
                    fill="#1D1D1D"
                  />
                </svg>
              </button>

              <button
                className={`marquee-btn marquee-btn-right ${bumpRight ? 'bump' : ''}`}
                onClick={scrollRight}
                aria-label="Scroll marquee right"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="marquee-btn-svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 0C8.8174 0 5.76516 1.26428 3.51472 3.51472C1.26428 5.76515 0 8.8174 0 12C0 15.1826 1.26428 18.2348 3.51472 20.4853C5.76516 22.7357 8.8174 24 12 24C15.1826 24 18.2348 22.7357 20.4853 20.4853C22.7357 18.2348 24 15.1826 24 12C24 8.8174 22.7357 5.76515 20.4853 3.51472C18.2348 1.26428 15.1826 0 12 0ZM11.04 7.68L15.36 11.9981L10.5658 16.8829C10.3801 17.0721 10.0764 17.0751 9.88704 16.8897C9.69734 16.704 9.69424 16.3996 9.88024 16.2101L14.0141 11.9981L9.87168 7.78103C9.68992 7.59596 9.6928 7.29848 9.87824 7.11699C10.0693 6.92996 10.3777 6.94013 10.556 7.13932L11.04 7.68Z"
                  />
                </svg>
              </button>

              <div 
                className="marquee-viewport relative mx-auto max-w-[820px] overflow-hidden"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
                onTouchCancel={onTouchCancel}
                onClick={(e) => e.stopPropagation()}  // prevent ghost clicks after drag
              >
                <div
                  className="marquee group"
                  ref={marqueeRef}
                  role="list"
                  style={{ transition: 'none', willChange: 'transform' }}
                >
                  {companies.map((label, i) => {
                    const { first, second } = splitTwo(label);
                    return (
                      <span
                        key={`${label}-${i}`}
                        role="listitem"
                        className="marquee-item text-[18px] md:text-[22px] font-francois-one uppercase text-global-6 cursor-pointer reveal company-chip"
                        style={{ transitionDelay: `${100 + i * 80}ms` }}
                      >
                        <span className="chip-anim transition-transform duration-200 ease-out">
                          <span className="chip-first">{first}</span>
                          {second && <span className="chip-second">&nbsp;{second}</span>}
                        </span>
                      </span>
                    );
                  })}
                </div>

                <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-global-9 to-transparent" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-global-9 to-transparent" />
              </div>
            </div>
          </div>
        </div>

        <style>{`
          /* Fade reveal */
          .reveal { opacity: 0; transform: translateY(12px); transition: opacity 600ms ease, transform 600ms ease; }
          .reveal.in-view { opacity: 1; transform: none; }

          /* Track */
          .marquee {
            display: inline-flex;
            align-items: center;
            gap: 100px;
            width: max-content;
          }
          
          /* Tighter gap on phones so more chips fit */
          @media (max-width: 640px) {
            .marquee { gap: 56px; } /* pick 40–64px as taste; 56px is a good default */
          }

          .marquee-item {
            display: inline-flex;
            align-items: center;
            height: 2.25em;
            line-height: 1;
            white-space: nowrap;
            transform: translateZ(0);
          }

          /* Two-tone hover */
          .company-chip .chip-first, .company-chip .chip-second { transition: color 180ms ease; }
          .company-chip { color: var(--color-global-6, #9aa29a); }
          .company-chip:hover .chip-first { color: var(--color-global-1, #121212); }
          .company-chip:hover .chip-second { color: #f0a259; }

          /* Marquee buttons */
          .marquee-btn {
            position: absolute; width: 48px; height: 48px; border: none;
            display: none; align-items: center; justify-content: center; cursor: pointer;
            z-index: 30; transition: all 0.2s ease; top: 50%; transform: translateY(-50%);
            pointer-events: auto; touch-action: manipulation;
          }
          .marquee-btn-left { left: -20px; top: 70%; }
          .marquee-btn-right { right: -20px; top: 70%; }
          .marquee-btn-right .marquee-btn-svg path { fill: #000; }

          /* Show buttons only on mobile */
          @media (max-width: 640px) {
            .marquee-btn { display: flex; }
            .marquee-viewport { --mvw: 240px; max-width: var(--mvw); ; margin: 0 auto; padding-left: 16px; touch-action: pan-y; }
          }
          @media (min-width: 641px) { .marquee-btn { display: none !important; } }

          .marquee-btn.bump { transform: translateY(-50%) scale(1.1); }

          @media (prefers-reduced-motion: reduce) {
            .marquee-btn { display: none !important; }
          }

          .chip-anim { display: inline-block; transition: transform 180ms ease; will-change: transform; }
          .company-chip:hover .chip-anim { transform: rotate(1.5deg) scale(1.05); }
        `}</style>
      </div>
    </section>
  );
};
