import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';

const NAV = [
  { label: 'HOME', to: '/home' },
  { label: 'ABOUT', to: '/about' },
  { label: 'SERVICES', to: '/service' },
  { label: 'CASE STUDIES', to: '/casestudies' },
  { label: 'TESTIMONIALS', to: '/testimonial' },
  { label: 'OUR TEAM', to: '/team' },
  { label: 'CONTACT', to: '/contact' },
];

const GREEN = '#A1F480';

const Header = () => {
  const barRef = useRef(null); // measure the real header height
  const { pathname } = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [showBar, setShowBar] = useState(true);
  const lastYRef = useRef(0);

  // keep header height in sync with real pixels (removes gap under header)
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const root = document.documentElement;
    const setH = () =>
      root.style.setProperty('--header-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    setH();
    const ro = new ResizeObserver(setH);
    ro.observe(el);
    window.addEventListener('resize', setH);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', setH);
    };
  }, []);

  const closeMenu = () => {
    freeze();
    setMenuOpen(false);
  };
  const toggleMenu = () => {
    freeze();
    setMenuOpen((v) => !v);
  };

  const ignoreUntilRef = useRef(0);

  const freeze = (ms = 320) => {
    ignoreUntilRef.current = performance.now() + ms;
    setShowBar(true);
  };

  // >>> FIX: use fixed-body scroll lock (no overflow/padding toggles) to avoid visualViewport resize
  const scrollLockYRef = useRef(0);
  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (menuOpen) {
      const y = window.scrollY || window.pageYOffset || 0;
      scrollLockYRef.current = y;

      body.style.position = 'fixed';
      body.style.top = `-${y}px`;
      body.style.left = '0';
      body.style.right = '0';
      body.style.width = '100%';
      // (optional) prevent rubber-banding behind the overlay
      root.style.overscrollBehavior = 'none';

      document.querySelector('main')?.classList.add('app-inert');
    } else {
      const y = scrollLockYRef.current || 0;

      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.width = '';
      root.style.overscrollBehavior = '';
      document.querySelector('main')?.classList.remove('app-inert');

      if (Number.isFinite(y)) window.scrollTo(0, y);
    }

    return () => {
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.width = '';
      document.documentElement.style.overscrollBehavior = '';
      document.querySelector('main')?.classList.remove('app-inert');
    };
  }, [menuOpen]);
  // <<< FIX end

  const menuOpenRef = useRef(menuOpen);
  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  useEffect(() => {
    let last = window.scrollY || 0;
    lastYRef.current = last;

    const onScroll = () => {
      const y = window.scrollY || 0;

      // while menu is open or just after close, keep the bar visible and update baseline
      if (menuOpenRef.current || performance.now() < ignoreUntilRef.current) {
        setShowBar(true);
        last = y;
        lastYRef.current = y;
        return;
      }

      const goingDown = y > last + 2;
      const goingUp = y < last - 2;
      const nearTop = y < 8;

      if (nearTop || goingUp) setShowBar(true);
      else if (goingDown) setShowBar(false);

      last = y;
      lastYRef.current = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Esc to close
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = useMemo(
    () => (to) => (to === '/' ? pathname === '/' : pathname.startsWith(to)),
    [pathname]
  );

  // Overlay (fade + subtle content rise). It captures all clicks so background is non-accessible.
  const overlay = menuOpen
    ? createPortal(
        <div className="fixed inset-0 z-[900] pointer-events-auto" role="dialog" aria-modal="true">
          {/* single clickable backdrop to close */}
          <button
            type="button"
            className="absolute inset-0 bg-[#0F0F0F]/90 animate-overlayIn"
            aria-label="Close menu"
            onClick={closeMenu}
          />
          <div className="relative z-10 w-full h-full flex items-center justify-center overflow-y-auto pt-[calc(var(--header-h,72px)+10px)]">
            <ul
              id="site-menu"
              className="space-y-4 text-center font-anton mt-2 animate-menuListIn text-white"
            >
              {NAV.map(({ label, to }) => {
                const active = isActive(to);
                return (
                  <li key={to} className="relative">
                    <Link to={to} onClick={closeMenu} className={`menu-link inline-block px-2`}>
                      <span className="menu-text relative inline-block">
                        <span className={`nav-item ${active ? 'is-active' : ''}`}>{label}</span>
                        {/* scribble draws in on hover and when active */}
                        <img
                          src={`${import.meta.env.BASE_URL}images/scribble-3.svg`}
                          alt=""
                          aria-hidden="true"
                          className={`scribble ${active ? 'scribble-on' : ''}`}
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <header
        ref={barRef}
        className={`fixed top-0 inset-x-0 z-[1000] bg-[#0b0b0b] transition-transform duration-200 border-b border-white/10 ${showBar ? 'translate-y-0' : '-translate-y-full'}`}
        style={{ paddingRight: 'var(--sbw, 0px)', willChange: 'transform' }}
      >
        <div className="w-full max-w-[1102px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* a touch more vertical space */}
          <div className="flex justify-between items-center py-4 md:py-5">
            {/* Logo (single) */}
            <Link to="/home" aria-label="Go to home" className="block">
              <img
                src={`${import.meta.env.BASE_URL}images/fissionlogo.svg`}
                alt="Company Logo"
                className="w-[28px] h-[34px] sm:w-[34px] sm:h-[40px] md:w-[40px] md:h-[48px]"
                draggable="false"
              />
            </Link>

            {/* Animated hamburger to X (pure CSS, neon green) */}
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={toggleMenu}
              className="relative flex items-center gap-2 select-none"
              // lock intrinsic size so no shift on toggle
              style={{ minWidth: 92 }}
            >
              <span className="text-[14px] sm:text-[15px] md:text-[16px] font-dm-sans font-light text-global-10">
                {menuOpen ? 'Close' : 'Menu'}
              </span>

              <span className={`burger ${menuOpen ? 'is-open' : ''}`} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        {overlay}

        {/* Styles */}
        <style>{`
        :root {
          --header-h: 72px;
          --green: ${GREEN};
        }
        @media (min-width: 640px) { :root { --header-h: 84px; } }
        @media (min-width: 768px) { :root { --header-h: 96px; } }

        /* Overlay animations */
        @keyframes overlayIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        .animate-overlayIn { animation: overlayIn 160ms ease-out forwards; }

        @keyframes menuListIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .animate-menuListIn { animation: menuListIn 180ms ease-out 40ms both; }

        /* Nav item base + tiny hover grow (exactly +1px) */
        .nav-item { 
          font-size: 20px; /* CHANGED from 16px */
          color: rgba(255, 255, 255, 0.92);
          transition: color 140ms ease, font-size 140ms ease;
        }
        @media (min-width: 640px) { .nav-item { font-size: 28px; /* CHANGED from 18px */ } }
        @media (min-width: 768px) { .nav-item { font-size: 36px; /* CHANGED from 20px */ } }

        .menu-link:hover .nav-item, .nav-item.is-active {
            color: #ffffff;
          }
        @media (min-width: 640px) { .menu-link:hover .nav-item { font-size: 30px; /* CHANGED from 19px */ } }
        @media (min-width: 768px) { .menu-link:hover .nav-item { font-size: 38px; /* CHANGED from 21px */ } }

        /* Scribble "draw" animation */
        .scribble {
          position: absolute;
          left: 50%;
          transform: translateX(-50%); /* no scale animation */
          bottom: -0.22em;
          width: clamp(108%, calc(100% + 1.4vw), 124%); /* responsive width per your width prompts */
          height: 0.55em;
          pointer-events: none;
          opacity: 0;                 /* just show/hide; no CSS animation */
          display: block;             /* removes inline-img baseline gap */
          object-fit: contain;        /* keep aspect */
        }
        .menu-link:hover .scribble,
        .scribble-on {
          opacity: 1;
        }

        /* Hamburger -> X */
        .burger {
          position: relative;
          width: 28px;
          height: 18px;
          display: inline-block;
        }
        .burger span {
          position: absolute;
          left: 0; right: 0;
          height: 2px;
          background: var(--green);
          border-radius: 2px;
          transform-origin: center;
          transition:
            transform 180ms ease,
            opacity 120ms ease,
            top 180ms ease;
        }
        .burger span:nth-child(1) { top: 4px; }
        .burger span:nth-child(2) { top: 12px; }

        .burger.is-open span:nth-child(1) {
          top: 8px;
          transform: rotate(45deg);
        }
        .burger.is-open span:nth-child(2) {
          top: 8px;
          transform: rotate(-45deg);
        }

        /* Respect reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .animate-overlayIn, .animate-menuListIn { animation: none !important; }
          .burger span { transition: none !important; }
          .scribble { transition: none !important; }
        }
      `}</style>
      </header>
    </>
  );
};

export default Header;
