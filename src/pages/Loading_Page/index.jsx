import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoadingPage() {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const wordRef = useRef(null);
  const roRef = useRef(null); // ResizeObserver handle to disconnect on lock
  const scribbleSlotRef = useRef(null); // the between-lines slot we’ll measure for fixed positioning

  const FULL_1 = 'Eventually,';
  const FULL_2 = 'Everything connects!';

  const [typed1, setTyped1] = useState('');
  const [done1, setDone1] = useState(false);

  const [typed2, setTyped2] = useState('');
  const [done2, setDone2] = useState(false);

  // Intro phases: 'burst' -> 'ring' -> 'pulseIn' -> 'pulseOut' -> 'sequentialMerge' -> 'expand' -> 'done'
  const [introPhase, setIntroPhase] = useState('burst');
  const [mergedCount, setMergedCount] = useState(0); // 0..8

  // gates line 2 typing; we don't animate the wrapper
  const [vectorPhase, setVectorPhase] = useState('idle');

  // once the scribble appears, lock its width & absolute screen position
  const [lockedEvW, setLockedEvW] = useState(null); // px
  const [scribbleFixed, setScribbleFixed] = useState(false); // flip to fixed after we capture coords

  const SCRIBBLE_DRAW_MS = 900; // must match the @keyframes duration in scribble-black.svg

  /* =========================
     TIMING
     ========================= */
  const BURST_MS = 420;
  const RING_MS = 420;
  const PULSE_MS = 240;
  const STEP_MS = 180;
  const MERGE_ANIM_MS = 220;
  const FLOOD_MS = 700;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setIntroPhase('done');
      return;
    }

    const anchor = 60;

    const t1 = setTimeout(() => setIntroPhase('ring'), anchor + BURST_MS);
    const t2 = setTimeout(() => setIntroPhase('pulseIn'), anchor + BURST_MS + RING_MS);
    const t3 = setTimeout(() => setIntroPhase('pulseOut'), anchor + BURST_MS + RING_MS + PULSE_MS);

    const startMergesAt = anchor + BURST_MS + RING_MS + PULSE_MS + PULSE_MS;
    const t4 = setTimeout(() => setIntroPhase('sequentialMerge'), startMergesAt);

    const mergeTimers = Array.from({ length: 8 }).map((_, k) =>
      setTimeout(() => setMergedCount(k + 1), startMergesAt + (k + 1) * STEP_MS)
    );

    const tExpand = setTimeout(() => setIntroPhase('expand'), startMergesAt + 8 * STEP_MS);
    const tDone = setTimeout(() => setIntroPhase('done'), startMergesAt + 8 * STEP_MS + FLOOD_MS);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      mergeTimers.forEach(clearTimeout);
      clearTimeout(tExpand);
      clearTimeout(tDone);
    };
  }, []);

  /* Type line 1 only after intro finishes */
  useEffect(() => {
    if (introPhase !== 'done') return;
    let i = 0,
      id;
    const speed = 60;
    const step = () => {
      i += 1;
      if (i <= FULL_1.length) {
        setTyped1(FULL_1.slice(0, i));
        id = setTimeout(step, speed);
      } else {
        setDone1(true);
        setTimeout(() => setVectorPhase('revealing'), SCRIBBLE_DRAW_MS + 50); // small buffer
      }
    };
    id = setTimeout(step, 300);
    return () => clearTimeout(id);
  }, [introPhase]);

  /* After the scribble starts, type line 2 */
  useEffect(() => {
    if (vectorPhase !== 'revealing' || done2) return;
    let j = 0,
      id;
    const speed = 60;
    const step = () => {
      j += 1;
      if (j <= FULL_2.length) {
        setTyped2(FULL_2.slice(0, j));
        id = setTimeout(step, speed);
      } else {
        setDone2(true);
        setVectorPhase('done');
      }
    };
    id = setTimeout(step, 160);
    return () => clearTimeout(id);
  }, [vectorPhase, done2]);

  /* Live-measure "Eventually," width until we lock */
  const setWordWidth = useCallback(() => {
    if (lockedEvW != null) return;
    const root = rootRef.current;
    const word = wordRef.current;
    if (!root || !word) return;
    root.style.setProperty('--ev-w', `${Math.round(word.offsetWidth || 0)}px`);
  }, [lockedEvW]);

  useEffect(() => {
    if (introPhase !== 'done') return;
    setWordWidth();
    if (!wordRef.current) return;

    if (lockedEvW == null) {
      const ro = new ResizeObserver(() => setWordWidth());
      roRef.current = ro;
      ro.observe(wordRef.current);
      const onResize = () => setWordWidth();
      window.addEventListener('resize', onResize);
      return () => {
        window.removeEventListener('resize', onResize);
        try {
          ro.disconnect();
        } catch {}
      };
    }
  }, [setWordWidth, typed1, introPhase, lockedEvW]);

  // const navigate = useNavigate();
  useEffect(() => {
    if (introPhase !== 'done') return;
    const t = setTimeout(() => navigate('/home', { replace: true }), 3500);
    return () => clearTimeout(t);
  }, [navigate, introPhase]);

  // When line1 finishes (done1), lock width and capture fixed screen position for the scribble
  useEffect(() => {
    if (!done1) return;
    const root = rootRef.current;
    const word = wordRef.current;
    const slot = scribbleSlotRef.current;
    if (!root || !word || !slot) return;

    // lock width
    const w = Math.round(word.offsetWidth || 0);
    setLockedEvW(w);
    root.style.setProperty('--ev-w-locked', `${w}px`);

    // we need the position AFTER the scribble slot has rendered;
    // measure on next frame
    requestAnimationFrame(() => {
      const wordRect = word.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();

      // The scribble’s left should be 5% into the word’s width
      const leftFixed = Math.round(wordRect.left + w * 0.05);
      const topFixed = Math.round(slotRect.top); // the slot’s top is where the scribble sits

      root.style.setProperty('--ev-left-fixed', `${leftFixed}px`);
      root.style.setProperty('--ev-top-fixed', `${topFixed}px`);

      // stop observing further changes
      if (roRef.current) {
        try {
          roRef.current.disconnect();
        } catch {}
        roRef.current = null;
      }

      // flip to fixed-position rendering
      setScribbleFixed(true);
    });
  }, [done1]);

  // External SVG path (kept external)
  const baseVectorSrc = `${import.meta.env.BASE_URL}images/scribble-black.svg`;

  // reliably re-trigger external SVG’s internal animation
  const [scribbleUrl, setScribbleUrl] = useState('');
  const [scribbleKey, setScribbleKey] = useState(0);

  useEffect(() => {
    if (!done1) return;
    const t = Date.now();
    setScribbleUrl(`${baseVectorSrc}?v=${t}`);
    setScribbleKey((k) => k + 1);
  }, [done1, baseVectorSrc]);

  return (
    <section className="fixed inset-0 z-[1100] w-full min-h-[100svh] bg-[#A1F480] flex items-center justify-center overflow-hidden">
      {introPhase !== 'done' && (
        <IntroNineDots
          phase={introPhase}
          mergedCount={mergedCount}
          BURST_MS={BURST_MS}
          RING_MS={RING_MS}
          PULSE_MS={PULSE_MS}
          STEP_MS={STEP_MS}
          MERGE_ANIM_MS={MERGE_ANIM_MS}
          FLOOD_MS={FLOOD_MS}
        />
      )}

      {introPhase === 'done' && (
        <h1
          ref={rootRef}
          className="font-anton uppercase text-black text-center leading-[0.95] tracking-normal text-[36px] sm:text-[56px] md:text-[72px] lg:text-[96px]"
        >
          <span className="block w-fit mx-auto">
            {/* Line 1 */}
            <span ref={wordRef} className="block" aria-live="polite" aria-atomic="true">
              {typed1}
              {!done1 && (
                <span className="inline-block w-[1ch] align-baseline animate-caret">|</span>
              )}
            </span>

            {/* Scribble slot: we keep layout space in-flow, but draw the scribble fixed on screen after lock */}
            {done1 && (
              <span
                ref={scribbleSlotRef}
                className="relative block overflow-visible"
                style={{
                  // the slot reserves space with locked width; it won’t change while line 2 types
                  width: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * 0.9)',
                  // maintain the SVG aspect ratio (452x27) so vertical spacing remains exact
                  aspectRatio: '452 / 40',
                  lineHeight: 0,
                  // center the slot like before
                  marginLeft: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * 0.02)',
                }}
              >
                {/* The actual visible scribble */}
                <span
                  key={scribbleKey}
                  className="scribble-mask block pointer-events-none"
                  style={{
                    color: 'currentColor',
                    WebkitMaskImage: `url(${scribbleUrl})`,
                    WebkitMaskPosition: 'center',
                    WebkitMaskRepeat: 'no-repeat',
                    WebkitMaskSize: 'contain',
                    maskImage: `url(${scribbleUrl})`,
                    maskPosition: 'center',
                    maskRepeat: 'no-repeat',
                    maskSize: 'contain',
                    backgroundColor: 'currentColor',
                    // Before lock (very brief), place it normally inside the slot.
                    // After lock, draw it fixed to the measured screen coords so it
                    // won’t follow line-2 typing or re-centering.
                    position: scribbleFixed ? 'fixed' : 'absolute',
                    left: scribbleFixed ? 'var(--ev-left-fixed, 0px)' : 0,
                    top: scribbleFixed ? 'var(--ev-top-fixed, 0px)' : 0,
                    width: 'calc(var(--ev-w-locked, var(--ev-w, 0px)) * 0.95)',
                    aspectRatio: '452 / 27',
                  }}
                  aria-hidden="true"
                />
              </span>
            )}

            {/* Line 2 */}
            <span className="block" aria-live="polite" aria-atomic="true">
              <span className="relative inline-block align-baseline">
                {typed2}

                {/* Invisible spacer: reserves 1ch so the caret's container has width from the start */}
                <span className="inline-block invisible w-[1ch]">|</span>

                {/* Visible caret: only after the vector is formed */}
                {vectorPhase === 'revealing' && !done2 && (
                  <span
                    className="absolute top-0 left-[calc(100%-1.2ch)] inline-block w-[1.2ch] animate-caret"
                    style={{ marginLeft: '0.1ch' }}
                  >
                    |
                  </span>
                )}
              </span>
            </span>
          </span>
        </h1>
      )}

      <style>{`
        @keyframes caretBlink { 0%,49% {opacity: 1} 50%,100% {opacity: 0} }
        .animate-caret { animation: caretBlink 1s steps(1,end) infinite; }
      `}</style>
    </section>
  );
}

/* =========================
   INTRO 9-DOT OVERLAY (curved one-by-one merges, no ring reform)
   ========================= */
function IntroNineDots({
  phase,
  mergedCount,
  BURST_MS,
  RING_MS,
  PULSE_MS,
  STEP_MS,
  MERGE_ANIM_MS,
  FLOOD_MS,
}) {
  const GREEN = '#A1F480';

  const OUTER_SIZE = 20;
  const CENTER_BASE = 26;
  const CENTER_GROW_PER = 3;

  const [radius, setRadius] = React.useState(120);

  React.useEffect(() => {
    const recalc = () => {
      const vmin = Math.min(window.innerWidth, window.innerHeight);
      setRadius(Math.round(Math.max(80, Math.min(220, vmin * 0.18))));
    };
    recalc();
    window.addEventListener('resize', recalc);
    return () => window.removeEventListener('resize', recalc);
  }, []);

  const ring = React.useMemo(() => {
    const pts = [[0, 0]];
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * 2 * Math.PI;
      pts.push([Math.cos(t) * radius, Math.sin(t) * radius]);
    }
    return pts;
  }, [radius]);

  const BURST_FACTOR = 2.4;
  const burst = React.useMemo(() => {
    const pts = [[0, 0]];
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * 2 * Math.PI;
      pts.push([Math.cos(t) * radius * BURST_FACTOR, Math.sin(t) * radius * BURST_FACTOR]);
    }
    return pts;
  }, [radius]);

  const order = React.useMemo(() => [1, 2, 3, 4, 5, 6, 7, 8], []);
  const indexOf = React.useCallback((i) => (i === 0 ? -1 : order.indexOf(i) + 1), [order]);
  const activeTurn = phase === 'sequentialMerge' ? mergedCount + 1 : -1;

  const centerSize = CENTER_BASE + mergedCount * CENTER_GROW_PER;
  const radialScale = (phaseName) =>
    phaseName === 'pulseIn' ? 0.9 : phaseName === 'pulseOut' ? 1.08 : 1.0;

  const sizeFor = (i) => (i === 0 ? centerSize : OUTER_SIZE);

  const OUTWARD_EXPAND = 1.18;
  const SIDE_BEND = 0.55;
  const DEPTH = 0.55;

  const transformFor = (i) => {
    if (i === 0) return 'translate(0px, 0px) scale(1)';

    const [rx, ry] = ring[i];
    const [bx, by] = burst[i];

    if (phase === 'burst') return `translate(${bx}px, ${by}px) scale(1)`;

    if (phase === 'ring' || phase === 'pulseIn' || phase === 'pulseOut') {
      const s = radialScale(phase);
      return `translate(${rx * s}px, ${ry * s}px) scale(1)`;
    }

    if (phase === 'sequentialMerge') {
      const myTurn = indexOf(i);
      if (mergedCount >= myTurn) return `translate(0px, 0px) scale(0)`;
      if (activeTurn === myTurn) return `translate(0px, 0px) scale(1)`;
      return `translate(${rx}px, ${ry}px) scale(1)`;
    }

    if (phase === 'expand') {
      return `translate(${rx * OUTWARD_EXPAND}px, ${ry * OUTWARD_EXPAND}px) scale(1)`;
    }

    return 'translate(0px, 0px) scale(1)';
  };

  const opacityFor = (i) => {
    if (phase === 'sequentialMerge' && mergedCount >= indexOf(i)) return 0;
    if (phase === 'expand' && i !== 0) return 0;
    return 1;
  };

  const transitionFor = () => {
    const dur =
      phase === 'burst'
        ? BURST_MS
        : phase === 'ring'
          ? RING_MS
          : phase === 'pulseIn'
            ? PULSE_MS
            : phase === 'pulseOut'
              ? PULSE_MS
              : phase === 'sequentialMerge'
                ? 0
                : 320;
    const ease =
      phase === 'pulseIn' || phase === 'pulseOut'
        ? 'cubic-bezier(0.25, 0.85, 0.25, 1)'
        : 'cubic-bezier(0.15, 0.9, 0.25, 1)';
    return `${dur}ms ${ease}`;
  };

  const ringWrapperClass =
    phase === 'pulseIn' || phase === 'pulseOut' || phase === 'sequentialMerge'
      ? 'ring-rotating-slow'
      : '';

  const centerPulseKey = `center-pulse-${mergedCount}`;
  const centerExpandClass = phase === 'expand' ? 'center-expand' : '';

  const curvePath = (rx, ry) => {
    const qx = rx * DEPTH - ry * SIDE_BEND;
    const qy = ry * DEPTH + rx * SIDE_BEND;
    return `path("M ${rx} ${ry} Q ${Math.round(qx)} ${Math.round(qy)} 0 0")`;
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black"
      aria-hidden="true"
    >
      {/* Flood from center */}
      <div
        className="absolute inset-0"
        style={{
          background: GREEN,
          clipPath: phase === 'expand' ? undefined : 'circle(0% at 50% 50%)',
          animation: phase === 'expand' ? `introReveal ${FLOOD_MS}ms ease-in-out forwards` : 'none',
        }}
      />

      <div className={`relative w-[1px] h-[1px] ${ringWrapperClass}`}>
        {/* center dot (pulses on each merge) */}
        <span
          key={centerPulseKey}
          className={`absolute left-1/2 top-1/2 block rounded-full center-core ${centerExpandClass}`}
          style={{
            background: GREEN,
            width: centerSize,
            height: centerSize,
            marginLeft: -(centerSize / 2),
            marginTop: -(centerSize / 2),
            transform: 'translate(0px, 0px)',
            transition: `${MERGE_ANIM_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`,
            willChange: 'transform, width, height, box-shadow',
          }}
        />

        {/* outer 8 — do NOT render dots that already merged */}
        {Array.from({ length: 8 }).map((_, k) => {
          const i = k + 1;
          const myTurn = indexOf(i);
          if (phase === 'sequentialMerge' && mergedCount >= myTurn) return null;

          const sz = 20;
          const [rx, ry] = ring[i];
          const isActive = phase === 'sequentialMerge' && mergedCount + 1 === myTurn;

          const activeMotionStyles = isActive
            ? {
                offsetPath: curvePath(rx, ry),
                offsetRotate: '0deg',
                animation: `curveMerge ${MERGE_ANIM_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards`,
              }
            : {};

          return (
            <span
              key={i}
              className={`absolute left-1/2 top-1/2 block rounded-full ${isActive ? 'dot-mergeFX' : 'dot-idle'}`}
              style={{
                background: GREEN,
                width: sz,
                height: sz,
                marginLeft: -(sz / 2),
                marginTop: -(sz / 2),
                transform: transformFor(i),
                opacity: opacityFor(i),
                transition: transitionFor(),
                willChange: 'transform, opacity, filter, box-shadow, offset-distance',
                ...activeMotionStyles,
              }}
            />
          );
        })}
      </div>

      <style>{`
        @keyframes introReveal {
          0%   { clip-path: circle(0% at 50% 50%); }
          100% { clip-path: circle(150vmax at 50% 50%); }
        }

        .ring-rotating-slow { animation: ringSpin 2600ms linear infinite; }
        @keyframes ringSpin {
          0%   { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .center-core { box-shadow: none; animation: none; }
        .center-core:not(.center-expand) { animation: centerThump 240ms ease-out; }
        @keyframes centerThump {
          0%   { transform: translate(0,0) scale(0.96); box-shadow: 0 0 0 rgba(161,244,128,0); }
          60%  { transform: translate(0,0) scale(1.06); box-shadow: 0 0 20px rgba(161,244,128,0.28); }
          100% { transform: translate(0,0) scale(1.00); box-shadow: 0 0 10px rgba(161,244,128,0.14); }
        }

        .center-expand { animation: centerToFull ${FLOOD_MS}ms ease-in-out forwards; }
        @keyframes centerToFull {
          0%   { transform: translate(0,0) scale(1); }
          100% { transform: translate(0,0) scale(80); }
        }

        @keyframes curveMerge {
          0%   { offset-distance: 0%;   filter: blur(0px);   box-shadow: 0 0 0 rgba(161,244,128,0); }
          45%  { offset-distance: 55%;  filter: blur(1.2px); box-shadow: 0 0 14px rgba(161,244,128,0.28); }
          75%  { offset-distance: 85%;  filter: blur(1.4px); box-shadow: 0 0 18px rgba(161,244,128,0.35); }
          100% { offset-distance: 100%; filter: blur(0.6px); box-shadow: 0 0 10px rgba(161,244,128,0.2); }
        }

        .dot-idle { filter: none; box-shadow: none; }
        .dot-mergeFX { will-change: filter, box-shadow, offset-distance; }

        @media (prefers-reduced-motion: reduce) {
          .ring-rotating-slow { animation: none !important; }
          .center-core { animation: none !important; box-shadow: none !important; }
          .center-expand { animation: none !important; }
          .dot-mergeFX { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
