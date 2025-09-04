import { useEffect, useRef } from 'react';

/**
 * Absolute, full-bleed interactive grid background.
 * Reads CSS vars from the element referenced by `attachRef`
 * (your Hero root) so every pixel matches the original.
 */
export default function HeroGridCanvas({ attachRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = attachRef?.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const TUNE = {
      RADIUS_PX: 140,
      DESKTOP_K_RANGE: [1, 3],
      SMALL_K_RANGE: [1, 2],
      BOOST: 0.5,
      DECAY: 0.05,
      EDGE_ALPHA_CAP: 0.8,
      HOLD_MS: 80,
      BIAS: 1.25,
      PULSE_FRAMES: 1,
      SKIP_CENTER_PROB_DESKTOP: 0.7,
      SKIP_CENTER_PROB_SMALL: 0.4,
      SKIP_NEIGHBOR_PROB_DESKTOP: 0.55,
      SKIP_NEIGHBOR_PROB_SMALL: 0.35,
      ADJ_PAD: 1,
      ADJ_BLOCK_CHANCE: 0.85,
      TOUCH_PIN_EVERY: 3,
      TOUCH_PIN_CHANCE: 0.6,
      MIN_MOVE_DIST_DESKTOP: 6,
      MIN_MOVE_DIST_SMALL: 3,
      MIN_PULSE_INTERVAL_DESKTOP: 70,
      MIN_PULSE_INTERVAL_SMALL: 55,
    };

    const ctx = canvas.getContext('2d', { alpha: true });

    const readVars = () => {
      const cs = getComputedStyle(root);
      return {
        gap: Math.max(26, parseFloat(cs.getPropertyValue('--grid-gap')) || 56),
        lineW: Math.max(0.8, parseFloat(cs.getPropertyValue('--line-w')) || 1),
        base: cs.getPropertyValue('--grid-line').trim() || 'rgba(255,255,255,0.03)',
        accent: cs.getPropertyValue('--grid-accent').trim() || '#a1f480',
      };
    };

    let width = 0,
      height = 0,
      dpr = 1;
    let gap = 56,
      lineW = 1,
      base = '#fff',
      accent = '#a1f480';
    let cols = 0,
      rows = 0;

    let vEdges = new Float32Array(0);
    let hEdges = new Float32Array(0);

    let px = -1,
      py = -1;
    let lastPX = -1,
      lastPY = -1;
    let lastPulseAt = 0;
    let pulseFramesLeft = 0;

    let isSmallScreen = false;
    let lastInputWasTouch = false;
    let touchPulseCounter = 0;

    let heldCells = null;
    let lastSelectAt = 0;

    const now = () => performance.now();

    const mulberry32 = (seed) => () => {
      let t = (seed += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const crisp = (lw) => (Math.round((lw || 1) * dpr) % 2 ? 0.5 : 0);

    let MIN_MOVE_DIST = TUNE.MIN_MOVE_DIST_DESKTOP;
    let MIN_PULSE_INTERVAL = TUNE.MIN_PULSE_INTERVAL_DESKTOP;
    let K_MIN = TUNE.DESKTOP_K_RANGE[0],
      K_MAX = TUNE.DESKTOP_K_RANGE[1];

    const retune = () => {
      const shortSide = Math.min(width, height);
      isSmallScreen = width <= 640 || shortSide <= 700;
      MIN_MOVE_DIST = isSmallScreen ? TUNE.MIN_MOVE_DIST_SMALL : TUNE.MIN_MOVE_DIST_DESKTOP;
      MIN_PULSE_INTERVAL = isSmallScreen
        ? TUNE.MIN_PULSE_INTERVAL_SMALL
        : TUNE.MIN_PULSE_INTERVAL_DESKTOP;
    };

    const resize = () => {
      const v = readVars();
      gap = v.gap;
      lineW = v.lineW;
      base = v.base;
      accent = v.accent;

      const rect = root.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(1, Math.ceil(width / gap));
      rows = Math.max(1, Math.ceil(height / gap));

      vEdges = new Float32Array((cols + 1) * rows);
      hEdges = new Float32Array(cols * (rows + 1));
      heldCells = null;

      retune();
    };

    const decay = () => {
      for (let i = 0; i < vEdges.length; i++) {
        const v = vEdges[i];
        if (v > 0) vEdges[i] = Math.max(0, v - (v * TUNE.DECAY + 0.012));
      }
      for (let i = 0; i < hEdges.length; i++) {
        const v = hEdges[i];
        if (v > 0) hEdges[i] = Math.max(0, v - (v * TUNE.DECAY + 0.012));
      }
    };

    const sampleCellsAdj = (cands, k, rng) => {
      const out = [];
      let pool = cands.slice();
      k = Math.min(k, pool.length);
      for (let n = 0; n < k && pool.length; n++) {
        let total = 0;
        for (let i = 0; i < pool.length; i++) total += pool[i].w;
        if (total <= 0) break;

        let r = rng() * total;
        let idx = 0;
        while (idx < pool.length - 1 && r > pool[idx].w) {
          r -= pool[idx].w;
          idx++;
        }
        const picked = pool[idx];
        out.push(picked);
        pool.splice(idx, 1);

        pool = pool.filter((p) => {
          const isNeighbor =
            Math.abs(p.i - picked.i) <= TUNE.ADJ_PAD && Math.abs(p.j - picked.j) <= TUNE.ADJ_PAD;
          return !isNeighbor || rng() > TUNE.ADJ_BLOCK_CHANCE;
        });
      }
      return out;
    };

    const selectCells = () => {
      const t = now();
      if (t - lastSelectAt < TUNE.HOLD_MS && heldCells) return heldCells;

      const seed =
        (Math.floor(px / (gap || 1)) * 73856093) ^
        (Math.floor(py / (gap || 1)) * 19349663) ^
        Math.floor(t / TUNE.HOLD_MS);
      const rng = mulberry32(seed >>> 0);

      const rCell = Math.max(1, TUNE.RADIUS_PX / gap);
      const r2 = rCell * rCell;
      const cx = px / gap;
      const cy = py / gap;

      const nearI = Math.round(cx);
      const nearJ = Math.round(cy);

      let cands = [];
      for (
        let j = Math.max(0, Math.floor(cy - rCell) - 1);
        j <= Math.min(rows - 1, Math.ceil(cy + rCell) + 1);
        j++
      ) {
        for (
          let i = Math.max(0, Math.floor(cx - rCell) - 1);
          i <= Math.min(cols - 1, Math.ceil(cx + rCell) + 1);
          i++
        ) {
          const dx = i + 0.5 - cx;
          const dy = j + 0.5 - cy;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;

          const isCenter = i === nearI && j === nearJ;
          const isImmediateNeighbor = Math.abs(i - nearI) + Math.abs(j - nearJ) === 1;

          if (!lastInputWasTouch && !isSmallScreen) {
            if (isCenter && rng() < TUNE.SKIP_CENTER_PROB_DESKTOP) continue;
            if (isImmediateNeighbor && rng() < TUNE.SKIP_NEIGHBOR_PROB_DESKTOP) continue;
          } else {
            if (isCenter && rng() < TUNE.SKIP_CENTER_PROB_SMALL) continue;
            if (isImmediateNeighbor && rng() < TUNE.SKIP_NEIGHBOR_PROB_SMALL) continue;
          }

          const fall = 1 - d2 / r2;
          if (fall <= 0) continue;
          const jitter = 0.85 + rng() * 0.3;
          const w = Math.max(0.0001, Math.pow(fall, TUNE.BIAS) * jitter);
          cands.push({ i, j, w });
        }
      }

      const [kLo, kHi] = isSmallScreen ? TUNE.SMALL_K_RANGE : TUNE.DESKTOP_K_RANGE;
      let kEff = kLo + Math.floor(rng() * (kHi - kLo + 1));

      const chosen = [];
      if (lastInputWasTouch && isSmallScreen) {
        const mustPin = touchPulseCounter % TUNE.TOUCH_PIN_EVERY === 0;
        if (mustPin || rng() < TUNE.TOUCH_PIN_CHANCE) {
          const iNear = Math.max(0, Math.min(cols - 1, Math.floor(cx)));
          const jNear = Math.max(0, Math.min(rows - 1, Math.floor(cy)));
          chosen.push({ i: iNear, j: jNear, w: 1 });
          cands = cands.filter(
            (p) => !(Math.abs(p.i - iNear) <= TUNE.ADJ_PAD && Math.abs(p.j - jNear) <= TUNE.ADJ_PAD)
          );
          kEff = Math.max(0, kEff - 1);
        }
      }

      const sampled = sampleCellsAdj(cands, kEff, rng);
      const finalPick = chosen.concat(sampled);
      heldCells = finalPick;
      lastSelectAt = t;
      return finalPick;
    };

    const boostCellEdges = (i, j, amt) => {
      const vLeft = j * (cols + 1) + i;
      const vRight = j * (cols + 1) + (i + 1);
      if (vLeft >= 0 && vLeft < vEdges.length) vEdges[vLeft] = Math.min(1, vEdges[vLeft] + amt);
      if (vRight >= 0 && vRight < vEdges.length) vEdges[vRight] = Math.min(1, vEdges[vRight] + amt);

      const hTop = j * cols + i;
      const hBot = (j + 1) * cols + i;
      if (hTop >= 0 && hTop < hEdges.length) hEdges[hTop] = Math.min(1, hEdges[hTop] + amt);
      if (hBot >= 0 && hBot < hEdges.length) hEdges[hBot] = Math.min(1, hEdges[hBot] + amt);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const off = crisp(lineW);
      ctx.save();
      ctx.strokeStyle = base;
      ctx.globalAlpha = 1;
      ctx.lineWidth = lineW;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = Math.round(c * gap) + off;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, rows * gap);
      }
      for (let r = 0; r <= rows; r++) {
        const y = Math.round(r * gap) + off;
        ctx.moveTo(0, y);
        ctx.lineTo(cols * gap, y);
      }
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(lineW, 1.2);

      for (let j = 0; j < rows; j++) {
        for (let i = 0; i <= cols; i++) {
          const a = vEdges[j * (cols + 1) + i];
          if (a <= 0.02) continue;
          ctx.globalAlpha = Math.min(TUNE.EDGE_ALPHA_CAP, a);
          const x = Math.round(i * gap) + off;
          const y1 = j * gap;
          const y2 = (j + 1) * gap;
          ctx.beginPath();
          ctx.moveTo(x, y1);
          ctx.lineTo(x, y2);
          ctx.stroke();
        }
      }
      for (let j = 0; j <= rows; j++) {
        for (let i = 0; i < cols; i++) {
          const a = hEdges[j * cols + i];
          if (a <= 0.02) continue;
          ctx.globalAlpha = Math.min(TUNE.EDGE_ALPHA_CAP, a);
          const y = Math.round(j * gap) + off;
          const x1 = i * gap;
          const x2 = (i + 1) * gap;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.stroke();
        }
      }
      ctx.restore();
    };

    let lastT = now();
    let raf = 0;
    const step = (t) => {
      const dt = Math.min(48, t - lastT);
      lastT = t;

      if (pulseFramesLeft > 0 && px >= 0 && py >= 0) {
        const chosen = selectCells();
        const amt = TUNE.BOOST * (dt / 16.7);
        for (let k = 0; k < chosen.length; k++) {
          const { i, j, w } = chosen[k];
          boostCellEdges(i, j, amt * w);
        }
        pulseFramesLeft -= 1;
      }

      decay();
      draw();

      raf = requestAnimationFrame(step);
    };

    const schedulePulse = (clientX, clientY) => {
      const rect = root.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;
      const t = now();

      const dx = nx - lastPX;
      const dy = ny - lastPY;
      const dist = Math.hypot(dx, dy);

      const MIN_PULSE_INTERVAL =
        width <= 640 || Math.min(width, height) <= 700
          ? TUNE.MIN_PULSE_INTERVAL_SMALL
          : TUNE.MIN_PULSE_INTERVAL_DESKTOP;
      const MIN_MOVE_DIST =
        width <= 640 || Math.min(width, height) <= 700
          ? TUNE.MIN_MOVE_DIST_SMALL
          : TUNE.MIN_MOVE_DIST_DESKTOP;

      if (dist < MIN_MOVE_DIST && t - lastPulseAt < MIN_PULSE_INTERVAL) return;

      px = nx;
      py = ny;
      lastPX = nx;
      lastPY = ny;
      lastPulseAt = t;
      heldCells = null;
      pulseFramesLeft = TUNE.PULSE_FRAMES;
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      lastInputWasTouch = false;
      schedulePulse(e.clientX, e.clientY);
    };
    const onPointerDown = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      lastInputWasTouch = false;
      schedulePulse(e.clientX, e.clientY);
    };

    const onTouchStart = (e) => {
      if (!e.touches?.length) return;
      lastInputWasTouch = true;
      touchPulseCounter++;
      const t0 = e.touches[0];
      schedulePulse(t0.clientX, t0.clientY);
    };
    const onTouchMove = (e) => {
      if (!e.touches?.length) return;
      lastInputWasTouch = true;
      const t0 = e.touches[0];
      schedulePulse(t0.clientX, t0.clientY);
    };

    const onTouchEnd = () => {};
    const onPointerLeave = () => {};

    const ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resize();
    ro ? ro.observe(root) : window.addEventListener('resize', resize);

    // Attach listeners on the REAL root (not the canvas wrapper)
    root.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerdown', onPointerDown, { passive: true });
    root.addEventListener('pointerleave', onPointerLeave, { passive: true });
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchmove', onTouchMove, { passive: true });
    root.addEventListener('touchend', onTouchEnd, { passive: true });
    root.addEventListener('touchcancel', onTouchEnd, { passive: true });

    raf = requestAnimationFrame((t) => {
      lastT = t;
      step(t);
    });

    return () => {
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerdown', onPointerDown);
      root.removeEventListener('pointerleave', onPointerLeave);
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchmove', onTouchMove);
      root.removeEventListener('touchend', onTouchEnd);
      root.removeEventListener('touchcancel', onTouchEnd);
      ro ? ro.disconnect() : window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [attachRef]);

  return (
    <div className="absolute inset-0 pointer-events-none select-none -z-0" aria-hidden="true">
      <canvas ref={canvasRef} className="grid-canvas" />
      <style>{`
        .grid-canvas {
          position: absolute; inset: 0; width: 100%; height: 100%;
          pointer-events: none; z-index: 0;
        }
      `}</style>
    </div>
  );
}
