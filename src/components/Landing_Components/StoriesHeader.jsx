import React from 'react';

export default function StoriesHeader() {
  const base = import.meta?.env?.BASE_URL ?? '/';

  return (
    <section className="w-full ">
      <div className="w-full px-0 max-w-none">
        <div className="py-8 sm:py-12 md:py-20">
          {/* Heading (left aligned) */}
          <div className="w-full mb-6 md:mb-8">
            <h2
              className="font-anton uppercase text-[#111] tracking-tight
             text-[40px] leading-[52px]
             sm:text-[45px] sm:leading-[60px]
             md:text-[80px] md:leading-[80px]
             w-full lg:w-[64%]"
            >
              Success Stories &<br />
              Case{' '}
              <span className="relative inline-block align-baseline pb-[6px] sm:pb-[12px] md:pb-[14px]">
                Studies
                {/* underline: exactly matches the text width */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 block
                 h-[0.18em] sm:h-[0.2em] md:h-[0.22em]
                 bg-no-repeat bg-left-bottom pointer-events-none select-none"
                  style={{
                    backgroundImage: `url(${import.meta.env.BASE_URL}images/scribble-2.svg)`,
                    backgroundSize: '100% 100%',
                  }}
                />
              </span>
            </h2>
          </div>

          {/* Row: responsive without margin hacks. Laptop (lg+) stays exactly as your layout. */}
          <div className="w-full">
            <div
              className="
                mx-auto
                grid grid-cols-1 gap-8 sm:gap-10
                items-start justify-center
                lg:grid-cols-[408px_500px] lg:gap-10
              "
            >
              {/* TEXT FIRST on mobile/tablet, SECOND on laptop */}
              <div className="order-1 lg:order-2 w-full max-w-[520px] mx-auto lg:mx-0 lg:w-[280px]  text-left lg:ml-[50%]">
                <h3 className="font-anton uppercase text-[#111] leading-tight text-[28px] sm:text-[28px] md:text-[30px]">
                  Building a Scalable Healthcare Platform
                </h3>
                <div className="mt-2 mb-3 w-[14px] sm:w-[21px] md:w-[28px] h-[2px] bg-[#111]" />
                <p className="font-dm-sans italic text-[18px] sm:text-[20px] md:text-[20px] leading-snug">
                  <span className="text-[#6D7769] font-light">
                    How Fission&apos;s cloud expertise helped{' '}
                    <span className="font-bold">HealthCo </span>handle 5× user growth without a
                    glitch, while improving UX.
                  </span>
                </p>
              </div>

              {/* IMAGE SECOND on mobile/tablet, FIRST on laptop */}
              <div
                className="
                  order-2 lg:order-1
                  relative
                  w-full max-w-[520px] mx-auto lg:mx-0
                  h-[240px] sm:h-[320px] md:h-[380px]
                  lg:w-[408px] lg:h-[418px] lg:ml-[65%]
                "
              >
                <img
                  src={`${import.meta.env.BASE_URL}images/home_stories.png`}
                  alt="Healthcare Platform"
                  className="w-full h-full object-cover grayscale rounded-[32px] lg:rounded-[40px]"
                />
                <div className="pointer-events-none absolute inset-0 rounded-[32px] lg:rounded-[40px] bg-gradient-to-t from-black/10 to-transparent" />

                {/* Laptop/desktop badge: overlap and stick out to the left exactly like yours */}
                <div
                  className="
                    hidden lg:block
                    absolute bottom-6 left-[-300px]
                    bg-[#A1F480]
                    rounded-[20px]
                    px-5 py-5
                    shadow-[4px_4px_15px_#4bc31c66]
                    border border-transparent
                    w-[330px]
                    z-10
                  "
                >
                  <p className="font-anton uppercase text-[#111] leading-tight text-[24px]">
                    Achieved 99.99% uptime,
                    <br />
                    2x faster load times, 40%
                    <br />
                    cost savings.
                  </p>
                </div>
              </div>

              {/* Mobile/tablet badge: appears AFTER the image (not overlapping) */}
              <div
                className="
                  order-3 lg:hidden
                  w-full max-w-[520px] mx-auto
                  bg-[#A1F480]
                  rounded-[16px]
                  px-4 py-3 sm:px-5 sm:py-4
                  shadow-[4px_4px_15px_#4bc31c66]
                  border border-transparent
                  
                "
              >
                <p className="font-anton uppercase text-[#111] leading-tight text-[24px]">
                  Achieved 99.99% uptime, 2x faster load times, 40% cost savings.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
