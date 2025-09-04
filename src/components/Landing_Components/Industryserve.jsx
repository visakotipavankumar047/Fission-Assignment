// src/components/Landing_Page/Industryserve.jsx
import React, { useState } from 'react';

export const Industry = () => {
  const base = import.meta.env.BASE_URL || '/';

  const [activeIndex, setActiveIndex] = useState(0);
  const [dir, setDir] = useState('next');
  const [bumpPrev, setBumpPrev] = useState(false);
  const [bumpNext, setBumpNext] = useState(false);

  const cards = [
    {
      img: `${base}images/home_industry_1.png`,
      title: (
        <>
          Information Technology <br />
          &amp; SaaS
        </>
      ),
      number_img: `${base}images/01_num.png`,
      badgeScale: 1,
      badgeRight: '-5%',
      badgeBottom: '-3.5%',
    },
    {
      img: `${base}images/home_stories.png`,
      title: (
        <>
          Healthcare &amp; Life <br />
          Sciences
        </>
      ),
      number_img: `${base}images/02_num.png`,
      badgeScale: 1.12,
      badgeRight: '-9%',
      badgeBottom: '-3.2%',
    },
    {
      img: `${base}images/home_industry_2.png`,
      title: (
        <>
          Financial Services <br />
          &amp; FinTech
        </>
      ),
      number_img: `${base}images/03_num.png`,
      badgeScale: 1.12,
      badgeRight: '-10%',
      badgeBottom: '-3%',
    },
  ];

  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 260);
  };

  const prevCard = () => {
    runBump(setBumpPrev);
    setDir('prev');
    setActiveIndex((prev) => (prev === 0 ? cards.length - 1 : prev - 1));
  };
  const nextCard = () => {
    runBump(setBumpNext);
    setDir('next');
    setActiveIndex((prev) => (prev === cards.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="w-full bg-global-9 relative overflow-hidden">
      <style>{`
        @keyframes enterFromRight {
          from { opacity: 0; transform: translateX(28px) scale(0.985); filter: blur(1px); }
          to   { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
        }
        @keyframes enterFromLeft {
          from { opacity: 0; transform: translateX(-28px) scale(0.985); filter: blur(1px); }
          to   { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
        }
        .anim-enter-right { animation: enterFromRight 420ms cubic-bezier(.22,.61,.36,1); will-change: transform, opacity, filter; }
        .anim-enter-left  { animation: enterFromLeft  420ms cubic-bezier(.22,.61,.36,1); will-change: transform, opacity, filter; }

        @keyframes btnBump {
          0%   { transform: translateZ(0) scale(1); }
          35%  { transform: translateZ(0) scale(0.92); }
          70%  { transform: translateZ(0) scale(1.12); }
          100% { transform: translateZ(0) scale(1); }
        }
        .btn-shell { position: relative; display: inline-flex; align-items: center; justify-content: center; will-change: transform; transform-origin: 50% 50%; backface-visibility: hidden; }
        .btn-bump { animation: btnBump 280ms cubic-bezier(.2,.7,.3,1) both; }
        .btn-shell.btn-bump:hover { opacity: 1 !important; }
        .btn-bump > img { animation: btnBump 280ms cubic-bezier(.2,.7,.3,1) both; will-change: transform; transform-origin: 50% 50%; backface-visibility: hidden; }

        /* Tablet: clamp card width so they don't hit the border-box; reduce card gap on md */
        @media (min-width: 768px) and (max-width: 1023.9px) {
          .industry-card-box { max-width: 260px !important; }
        }

        @media (prefers-reduced-motion: reduce) {
          .anim-enter-right, .anim-enter-left, .btn-bump, .btn-bump > img { animation-duration: 1ms !important; }
        }
      `}</style>

      {/* Same container rails as Process.jsx */}
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 relative z-10">
        <div className="py-[38px] md:py-[50px]">
          <div
            className="relative"
            style={{
              margin: '0.75rem 0',
              padding: '0', // rely on outer container paddings exactly like Process.jsx
              overflow: 'visible',
            }}
          >
            {/* DO NOT TOUCH: Mobile overlay border-box */}
            <div
              aria-hidden
              className="pointer-events-none absolute block md:hidden"
              style={{
                top: '5%',
                bottom: '0%',
                left: 'clamp(12px, 5vw, 1rem)',
                right: 'clamp(12px, 5vw, 1rem)',
                border: '1px solid rgba(0,0,0,0.10)',
                borderRadius: '36px',
                maskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                zIndex: 5,
              }}
            />
            {/* DO NOT TOUCH: Desktop overlay border-box */}
            <div
              aria-hidden
              className="pointer-events-none absolute hidden md:block"
              style={{
                top: '5%',
                bottom: '0%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: 'min(calc(100% + 12%), calc(100vw - 8vw))',
                border: '1px solid rgba(0,0,0,0.10)',
                borderRadius: '36px',
                maskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,1) 100%)',
                zIndex: 5,
              }}
            />

            {/* Center vertical line (unchanged) */}
            <div
              aria-hidden
              className="pointer-events-none absolute"
              style={{
                left: '50%',
                transform: 'translateX(-50%)',
                width: '1px',
                backgroundColor: 'rgba(0,0,0,0.10)',
                top: '100%',
                bottom: '-12%',
                zIndex: 4,
              }}
            />

            {/* Label: single line, background only hugging the text (not full row) */}
            <div className="inline-flex items-center bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[20px]">
              <span className="text-[18px] font-dm-sans font-bold uppercase text-global-2 whitespace-nowrap">
                Industry Expertise
              </span>
            </div>

            {/* Header: row align on md+, bottoms aligned, tighter general gap */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-[24px] lg:gap-[40px] w-full mb-[20px]">
              {/* Left block: exact two lines */}
              <div className="flex flex-col items-start w-full lg:w-auto">
                <h2 className="font-anton uppercase text-global-1 leading-none tracking-tight
                                text-[60px] md:text-[80px]">
                  Industries
                </h2>
                <h2 className="font-anton uppercase text-global-1 leading-none tracking-tight whitespace-nowrap
                                text-[60px] md:text-[80px]">
                  We&nbsp;Serve
                </h2>
              </div>

              {/* Right block: align with title row baseline */}
              <div className="w-full lg:w-[46%] lg:self-end mr-0 lg:mr-12">
                <p className="text-[14px] md:text-[16px] font-dm-sans text-left text-global-4 mb-[18px] sm:ml-6">
                  We’ve driven innovation and solved complex challenges across a range of industries.
                </p>
              </div>
            </div>

            {/* Buttons: larger on tablet, tucked a bit inward on mobile */}
            <div
              className="w-full flex items-center justify-end mt-[6px] pr-6 sm:pr-8 md:pr-10 lg:pr-12"
              style={{ gap: 'clamp(8px, 1.2vw, 20px)', overflow: 'visible' }}
            >
              <span
                onClick={prevCard}
                className={`btn-shell shrink-0 cursor-pointer hover:opacity-70 transition-opacity ${bumpPrev ? 'btn-bump' : ''} 
                            w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12`}
              >
                <img
                  src={`${base}images/img_vector_gray_900.svg`}
                  alt="Previous"
                  className="w-full h-full"
                  draggable="false"
                />
              </span>

              <span
                onClick={nextCard}
                className={`btn-shell shrink-0 cursor-pointer hover:opacity-70 transition-opacity ${bumpNext ? 'btn-bump' : ''} 
                            w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12`}
              >
                <img
                  src={`${base}images/img_vector.svg`}
                  alt="Next"
                  className="w-full h-full"
                  draggable="false"
                />
              </span>
            </div>

            {/* Cards */}
            <div className="block md:hidden mt-3">
              <div
                key={`${activeIndex}-${dir}`}
                className={dir === 'next' ? 'anim-enter-right' : 'anim-enter-left'}
              >
                <Card card={cards[activeIndex]} />
              </div>
            </div>

            {/* Tablet gaps reduced; desktop wide again */}
            <div className="hidden md:flex md:flex-row md:flex-nowrap items-start gap-4 md:gap-5 lg:gap-[60px] mt-5">
              {cards.map((card, i) => (
                <div key={i} className="w-full md:w-1/3">
                  <Card card={card} />
                </div>
              ))}
            </div>

            {/* Bottom Text: narrower on mobile so it stays off the border-box */}
            <div className="w-full flex justify-center">
              <p
                className="italic text-global-4 text-center mt-6 md:mt-10
                           px-4 sm:px-6
                           max-w-[620px] sm:max-w-[720px] md:max-w-[780px]"
                style={{ fontSize: 'clamp(13px, 1.7vw, 18px)', lineHeight: 1.5 }}
              >
                Our diverse industry expertise means we ramp up fast on your challenges and deliver
                solutions that fit your world.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function Card({ card }) {
  return (
    <div className="flex flex-col items-center w-full">
      <div
        className="relative aspect-square mb-4 rounded-[40px] overflow-visible industry-card-box"
        style={{ width: '100%', maxWidth: 'clamp(200px, 32vw, 300px)' }}
      >
        <img
          src={card.img}
          alt={typeof card.title === 'string' ? card.title : 'Card Image'}
          className="absolute inset-0 w-full h-full object-cover rounded-[40px]"
          loading="lazy"
          decoding="async"
          style={{ zIndex: 0 }}
        />

        <div
          className="absolute inset-0 pointer-events-none rounded-[40px]"
          style={{
            zIndex: 1,
            background: 'linear-gradient(to top, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.25) 30%, transparent 70%)',
          }}
        />

        <img
          src={card.number_img}
          alt="Number badge"
          className="absolute h-auto pointer-events-none select-none"
          style={{
            zIndex: 2,
            width: 'clamp(80px, 28%, 120px)',
            height: 'auto',
            right: `clamp(-16px, ${card.badgeRight}, -36px)`,
            bottom: `clamp(-10px, ${card.badgeBottom}, -28px)`,
            transform: `scale(${card.badgeScale})`,
            transformOrigin: '100% 100%',
          }}
          loading="lazy"
          decoding="async"
        />
      </div>

      <h3
        className="font-anton uppercase text-global-1 text-center"
        style={{ fontSize: 'clamp(18px, 2.2vw, 24px)', minHeight: 'clamp(2.8rem, 4vw, 3.75rem)' }}
      >
        {card.title}
      </h3>
    </div>
  );
}
