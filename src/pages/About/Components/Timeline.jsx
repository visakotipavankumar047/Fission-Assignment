import React, { useEffect, useMemo, useRef } from "react";
import { Banner } from "@/components/common/Banner";
import OurMission from "@/components/common/OurMission";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function AboutTimeline() {
  const underlineImage = `${import.meta.env.BASE_URL}images/img_vector_4.svg`;
  const milestones = useMemo(
    () => [
      {
        year: "2010",
        text: "Began delivering IT services from Hyderabad with U.S. clients.",
      },
      { year: "2018-2021", text: "Launched Neodrafts and PixelRevs" },
      { year: "2020-2023", text: "Deployed 9 SaaS platforms." },
      {
        year: "2025",
        text: "Global tech hub, 80+ experts, offices in Hyderabad & Las Vegas.",
      },
    ],
    []
  );

  const timelineRef = useRef(null);
  const progressBarRef = useRef(null);
  const dotRefs = useRef([]);
  dotRefs.current = [];
  const itemRefs = useRef([]);
  itemRefs.current = [];
  const headerBorderRef = useRef(null);

  useEffect(() => {
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);

    const ctx = gsap.context(() => {
      // Mobile: show items directly, no animation
      if (window.innerWidth < 640) {
        gsap.set(itemRefs.current, { autoAlpha: 1, y: 0, filter: "blur(0px)" });
      } else {
        // Desktop: animate items in
        gsap.set(itemRefs.current, { autoAlpha: 0, y: 40, filter: "blur(2px)" });
      }

      gsap.set(progressBarRef.current, { height: "0%" });

      // Progress bar animation
      gsap.to(progressBarRef.current, {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: timelineRef.current,
          start: "top center",
          end: "bottom center",
          scrub: true,
        },
      });

      // Reveal items (desktop only)
      itemRefs.current.forEach((item) => {
        if (window.innerWidth >= 640) {
          gsap.to(item, {
            autoAlpha: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
              trigger: item,
              start: "top 80%",
              end: "top 50%",
              scrub: true,
            },
          });
        }
      });

      // Dots glow only while progress bar passes them
      dotRefs.current.forEach((dot) => {
        gsap.fromTo(
          dot,
          { backgroundColor: "#6B6B6B", boxShadow: "none", scale: 1 },
          {
            backgroundColor: "#A1F480",
            boxShadow: "0 0 12px #A1F480",
            scale: 1.3,
            ease: "power2.out",
            scrollTrigger: {
              trigger: dot,
              start: "top center+=100",
              end: "bottom center-=100",
              scrub: true,
            },
          }
        );
      });

      // ✅ Year hover glow animation (enabled everywhere)
      itemRefs.current.forEach((item) => {
        const year = item.querySelector(".year-text");
        if (year) {
          // Reset handlers before adding new ones
          year.onmouseenter = null;
          year.onmouseleave = null;

          year.onmouseenter = () => {
            gsap.to(year, {
              backgroundImage:
                "linear-gradient(to right, #22c55e, #A1F480, #166534)",
              backgroundSize: "200% 200%",
              backgroundPosition: "200% 0%",
              color: "transparent",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              scale: 1.2,
              filter: "drop-shadow(0 0 14px #22c55e)",
              duration: 0.4,
              ease: "power2.out",
              onComplete: () => {
                gsap.to(year, {
                  backgroundPosition: "0% 0%",
                  duration: 6,
                  ease: "linear",
                  repeat: -1,
                });
                gsap.to(year, {
                  filter: "drop-shadow(0 0 18px #22c55e)",
                  repeat: -1,
                  yoyo: true,
                  duration: 1.2,
                  ease: "sine.inOut",
                });
              },
            });
          };

          year.onmouseleave = () => {
            gsap.killTweensOf(year);
            gsap.to(year, {
              backgroundImage: "none",
              color: "#ffffff",
              scale: 1,
              filter: "drop-shadow(0 0 0px transparent)",
              duration: 0.3,
              ease: "power2.inOut",
            });
          };
        }
      });

      // Border glow animation
      gsap.to(headerBorderRef.current, {
        "--shadow-color": "rgba(161, 244, 128, 0.35)",
        ease: "none",
        scrollTrigger: {
          trigger: headerBorderRef.current,
          start: "top center",
          end: "bottom top",
          scrub: true,
        },
      });
    });

    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  const addToDotRefs = (el) => {
    if (el && !dotRefs.current.includes(el)) dotRefs.current.push(el);
  };
  const addToItemRefs = (el) => {
    if (el && !itemRefs.current.includes(el)) itemRefs.current.push(el);
  };

  const SIDE_LEG = 56;
  const BORDER_PX = 1;
  const SPINE_PULLUP = SIDE_LEG - BORDER_PX;

  return (
    <>
      <section className="bg-[#1D1D1D] min-h-screen flex flex-col items-center justify-start px-4 sm:px-6 pt-16 pb-10">
        {/* Header */}
        <div className="relative w-full max-w-[1100px] mx-auto z-20">
          <div
            ref={headerBorderRef}
            className="relative mx-auto w-full px-6 sm:px-10 pt-6 sm:pt-8 pb-8 bg-[#1D1D1D] before:content-[''] before:absolute before:inset-0 before:pointer-events-none before:z-20 before:border-[2px] before:border-solid before:border-transparent before:[border-image:linear-gradient(to_bottom,transparent_0%,transparent_50%,#A1F480_50%,#A1F480_100%)_1] before:[box-shadow:0_0_24px_var(--shadow-color,rgba(255,255,255,0.18))] before:[border-radius:0px_0px_var(--border-radius-val,0px)_var(--border-radius-val,0px)]"
          >
            <h1 className="text-[#EBEBEB] font-anton text-[32px] sm:text-[60px] lg:text-[80px] font-bold tracking-wider text-center">
              OUR{" "}
              <span className="relative inline-block align-baseline">
                JOURNEY
                <img
                  src={underlineImage}
                  alt=""
                  aria-hidden="true"
                  className="absolute left-0 bottom-[-0.18em] pointer-events-none select-none"
                  style={{
                    bottom: "0em",
                    width: "clamp(92%, calc(100% + 1vw), 120%)",
                    height: "auto",
                    transform: "translateZ(0)",
                  }}
                />
              </span>
            </h1>
            <p className="text-[#EBEBEB] font-anton text-[20px] sm:text-[32px] lg:text-[50px] mt-1 tracking-wide text-center">
              &amp; GROWTH TIMELINE
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div
          ref={timelineRef}
          className="relative font-anton w-full max-w-6xl mt-10 flex flex-col z-10"
        >
          {/* Static spine */}
          <div
            className="absolute left-1/2 -translate-x-1/2 w-px bg-[#D9D9D9] z-0"
            style={{ top: -SPINE_PULLUP, height: `calc(100% + ${SPINE_PULLUP}px)` }}
          />
          {/* Progress bar */}
          <div
            ref={progressBarRef}
            className="absolute left-1/2 -translate-x-1/2 w-[3px] bg-[#A1F480] z-0"
            style={{ top: -SPINE_PULLUP, height: "0%" }}
          />

          <div className="flex flex-col gap-14">
            {milestones.map((item, index) => (
              <div
                key={index}
                ref={addToItemRefs}
                className="relative flex flex-col sm:flex-row items-center justify-between w-full"
              >
                {/* Mobile layout */}
                <div className="flex sm:hidden w-full items-center justify-between relative">
                  {index % 2 === 0 ? (
                    <>
                      <div className="w-[45%] pr-4 flex justify-end text-right">
                        <h2 className="year-text text-white text-[22px] font-bold mb-1">
                          {item.year}
                        </h2>
                      </div>
                      <div
                        ref={addToDotRefs}
                        className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-[#1D1D1D] bg-[#6B6B6B]"
                      />
                      <div className="w-[50%] pl-4 font-dm-sans">
                        <p className="text-[#C7C7C7] text-[13px] leading-snug">
                          {item.text}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-[50%] pr-4 font-dm-sans text-right">
                        <p className="text-[#C7C7C7] text-[13px] leading-snug">
                          {item.text}
                        </p>
                      </div>
                      <div
                        ref={addToDotRefs}
                        className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-[#1D1D1D] bg-[#6B6B6B]"
                      />
                      <div className="w-[45%] pl-4 flex justify-start">
                        <h2 className="year-text text-white text-[22px] font-bold mb-1">
                          {item.year}
                        </h2>
                      </div>
                    </>
                  )}
                </div>

                {/* Desktop layout */}
                <div className="hidden sm:flex w-full items-center justify-between relative">
                  {index % 2 === 0 ? (
                    <>
                      <div className="w-[45%] pr-4 flex justify-end text-right">
                        <h2 className="year-text text-white text-[32px] lg:text-[50px] font-bold mb-2">
                          {item.year}
                        </h2>
                      </div>
                      <div
                        ref={addToDotRefs}
                        className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-[#1D1D1D] bg-[#6B6B6B]"
                      />
                      <div className="w-[45%] pl-7 font-dm-sans">
                        <p className="text-[#C7C7C7] text-[18px] lg:text-[22px] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-[45%] pr-7 font-dm-sans text-right">
                        <p className="text-[#C7C7C7] text-[18px] lg:text-[22px] leading-relaxed">
                          {item.text}
                        </p>
                      </div>
                      <div
                        ref={addToDotRefs}
                        className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-[#1D1D1D] bg-[#6B6B6B]"
                      />
                      <div className="w-[45%] pl-7 flex justify-start">
                        <h2 className="year-text text-white text-[32px] lg:text-[50px] font-bold mb-2">
                          {item.year}
                        </h2>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <OurMission />
      </section>

      <section>
        <Banner />
      </section>
    </>
  );
}
