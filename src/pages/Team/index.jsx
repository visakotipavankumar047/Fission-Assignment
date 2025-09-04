// src/pages/Team/Teams.jsx
import React from 'react';
import HeroSection from '@/components/common/HeroSection';
import { Banner } from '@/components/common/Banner';
import TiltCard from '@/components/effects/TiltCard';

const teamMembers = [
  {
    id: 1,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
  {
    id: 2,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
  {
    id: 3,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
  {
    id: 4,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
  {
    id: 5,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
  {
    id: 6,
    name: 'MARK ROBERT',
    role: 'Digital Strategist',
    image: `${import.meta.env.BASE_URL}images/team_old.png`,
  },
];

function NameWithFirstUnderline({ name }) {
  const first = name?.[0] ?? '';
  const rest = name?.slice(1) ?? '';
  return (
    <h3 className="font-anton text-[32px] sm:text-[36px] md:text-[40px] leading-none mb-2 tracking-wide text-black">
      <span className="relative inline-block align-baseline">
        {/* underline: a bit thicker + wider */}
        <span className="relative inline-block after:absolute after:left-0 after:bottom-[-6px] after:h-[4px] after:w-[1.3ch] after:bg-current after:content-['']">
          {first}
        </span>
      </span>
      {rest}
    </h3>
  );
}

export const Teams = () => {
  return (
    <div>
      <section className="bg-white">
        <HeroSection
          size="sub"
          offset={24}
          subtitle="Our Team"
          title="meet the team"
          className="text-[50px] md:text-[60px] lg:text-[100px]"
        />

        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member) => (
              <div key={member.id} className="rounded-2xl bg-white overflow-visible p-4">
                {/* FRAME: border is separate and fixed, does not change */}
                <div className="relative w-full aspect-[3/4]">
                  {/* static border box */}
                  <div
                    className="pointer-events-none absolute inset-2 md:inset-[8px] z-0 rounded-xl bg-white border-2 border-neutral-300"
                    aria-hidden
                  />

                  {/* tilt area */}
                  <div className="absolute inset-[22px] md:inset-[28px] z-10 flex">
                    <TiltCard
                      className="group block h-full w-full"
                      hoverSelector=".js-tilt-area"
                      popSelector="[data-pop]"
                      popDepth={260}
                      popShift={20}
                      maxTilt={22}
                      scale={1.06}
                      perspective={1800}
                      glare={false}
                    >
                      <div
                        className="js-tilt-area relative h-full w-full rounded-lg overflow-hidden"
                        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
                      >
                        <div
                          data-pop
                          className="h-full w-full rounded-lg"
                          style={{
                            transform:
                              'translateZ(var(--pop,0px)) translateX(var(--px,0px)) translateY(var(--py,0px)) scale(var(--popScale,1))',
                            transition: 'transform 220ms cubic-bezier(.2,.65,.3,1)',
                          }}
                        >
                          <img
                            src={member.image}
                            alt={member.name}
                            className="block w-full h-[80%] object-cover rounded-lg lg:scale-y-[1.05]"
                            // ↑ only stretch image vertically on lg screens
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      </div>
                    </TiltCard>
                  </div>
                </div>

                {/* TEXT */}
                <div className="px-2 pb-4 pt-5 text-center">
                  <NameWithFirstUnderline name={member.name} />
                  <p className="text-[16px] md:text-[18px] text-[#444444] font-medium">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Banner />
      </section>
    </div>
  );
};
