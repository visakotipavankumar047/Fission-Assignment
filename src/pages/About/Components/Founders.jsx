import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import HeroSection from '@/components/common/HeroSection';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

/** Utility: prefers-reduced-motion */
const usePRM = () => {
  const [prm, set] = useState(false);
  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onChange = () => set(!!mq.matches);
      onChange();
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    } catch {}
  }, []);
  return prm;
};

/** Utility: media query match (for gating animation to laptop/desktop only) */
const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    setMatches(mql.matches);
    mql.addEventListener ? mql.addEventListener('change', onChange) : mql.addListener(onChange);
    return () => {
      mql.removeEventListener
        ? mql.removeEventListener('change', onChange)
        : mql.removeListener(onChange);
    };
  }, [query]);
  return matches;
};

/** Wait for fonts and specific images to be ready before measuring */
const useLayoutReady = (imgRefs = []) => {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    let cancelled = false;

    const wait = async () => {
      try {
        if (document?.fonts?.ready) {
          await document.fonts.ready;
        }
        const decodes = imgRefs
          .map((r) => r?.current)
          .filter(Boolean)
          .map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
        await Promise.all(decodes);
      } catch {}
      if (!cancelled) setReady(true);
    };

    wait();
    return () => {
      cancelled = true;
    };
  }, [imgRefs]);

  return ready;
};

/** Overlay that draws the dot/box/arrow animations across the two founder blocks */
function FounderPathOverlay({ containerRef, heroRef, anchors }) {
  const svgRef = useRef(null);
  const overlayRef = useRef(null);

  // Primitives
  const dotRef = useRef(null);
  const underlineARef = useRef(null);
  const boxAPathRef = useRef(null);
  const arrowAPathRef = useRef(null);
  const arrowAMaskRef = useRef(null);

  const underlineBRef = useRef(null);
  const boxBPathRef = useRef(null);
  const arrowBPathRef = useRef(null);
  const arrowBMaskRef = useRef(null);

  const tlRef = useRef(null);
  const enabledRef = useRef(false);

  const prm = usePRM();

  // Measure geometry based on live layout
  const measure = () => {
    const wrap = containerRef.current;
    const svg = svgRef.current;
    if (!wrap || !svg) return null;

    const wrapRect = wrap.getBoundingClientRect();
    const getRect = (el) =>
      el?.getBoundingClientRect?.() || { left: 0, top: 0, width: 0, height: 0 };

    const aTitle = getRect(anchors.a.titleRef.current);
    const aImg = getRect(anchors.a.imgRef.current);
    const bTitle = getRect(anchors.b.titleRef.current);
    const bImg = getRect(anchors.b.imgRef.current);

    // Convert viewport to local container coords
    const toLocal = (r) => ({
      x: r.left - wrapRect.left,
      y: r.top - wrapRect.top,
      w: r.width,
      h: r.height,
      cx: r.left - wrapRect.left + r.width / 2,
      cy: r.top - wrapRect.top + r.height / 2,
    });

    const A = toLocal(aTitle);
    const Aimg = toLocal(aImg);
    const B = toLocal(bTitle);
    const Bimg = toLocal(bImg);

    // Underlines
    const padX = 6;
    const uA = { x: A.x - padX, y: A.y + A.h + 6, w: A.w + padX * 2, h: 2 };
    const uB = { x: B.x - padX, y: B.y + B.h + 6, w: B.w + padX * 2, h: 2 };

    // Boxes (8px padding)
    const p = 8;
    const bA = { x: A.x - p, y: A.y - p, w: A.w + p * 2, h: A.h + p * 2 };
    const bB = { x: B.x - p, y: B.y - p, w: B.w + p * 2, h: B.h + p * 2 };

    // Dotted-line tuning
    const ARROW_RATIO_A = 0.36; // first (CEO) arrow length
    const ARROW_RATIO_B = 0.4; // second (CTO) arrow length — a bit longer
    const ARC_LIFT = 40; // how high to lift above the lower of start/end
    const ARC_EXTRA = 24; // extra bump to make the rise look like an arc

    const arrowFor = (box, img, side = 'right') => {
      const start = {
        x: side === 'left' ? box.x : box.x + box.w,
        y: box.y + box.h * 0.5,
      };

      // edge of the target image
      const targetX = side === 'left' ? img.x + img.w : img.x;
      const targetY = img.cy;

      // different horizontal run per arrow (second/left is longer)
      const ratio = side === 'left' ? ARROW_RATIO_B : ARROW_RATIO_A;
      const endX = start.x + (targetX - start.x) * ratio;

      // rise to a peak, then stay flat (no downward dip)
      const peakY = Math.min(start.y, targetY) - ARC_LIFT;
      const peakX = start.x + (endX - start.x) * 0.5;

      // control point to shape the rise
      const cp = {
        x: (start.x + peakX) * 0.5,
        y: peakY - ARC_EXTRA,
      };

      // path: start → smooth rise to peak → flat run to endX at same altitude
      return `M ${start.x} ${start.y} Q ${cp.x} ${cp.y} ${peakX} ${peakY} L ${endX} ${peakY}`;
    };

    const aArrowD = arrowFor(bA, Aimg, 'right'); // A goes right
    const bArrowD = arrowFor(bB, Bimg, 'left'); // B goes left

    const size = { w: wrapRect.width, h: wrapRect.height };
    return { A, Aimg, B, Bimg, uA, uB, bA, bB, aArrowD, bArrowD, size };
  };

  // Apply positions to SVG elements
  const applyGeometry = (g) => {
    if (!g) return;
    const svg = svgRef.current;
    if (!svg) return;

    svg.setAttribute('width', `${g.size.w}`);
    svg.setAttribute('height', `${g.size.h}`);
    svg.setAttribute('viewBox', `0 0 ${g.size.w} ${g.size.h}`);

    if (underlineARef.current) {
      underlineARef.current.setAttribute('x', g.uA.x);
      underlineARef.current.setAttribute('y', g.uA.y);
      underlineARef.current.setAttribute('width', g.uA.w);
      underlineARef.current.setAttribute('height', g.uA.h);
    }
    if (underlineBRef.current) {
      underlineBRef.current.setAttribute('x', g.uB.x);
      underlineBRef.current.setAttribute('y', g.uB.y);
      underlineBRef.current.setAttribute('width', g.uB.w);
      underlineBRef.current.setAttribute('height', g.uB.h);
    }

    const setBoxPath = (ref, b) => {
      if (!ref.current) return;
      const d = `M ${b.x} ${b.y} h ${b.w} v ${b.h} h ${-b.w} Z`;
      ref.current.setAttribute('d', d);
    };
    setBoxPath(boxAPathRef, g.bA);
    setBoxPath(boxBPathRef, g.bB);

    if (arrowAPathRef.current) arrowAPathRef.current.setAttribute('d', g.aArrowD);
    if (arrowBPathRef.current) arrowBPathRef.current.setAttribute('d', g.bArrowD);
    if (arrowAMaskRef.current) arrowAMaskRef.current.setAttribute('d', g.aArrowD);
    if (arrowBMaskRef.current) arrowBMaskRef.current.setAttribute('d', g.bArrowD);
  };

  useLayoutEffect(() => {
    if (
      prm ||
      !containerRef.current ||
      !heroRef.current ||
      !anchors?.a?.titleRef?.current ||
      !anchors?.a?.imgRef?.current ||
      !anchors?.b?.titleRef?.current ||
      !anchors?.b?.imgRef?.current
    )
      return;

    const scopeEl = containerRef.current;
    let ro; // ResizeObserver
    let heroGate; // ScrollTrigger instance

    const ctx = gsap.context(() => {
      const dot = dotRef.current;
      const boxA = boxAPathRef.current;
      const boxB = boxBPathRef.current;
      const arrAMask = arrowAMaskRef.current;
      const arrBMask = arrowBMaskRef.current;

      let g = measure();
      applyGeometry(g);

      // stroke-draw prep
      const prepStroke = (el) => {
        if (!el) return 0;
        const len = el.getTotalLength?.() || 0;
        el.style.strokeDasharray = `${len}`;
        el.style.strokeDashoffset = `${len}`;
        return len;
      };

      const lenBoxA = prepStroke(boxA);
      const lenBoxB = prepStroke(boxB);
      const lenArrA = prepStroke(arrAMask);
      const lenArrB = prepStroke(arrBMask);

      // initial states
      gsap.set(dot, { attr: { cx: g?.size?.w ? g.size.w * 0.5 : 0, cy: -60, r: 6 }, opacity: 0 });
      gsap.set([underlineARef.current, underlineBRef.current], {
        scaleX: 0,
        transformOrigin: 'left center',
      });

      // Recalc just before ScrollTrigger computes positions
      const refreshInit = () => {
        const ng = measure();
        applyGeometry(ng);
        g = ng || g;
      };
      ScrollTrigger.addEventListener('refreshInit', refreshInit);

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scopeEl,
          start: 'top 75%',
          end: 'bottom 25%',
          scrub: 0.8,
          onRefresh: () => {
            const ng = measure();
            applyGeometry(ng);
            g = ng || g;
          },
        },
      });

      const seg = {
        appear: 0.06,
        moveToA: 0.1,
        underlineA: 0.06,
        boxA: 0.16,
        arrowA: 0.12,
        travelAB: 0.1,
        underlineB: 0.06,
        boxB: 0.16,
        arrowB: 0.12,
        fadeOut: 0.06,
      };
      const total = Object.values(seg).reduce((a, b) => a + b, 0);
      const unit = 1 / total;
      const dur = (k) => seg[k] * unit;

      tl.to(dot, { opacity: 1, duration: dur('appear') });
      tl.to(dot, { attr: { cx: g.uA.x + g.uA.w * 0.5, cy: g.uA.y + 1 }, duration: dur('moveToA') });
      tl.to(underlineARef.current, { scaleX: 1, duration: dur('underlineA') });
      tl.to(boxA, { strokeDashoffset: 0, duration: dur('boxA') });
      tl.to(arrAMask, { strokeDashoffset: 0, duration: dur('arrowA') }, '>-0.02');

      tl.to(underlineARef.current, { scaleX: 0, duration: dur('travelAB') * 0.35 });
      tl.to(boxA, { strokeDashoffset: lenBoxA, duration: dur('travelAB') * 0.35 }, '<');
      tl.to(arrAMask, { strokeDashoffset: lenArrA, duration: dur('travelAB') * 0.3 }, '<');
      tl.to(dot, {
        attr: { cx: g.uB.x + g.uB.w * 0.5, cy: g.uB.y + 1 },
        duration: dur('travelAB') * 0.7,
      });

      tl.to(underlineBRef.current, { scaleX: 1, duration: dur('underlineB') });
      tl.to(boxB, { strokeDashoffset: 0, duration: dur('boxB') });
      tl.to(arrowBMaskRef.current, { strokeDashoffset: 0, duration: dur('arrowB') }, '>-0.02');

      tl.to(underlineBRef.current, { scaleX: 0, duration: dur('fadeOut') * 0.34 });
      tl.to(boxB, { strokeDashoffset: lenBoxB, duration: dur('fadeOut') * 0.33 }, '<');
      tl.to(
        arrowBMaskRef.current,
        { strokeDashoffset: lenArrB, duration: dur('fadeOut') * 0.33 },
        '<'
      );
      tl.to(dot, { opacity: 0, duration: dur('fadeOut') * 0.5 }, '<');

      tlRef.current = tl;

      heroGate = ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom top',
        onUpdate: (self) => {
          if (!enabledRef.current && self.progress >= 0.95) {
            enabledRef.current = true;
            gsap.to(overlayRef.current, { autoAlpha: 1, duration: 0.25 });
            tl.progress(0).play(0);
          }
        },
      });

      const onResize = () => {
        const ng = measure();
        applyGeometry(ng);
        if (tl && enabledRef.current) tl.progress(tl.progress());
        ScrollTrigger.refresh();
      };
      window.addEventListener('resize', onResize);

      // Robust: observe container size changes that CSS might trigger
      if ('ResizeObserver' in window) {
        ro = new ResizeObserver(() => onResize());
        ro.observe(scopeEl);
      }

      // If someone swaps images later, re-measure on their load
      const imgs = [anchors.a.imgRef.current, anchors.b.imgRef.current].filter(Boolean);
      const onImgLoad = () => onResize();
      imgs.forEach((img) => img.addEventListener?.('load', onImgLoad));

      return () => {
        imgs.forEach((img) => img.removeEventListener?.('load', onImgLoad));
        ro?.disconnect?.();
        window.removeEventListener('resize', onResize);
        ScrollTrigger.removeEventListener('refreshInit', refreshInit);
        heroGate?.kill?.();
        tl?.scrollTrigger?.kill();
        tl?.kill();
      };
    }, scopeEl);

    return () => ctx?.revert?.();
  }, [
    anchors?.a?.titleRef,
    anchors?.a?.imgRef,
    anchors?.b?.titleRef,
    anchors?.b?.imgRef,
    prm,
    containerRef,
    heroRef,
  ]);

  return (
    <div
      ref={overlayRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0 }}
    >
      <svg
        ref={svgRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
        preserveAspectRatio="none"
        viewBox={`0 0 ${containerRef.current?.clientWidth || 100} ${containerRef.current?.clientHeight || 100}`}
      >
        <defs>
          {/* Chevron ">" marker — slightly larger and centered better */}
          <marker
            id="chevronHead"
            viewBox="0 0 16 16"
            markerWidth="16"
            markerHeight="16"
            refX="12"
            refY="8"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path
              d="M4,3 L12,8"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12,8 L4,13"
              fill="none"
              stroke="#1A1A1A"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </marker>

          {/* reveal masks — even wider so marker head isn't clipped */}
          <mask id="revealA" maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width="100%" height="100%" fill="black" />
            <path
              ref={arrowAMaskRef}
              d=""
              fill="none"
              stroke="#fff"
              strokeWidth="28"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
          <mask id="revealB" maskUnits="userSpaceOnUse">
            <rect x="0" y="0" width="100%" height="100%" fill="black" />
            <path
              ref={arrowBMaskRef}
              d=""
              fill="none"
              stroke="#fff"
              strokeWidth="28"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>

        {/* Founder A shapes */}
        <rect ref={underlineARef} x="0" y="0" width="0" height="2" fill="#1A1A1A" />
        <path ref={boxAPathRef} d="" fill="none" stroke="#1A1A1A" strokeWidth="2" />

        {/* Founder B shapes */}
        <rect ref={underlineBRef} x="0" y="0" width="0" height="2" fill="#1A1A1A" />
        <path ref={boxBPathRef} d="" fill="none" stroke="#1A1A1A" strokeWidth="2" />

        {/* Visible dotted arrows (slim) + chevron head */}
        <path
          ref={arrowAPathRef}
          d=""
          fill="none"
          stroke="#1A1A1A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 8"
          markerEnd="url(#chevronHead)"
          vectorEffect="non-scaling-stroke"
          mask="url(#revealA)"
        />
        <path
          ref={arrowBPathRef}
          d=""
          fill="none"
          stroke="#1A1A1A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 8"
          markerEnd="url(#chevronHead)"
          vectorEffect="non-scaling-stroke"
          mask="url(#revealB)"
        />

        {/* Traveling dot */}
        <circle ref={dotRef} cx="0" cy="0" r="6" fill="#1A1A1A" />
      </svg>
    </div>
  );
}

export default function AboutFounders() {
  const heroRef = useRef(null);
  const foundersWrapRef = useRef(null);

  // Refs for target anchors (role titles) and images
  const ceoRoleRef = useRef(null);
  const ceoImgRef = useRef(null);
  const ctoRoleRef = useRef(null);
  const ctoImgRef = useRef(null);

  const underlineImage = `${import.meta.env.BASE_URL}images/img_vector_3.svg`;
  const founder = `${import.meta.env.BASE_URL}images/founder.svg`;

  const layoutReady = useLayoutReady([ceoImgRef, ctoImgRef]); // don’t init overlay until real layout exists
  const isLaptop = useMediaQuery('(min-width: 1024px) and (hover: hover) and (pointer: fine)');

  const aboutDesc = [
    'Founded in Hyderabad in 2010, Fission is a self-funded tech conglomerate reflecting our belief: lasting impact is built, not bought.',
    "We've grown from a two-person startup into a global name with a team of 80+ and clients across more than 100 companies worldwide.",
    'Our mission? To create one million jobs.',
  ];

  return (
    <div>
      {/* Hero (wrapped to expose a ref for the 95% gate) */}
      <section ref={heroRef}>
        <HeroSection
          size="sub"
          offset={24}
          subtitle="About Fission"
          title="Built on 15 Years of Grit & innovation "
          underlineImage={`${import.meta.env.BASE_URL}images/img_vector_4.svg`}
          inlineUnderlineTarget="innovation"
          description={aboutDesc}
        />
      </section>

      {/* Founders section (design unchanged). Overlay only on laptop/desktop */}
      <section ref={foundersWrapRef} className="w-full bg-white py-16 relative overflow-hidden">
        {layoutReady && isLaptop && (
          <FounderPathOverlay
            containerRef={foundersWrapRef}
            heroRef={heroRef}
            anchors={{
              a: { titleRef: ceoRoleRef, imgRef: ceoImgRef },
              b: { titleRef: ctoRoleRef, imgRef: ctoImgRef },
            }}
          />
        )}

        <div className="mb-16 flex flex-col ml-[30%]">
          <h2 className="text-[60px] sm:text-[60px] md:text-[80px] font-anton uppercase text-black">
            Founders
          </h2>
          <img src={underlineImage} alt="Underline" className="mx-auto ml-0" />
          <h3 className="text-[40px] sm:text-[40px] md:text-[50px] font-anton uppercase text-black mt-4 ml-[10%]">
            Vision Meets Expertise
          </h3>
        </div>

        {/* CEO block */}
        <div className="flex flex-col md:flex-row md:justify-center md:items-end gap-8 mb-24 px-8">
          <div className="relative flex flex-col md:block items-center group">
            <img
              ref={ceoImgRef}
              src={founder}
              alt="Sandeep Nukarapu"
              width={300}
              height={360}
              loading="eager"
              decoding="async"
              className="w-[250px] sm:w-[280px] md:w-[300px] h-auto object-cover rounded-xl  "
            />
            <div
              className="
                mt-4 md:mt-0 md:absolute md:bottom-14 md:right-[280px] 
                bg-[#A1F480] text-black px-4 py-3 rounded-lg shadow-md uppercase font-anton 
                text-[30px] sm:text-[30px] md:text-[30px] text-center md:text-left 
                w-[300px] md:w-[300px] lg:w-[330px]
              "
            >
              <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-x-2">
                Sandeep Nukarapu
              </span>
            </div>

            <div className="mt-4 md:mt-0  md:absolute md:bottom-[30px] md:left-[320px] w-full md:w-[280px] text-gray-700 text-left font-dm-sans">
              <div className="relative inline-block">
                <span
                  ref={ceoRoleRef}
                  className="relative z-10 font-medium mt-2 inline-block leading-[22px] sm:leading-[24px] md:leading-[26px] text-[16px] sm:text-[18px] md:text-[20px] text-[#6D7769]"
                >
                  Founder &amp; CEO
                </span>
                {/* mobile-only small underline */}
                <span className="block md:hidden h-[2px] w-10 bg-[#1A1A1A] mt-1" />
              </div>
              <p className="mt-2 text-[20px]   sm:text-[20px] md:text-[20px] leading-[22px] sm:leading-[24px] md:leading-[26px] text-[#6D7769]">
                Spirited leader driving Fission&apos;s mission to create jobs and deliver impact.
              </p>
            </div>
          </div>
        </div>

        {/* CTO block */}
        <div className="flex flex-col md:flex-row md:justify-center md:items-start gap-8 px-8">
          <div className="relative flex flex-col md:block items-center group">
            <img
              ref={ctoImgRef}
              src={founder}
              alt="Bhargav Kandimalla"
              width={300}
              height={360}
              loading="eager"
              decoding="async"
              className="w-[250px] sm:w-[280px] md:w-[300px] h-auto object-cover rounded-xl "
            />
            <div
              className="
                mt-4 md:mt-0 md:absolute md:top-14 md:left-[280px] 
                bg-[#A1F480] text-black px-6 py-3 rounded-lg shadow-md uppercase font-anton 
                text-[30px] sm:text-[30px] md:text-[30px] text-center md:text-left 
                w-[300px] md:w-[300px] lg:w-[330px]
              "
            >
              <span className="inline-block transition-transform duration-300 ease-out group-hover:-translate-x-2">
                Bhargav Kandimalla
              </span>
            </div>

            {/* Right-aligned on ALL viewports */}
            <div className="mt-4 md:mt-0 md:absolute md:bottom-[40px] md:right-[320px] w-full md:w-[280px] text-gray-700 font-dm-sans relative flex flex-col items-end text-right">
              <div className="relative inline-block">
                <span
                  ref={ctoRoleRef}
                  className="relative z-10 font-medium mt-2 inline-block leading-[22px] sm:leading-[24px] md:leading-[26px] text-[16px] sm:text-[18px] md:text-[20px] text-[#6D7769]"
                >
                  Co-Founder &amp; CTO
                </span>
                {/* mobile-only small underline */}
                <span className="block md:hidden h-[2px] w-10 bg-[#1A1A1A] mt-1 ml-auto" />
              </div>
              <p className="mt-2 text-[20px] text-[#6D7769] sm:text-[18px] md:text-[20px] md:ml-8 leading-[22px] sm:leading-[24px] md:leading-[26px]">
                Oversees tech innovation, ensuring solutions are robust, scalable, and future-ready.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
