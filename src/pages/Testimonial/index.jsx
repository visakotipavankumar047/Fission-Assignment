import { Banner } from '@/components/common/Banner';
import HeroSection from '@/components/common/HeroSection';
import React, { useEffect, useRef, useState } from 'react';

export const Testimonials = () => {
  const testimonialsData = [
    {
      quote: "FISSION'S TEAM FELT LIKE AN EXTENSION OF OUR OWN.",
      description:
        'They delivered our project ahead of schedule and above expectations — truly the gold standard of partnership.',
      author: 'Amanda Smith',
      title: 'IT Director at Instacart',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
    {
      quote: 'WE WERE IMPRESSED BY HOW QUICKLY FISSION UNDERSTOOD OUR INDUSTRY.',
      description: 'Their expertise and agile process helped us increase productivity by 50%.',
      author: 'Keith Messick',
      title: 'CTO of Redis',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
    {
      quote: 'THE PARTNERSHIP HAS BEEN A GAME-CHANGER.',
      description:
        'Fission enabled us to streamline workflows and focus on innovation. Their dedication is unmatched.',
      author: 'Sophia Turner',
      title: 'VP of Engineering at Dropbox',
      imageSrc: `${import.meta.env.BASE_URL}images/human.png`,
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const cardRefs = useRef([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.index);
            setActiveIndex(index);
          }
        });
      },
      { threshold: 0.6 }
    );

    cardRefs.current.forEach((card) => card && observer.observe(card));
    return () => cardRefs.current.forEach((card) => card && observer.unobserve(card));
  }, []);

  return (
    <div>
      {/* Hero */}
      <HeroSection
        size="sub"
        offset={24}
        subtitle="Testimonials"
        title={
          <span className="inline-block text-white text-[50px] md:text-[60px] lg:text-[100px]">
            WHAT OUR{' '}
            <span className="relative inline-block">
              CLIENTS
              <img
                src={`${import.meta.env.BASE_URL}images/scribble-3.svg`}
                alt=""
                aria-hidden="true"
                className="absolute left-0 -bottom-2 w-full h-auto pointer-events-none select-none"
              />
            </span>{' '}
            SAY
          </span>
        }
      />

      {/* Testimonials */}
      <section className="relative">
        <div className="w-full max-w-[1280px] mx-auto px-8 lg:px-8 py-16 md:py-24 font-sans text-gray-900">
          <div className="flex gap-12">
            {/* Left: BIG testimonials */}
            <div className="flex-1 space-y-24 md:space-y-28">
              {testimonialsData.map((t, i) => (
                <div
                  key={i}
                  data-index={i}
                  ref={(el) => (cardRefs.current[i] = el)}
                  className="testimonial-card relative rounded-2xl bg-white shadow-lg px-8 py-10 md:px-12 md:py-14 lg:px-14 lg:py-16 transition-all duration-300 md:max-w-[1000px] lg:max-w-[1080px]"
                >
                  {/* Top block uses a grid on desktop so text aligns in one column */}
                  <div className="flex flex-col gap-6 md:gap-8">
                    <div className="flex flex-col md:grid md:grid-cols-[72px_minmax(0,1fr)] md:gap-x-4">
                      {/* Comma: above on mobile, fixed narrow column on md+ */}
                      <div className="mb-2 md:mb-0 md:pt-1 md:justify-self-start">
                        <img
                          src={`${import.meta.env.BASE_URL}images/comma.svg`}
                          alt=""
                          aria-hidden="true"
                          className="w-10 sm:w-12 md:w-12 lg:w-14 select-none"
                        />
                      </div>

                      {/* Heading, Description, Author all start at the same left edge on md+ */}
                      <h3 className="md:col-start-2 font-anton uppercase text-3xl sm:text-4xl md:text-5xl leading-tight tracking-tight">
                        {t.quote}
                      </h3>

                      <p className="md:col-start-2 text-lg md:text-xl text-[#1D1D1D] font-dm-sans max-w-3xl mt-4 md:mt-6">
                        {t.description}
                      </p>

                      <div className="md:col-start-2 mt-3">
                        <p className="font-semibold font-dm-sans text-lg">{t.author}</p>
                        <p className="text-[#6b7280] font-dm-sans text-base">{t.title}</p>
                      </div>
                    </div>

                    {/* Image LAST on mobile, hidden on md+ */}
                    <div className="mt-4 md:hidden flex justify-start">
                      <img
                        src={t.imageSrc}
                        alt={t.author}
                        className="w-24 h-24 rounded-full object-cover grayscale"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: stacked avatars (desktop only) */}
            <div className="hidden md:flex flex-col items-center gap-8 sticky top-24 h-fit">
              {testimonialsData.map((t, i) => (
                <img
                  key={i}
                  src={t.imageSrc}
                  alt={t.author}
                  className={`rounded-full object-cover transition-all duration-300 ${
                    i === activeIndex
                      ? 'w-32 h-32 grayscale-0 scale-110 ring-4 ring-[#A1F480]'
                      : 'w-24 h-24 grayscale opacity-60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Banner */}
      <Banner />
    </div>
  );
};
