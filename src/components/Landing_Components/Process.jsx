import React, { useEffect, useRef, useState } from 'react';
import Button from '../ui/Button';

/** Plus/minus morphing icon */
function PlusMinusIcon({ open, size = 44, barWidth = 18, barThickness = 2, duration = 200 }) {
  const btnStyle = { width: `${size}px`, height: `${size}px` };
  const w = `${barWidth}px`;
  const h = `${barThickness}px`;

  return (
    <span
      style={btnStyle}
      className="relative inline-flex items-center justify-center rounded-full border border-global-10 text-global-10 hover:bg-global-10 hover:text-global-1 transition-colors"
    >
      {/* horizontal bar */}
      <span
        style={{ width: w, height: h, transition: `transform ${duration}ms ease` }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-current rounded"
      />
      {/* vertical bar */}
      <span
        style={{ width: w, height: h, transition: `transform ${duration}ms ease` }}
        className={`
          absolute left-1/2 top-1/2
          -translate-x-1/2 -translate-y-1/2
          bg-current rounded
          ${open ? 'rotate-0 scale-x-0' : 'rotate-90 scale-x-100'}
        `}
      />
    </span>
  );
}

export const Process = () => {
  const base = import.meta.env.BASE_URL || '/';

  const stepsData = [
    {
      id: 1,
      number: '01.',
      title: 'Discover & Strategize',
      description:
        'Understand client goals, analyze requirements, and create a strategic project roadmap.',
    },
    {
      id: 2,
      number: '02.',
      title: 'Design & Prototype',
      description:
        'Translate ideas into wireframes, prototypes, or system designs with iterative feedback loops.',
    },
    {
      id: 3,
      number: '03.',
      title: 'Develop & Implement',
      description: 'Convert designs into functional products with clean and scalable code.',
    },
    {
      id: 4,
      number: '04.',
      title: 'Test & Refine',
      description:
        'Thoroughly test for bugs, optimize performance, and refine for the best user experience.',
    },
    {
      id: 5,
      number: '05.',
      title: 'Launch & Support',
      description: 'Deploy to production, monitor performance, and provide long-term support.',
    },
  ];

  const [openStep, setOpenStep] = useState(null);
  const [descLeft, setDescLeft] = useState(0);

  const firstRowRef = useRef(null);
  const firstTitleRef = useRef(null);

  const toggleStep = (id) => setOpenStep((prev) => (prev === id ? null : id));

  useEffect(() => {
    const compute = () => {
      if (!firstRowRef.current || !firstTitleRef.current) return;
      const rowRect = firstRowRef.current.getBoundingClientRect();
      const titleRect = firstTitleRef.current.getBoundingClientRect();
      const GAP = 16;
      setDescLeft(titleRect.right - rowRect.left + GAP);
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  return (
    <section className="w-full bg-global-1 relative">
      {/* right decoration */}
      <div className="absolute right-0 hidden md:block top-0 w-[156px] md:w-[208px] h-[375px] md:h-[500px]">
        <img
          src={`${base}images/img_mask_group.png`}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>

      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 relative z-10">
        <div className="py-[38px] md:py-[50px]">
          <div className="flex flex-col">
            {/* label */}
            <div className="bg-global-4 rounded-[16px] px-[20px] py-[2px] mb-[20px] w-[132px]">
              <span className="text-[18px] font-dm-sans font-bold text-center uppercase text-global-2">
                process
              </span>
            </div>

            {/* header */}
            <div className="flex flex-col lg:flex-row justify-center items-center gap-[30px] lg:gap-[60px] w-full mb-[48px]">
              <div className="flex flex-col items-start w-full lg:w-auto">
                <h2 className="text-[60px] md:text-[80px] font-anton uppercase text-global-8 leading-none">
                  Our Approach
                </h2>
                <h2 className="text-[65px] md:text-[80px] font-anton uppercase text-global-8 leading-none">
                  & Process
                </h2>
                <img
                  src={`${import.meta.env.BASE_URL}images/process_underline.svg`}
                  alt=""
                  className="w-[168px] md:w-[224px] h-[38px] md:h-[50px] -mt-[12px] ml-[90px]"
                />
              </div>
              <div className="w-full lg:w-[46%] lg:self-end mr-12">
                <p className="text-[14px] md:text-[16px] font-dm-sans text-left text-global-4 mb-[38px] ml-6">
                  At Fission, our process is both innovative and transparent. We believe in working
                  closely with our clients at every step to ensure solutions are perfectly aligned
                  with business goals.
                </p>
              </div>
            </div>

            {/* steps */}
            <div className="w-full max-w-[1102px]">
              {stepsData.map((step, idx) => {
                const isOpen = openStep === step.id;
                return (
                  <div
                    key={step.id}
                    ref={idx === 0 ? firstRowRef : undefined}
                    className="relative overflow-visible mb-[18px]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between sm:h-[90px]">
                      {/* number + title */}
                      <div className="flex w-full items-center justify-between sm:justify-start sm:gap-[14px]">
                        <div className="flex items-center gap-[10px]">
                          {/* number — small + green */}
                          <span className="text-[11px] sm:text-[12px] md:text-[13px] font-dm-sans italic text-global-5 opacity-90">
                            {step.number}
                          </span>

                          <h3
                            ref={idx === 0 ? firstTitleRef : undefined}
                            className="text-[28px] sm:text-[34px] md:text-[42px] font-anton uppercase text-global-8 whitespace-nowrap"
                          >
                            {step.title}
                          </h3>
                        </div>

                        {/* Toggle (mobile) */}
                        <button onClick={() => toggleStep(step.id)} className="sm:hidden">
                          <PlusMinusIcon open={isOpen} size={32} barWidth={14} />
                        </button>
                      </div>

                      {/* Toggle (desktop) */}
                      <button onClick={() => toggleStep(step.id)} className="hidden sm:flex">
                        <PlusMinusIcon open={isOpen} size={42} barWidth={18} />
                      </button>
                    </div>

                    {/* floating description (desktop) */}
                    {isOpen && (
                      <div
                        className="hidden sm:block absolute top-1/2 -translate-y-1/2 text-global-4  w-1/3"
                        style={{ right: 60, maxWidth: '360px' }}
                      >
                        <p className="text-[15px] md:text-[17px] leading-[22px] text-left max-w-[560px] line-clamp-3">
                          {step.description}
                        </p>
                      </div>
                    )}

                    {/* mobile description */}
                    {isOpen && (
                      <p className="mt-[6px] sm:hidden  text-[13px] text-global-4 ml-8 line-clamp-3">
                        {step.description}
                      </p>
                    )}

                    {/* divider */}
                    <div className="w-full h-[1px] bg-global-7 mt-[8px]" />
                  </div>
                );
              })}

              {/* CTA */}
              <div className="flex justify-end mt-[48px]">
                <Button
                  variant="outline"
                  size="medium"
                  arrowColor="#fff" // makes the chevron white
                  rightImage={null} // you don’t need rightImage if using the built-in arrow
                  className="border border-global-10 text-global-10 px-[35px] py-[6px] rounded-[24px]"
                >
                  Start a Project Now
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* left decoration */}
      <div className="absolute left-0 bottom-0 md:block hidden">
        <img
          src={`${base}images/img_mask_group.png`}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  );
};
