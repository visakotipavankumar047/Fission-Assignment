// src/components/common/Testimonal.jsx
import { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay } from 'swiper/modules';
import { motion } from 'framer-motion';
import 'swiper/css';
import 'swiper/css/autoplay';

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const swiperRef = useRef(null);

  const [bumpPrev, setBumpPrev] = useState(false);
  const [bumpNext, setBumpNext] = useState(false);
  const runBump = (setter) => {
    setter(true);
    setTimeout(() => setter(false), 300);
  };

  const base = [
    {
      title: "Fission's team felt like an extension of our own.",
      description:
        'They delivered our project ahead of schedule and above expectations – truly the gold standard of partnership.',
      author: 'Amanda Smith',
      role: 'IT Director at Instacart',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
    {
      title: 'We were impressed by how quickly Fission understood  industry.',
      description: 'Their expertise and agile process helped us increase productivity by 50%.',
      author: 'Keith Messick',
      role: 'CTO of Redis',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
    {
      title: 'They exceeded expectations on every metric.',
      description: 'From communication to delivery, everything was seamless and professional.',
      author: 'Sarah Johnson',
      role: 'CEO of TechNova',
      logo: `${import.meta.env.BASE_URL}images/comma.svg`,
    },
  ];

  const testimonials = [...base, ...base, ...base];

  const handleSlideChange = (swiper) => setActiveIndex(swiper.realIndex % base.length);

  const goPrev = () => {
    runBump(setBumpPrev);
    swiperRef.current?.slidePrev();
  };
  const goNext = () => {
    runBump(setBumpNext);
    swiperRef.current?.slideNext();
  };

  return (
    <section className="w-full bg-global-10 relative overflow-hidden">
      <style>{`
        @keyframes btnBump {
          0%   { transform: translateZ(0) scale(1); }
          40%  { transform: translateZ(0) scale(0.96); }
          100% { transform: translateZ(0) scale(1.04); }
        }
        .btn-bump {
          animation: btnBump 300ms cubic-bezier(.22,.68,.26,1) both;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .btn-bump { animation-duration: 1ms !important; }
        }
      `}</style>

      {/* Container width matches other sections */}
      <div className="relative w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 z-10">
        {/* Outer relative wrapper to host the overlay border-box like Industryserve.jsx */}
        <div
          className="relative my-6 md:my-10"
          style={{ margin: '0.75rem 0', padding: 0, overflow: 'visible' }}
        >
          {/* ========= PORTED OVERLAY ELEMENTS FROM Industryserve.jsx ========= */}

          {/* Mobile overlay border-box */}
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

          {/* Desktop overlay border-box */}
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

          {/* Center vertical line */}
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

          {/* ================== CONTENT ================== */}
          <div className="h-full flex flex-col pl-0 pr-0 py-12 sm:py-16 md:py-20">
            <div className="flex flex-col items-start flex-1">
              {/* Chip */}
              <div className="inline-flex items-center bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-4 sm:mb-6 md:mb-8">
                <span className="text-[18px] font-dm-sans font-bold uppercase text-global-2 whitespace-nowrap">
                  Testimonials
                </span>
              </div>

              {/* Heading */}
              <div className="relative w-full inline-block">
                <h2 className="text-[60px] md:text-[80px] font-anton uppercase text-global-1 leading-none tracking-tight">
                  What Our{' '}
                  <span className="relative inline-block align-baseline pb-[12px] sm:pb-[13px] md:pb-[14px]">
                    Clients
                    <img
                      src={`${import.meta.env.BASE_URL}images/scribble-2.svg`}
                      alt="Decorative underline"
                      className="absolute left-0 bottom-0 w-full min-w-full h-auto pointer-events-none select-none block"
                    />
                  </span>{' '}
                  Say
                </h2>
              </div>

              {/* Slider */}
              <div className="relative w-full mt-[24px] sm:mt-[32px] overflow-hidden flex-1">
                <div className="relative w-full h-full">
                  <Swiper
                    modules={[Autoplay]}
                    onSwiper={(s) => (swiperRef.current = s)}
                    slidesPerView={1.1}
                    spaceBetween={20} // CHANGED: Increased gap for mobile
                    breakpoints={{
                      640: { slidesPerView: 1.6, spaceBetween: 16 },
                      1024: { slidesPerView: 2.5, spaceBetween: 40 },
                    }}
                    loop
                    loopAdditionalSlides={6}
                    autoplay={{ delay: 4500, disableOnInteraction: false }}
                    speed={800}
                    initialSlide={0}
                    onSlideChange={handleSlideChange}
                    className="w-full h-full"
                  >
                    {testimonials.map((t, i) => (
                      <SwiperSlide key={`${t.author}-${i}`}>
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98, y: 12 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ duration: 0.5, ease: 'easeOut' }}
                          className="
                            transform-gpu will-change-transform
                            rounded-[20px]
                            p-[15px]
                            flex flex-col justify-between gap-5
                            bg-[#E3E3E3]
                            w-64 h-96                  /* CHANGED: Reduced size for mobile */
                            sm:w-60 sm:h-72              /* CHANGED: Reduced size for tablet */
                            md:w-[350px] md:h-[340px]  /* UNCHANGED */
                          "
                        >
                          <div className="flex flex-col gap-5 flex-grow">
                            <div className="flex flex-col gap-3 items-start">
                              <div className="w-[16px] h-[2px] bg-gray-500/80" />
                              <h3 className="font-anton text-[25px] md:text-[28px] leading-[30px] font-normal text-[#1D1D1D]">
                                {t.title}
                              </h3>
                              <p className="font-dm-sans font-light italic text-[16px] md:text-[18px] leading-[20px] text-[#6D7769]">
                                {t.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex w-full justify-end">
                            <p className="text-right mr-4 text-[8px] sm:text-[13px] md:text-[14px] font-dm-sans italic text-gray-600">
                              - <span className="font-semibold text-gray-800">{t.author}</span>,{' '}
                              <span className="font-light text-gray-600">{t.role}</span>
                            </p>
                          </div>

                          <div className="flex justify-between items-end">
                            <img
                              src={t.logo}
                              alt="Company Logo"
                              className="w-[72px] h-[50px] opacity-80"
                            />
                          </div>
                        </motion.div>
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  {/* Right edge shade to fade out cards near border-box */}
                  <div className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-[64px] bg-gradient-to-l from-[#ffffff] via-[#ffffff]/80 to-transparent z-10" />

                  {/* Desktop Arrows */}
                  <div className="hidden lg:flex absolute inset-y-0 left-0 items-center z-20">
                    <button
                      onClick={goPrev}
                      className={`w-10 h-10 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition ${bumpPrev ? 'btn-bump' : ''}`}
                      aria-label="Previous testimonials"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="hidden lg:flex absolute inset-y-0 right-0 items-center z-20">
                    <button
                      onClick={goNext}
                      className={`w-10 h-10 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition ${bumpNext ? 'btn-bump' : ''}`}
                      aria-label="Next testimonials"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Mobile Arrows */}
                <div className="flex sm:hidden justify-end gap-3 mt-4">
                  <button
                    onClick={goPrev}
                    className={`w-8 h-8 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition ${bumpPrev ? 'btn-bump' : ''}`}
                    aria-label="Previous testimonials"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button
                    onClick={goNext}
                    className={`w-8 h-8 rounded-full flex items-center justify-center bg-black/80 hover:bg-black text-white transition ${bumpNext ? 'btn-bump' : ''}`}
                    aria-label="Next testimonials"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            {/* end inner wrapper */}
          </div>
        </div>
      </section>
  );
}
