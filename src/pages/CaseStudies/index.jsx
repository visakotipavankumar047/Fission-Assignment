// src/pages/CaseStudies/index.jsx
import React, { Suspense, lazy, useEffect, useState } from 'react';

// Lazy the heavy/DOM-touchy components
const HeroSection = lazy(() => import('@/components/common/HeroSection'));
const Banner = lazy(() => import('@/components/common/Banner'));

// If you actually use Header here, lazy it too.
// const Header = lazy(() => import('@/components/common/Header'));

const casestudies = `${import.meta.env.BASE_URL}images/casestudies.svg`;
const casemobile = `${import.meta.env.BASE_URL}images/casemobile.svg`;

/** Render children only on client to avoid first-load crashes */
function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

/** Don’t let one component nuke the whole page */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export default function CaseStudies() {
  return (
    <div>
      {/* Optional: Header, if you really need it
      <ClientOnly>
        <Suspense fallback={<div className="h-12" />}>
          <Header />
        </Suspense>
      </ClientOnly>
      */}

      {/* HERO — lazy + client-only so GSAP or window refs don’t crash first load */}
      <section>
        <ClientOnly>
          <ErrorBoundary
            fallback={
              <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-8">
                <div className="h-24 rounded-xl bg-black/5 animate-pulse" />
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-8">
                  <div className="h-24 rounded-xl bg-black/5 animate-pulse" />
                </div>
              }
            >
              <HeroSection
                size="sub"
                offset={24}
                subtitle="Case Studies"
                title={
                  <span className="text-white text-[50px] md:text-[100px]">
                    case study <span className="text-[#A1F480]">heading</span> comes here..
                  </span>
                }
              />
            </Suspense>
          </ErrorBoundary>
        </ClientOnly>
      </section>

      {/* BODY */}
      <section>
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 py-8 font-sans text-gray-900">
          {/* INTRODUCTION */}
          <section className="mb-10">
            <h2 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">Introduction</h2>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              The digital marketing landscape is ever-evolving, driven by rapid advancements in
              technology and changing consumer behaviors. In 2024, marketers must adapt swiftly and
              leverage tools to remain relevant in the competitive digital realm. From AI-driven
              strategies to hyper-personalization, this blog explores the key developments shaping
              the future of digital marketing and the actionable insights to help businesses thrive
              in this dynamic environment.
            </p>
          </section>

          {/* 1. AI-POWERED REVOLUTION */}
          <section className="mb-10">
            <h3 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">
              1. AI-Powered Revolution
            </h3>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              Artificial Intelligence (AI) continues to transform the digital marketing landscape in
              unprecedented ways in 2024. AI is expected to enhance customer targeting, streamline
              campaign creation, and provide more comprehensive data analysis for precise
              decision-making. By automating routine tasks and delivering predictive insights, AI
              allows marketers to focus on creative and strategic endeavors. Businesses leveraging
              AI in their marketing will gain a significant competitive edge in the years ahead.
            </p>
          </section>

          {/* IMAGE SECTION */}
          <section className="mb-10">
            <h3 className="uppercase mb-3 font-anton text-[22px] sm:text-[40px]">
              Maximized Efficiency Through Retargeting and High-Performing Keywords.
            </h3>
            <div className="rounded-xl overflow-hidden shadow-lg">
              {/* Mobile */}
              <img
                src={casemobile}
                alt="Marketing Team (mobile)"
                className="w-full object-cover block sm:hidden"
                loading="lazy"
                width={800}
                height={600}
              />
              {/* Tablet/Laptop */}
              <img
                src={casestudies}
                alt="Marketing Team (desktop)"
                className="w-full object-cover hidden sm:block"
                loading="lazy"
                width={1280}
                height={720}
              />
            </div>
          </section>

          {/* 2. THE RISE OF HYPER-PERSONALIZATION */}
          <section className="mb-10">
            <h3 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">
              2. The Rise of Hyper-Personalization
            </h3>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              In an online ecosystem oversaturated with content, personalization has become a key
              differentiator. Hyper-personalization goes beyond addressing customers by name,
              providing individualized recommendations and interactive experiences based on
              real-time behavior. By leveraging browsing history and location-based targeting,
              brands can foster stronger emotional connections and drive customer loyalty.
            </p>
          </section>

          {/* 3. THE GROWTH OF VOICE AND VISUAL SEARCH */}
          <section className="mb-10">
            <h3 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">
              3. The Growth of Voice and Visual Search
            </h3>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              As technology evolves, voice and visual search capabilities are reshaping how users
              find and interact with content. Marketers must optimize for conversational keywords
              and image recognition algorithms to capture this growing audience.
            </p>
          </section>

          {/* 4. INTERACTIVE AND IMMERSIVE CONTENT */}
          <section className="mb-10">
            <h3 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">
              4. Interactive and Immersive Content
            </h3>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              Static content is no longer enough to keep audiences engaged. In the fast-paced
              digital world of 2024, interactive and immersive content formats—such as gamification,
              augmented reality (AR), and virtual reality (VR)—are dominating brand engagement
              strategies.
            </p>
          </section>

          {/* 5. SUSTAINABILITY AND ETHICAL MARKETING */}
          <section>
            <h3 className="uppercase mb-3 font-anton text-[26px] sm:text-[40px]">
              5. Sustainability and Ethical Marketing
            </h3>
            <p className="font-dm-sans text-[#6D7769] text-[16px] sm:text-[25px] leading-relaxed">
              Modern consumers increasingly base their purchasing decisions on ethical values,
              making sustainability and ethics critical to brand perception. Companies that
              transparently communicate their corporate responsibility efforts are building trust
              and long-term loyalty.
            </p>
          </section>
        </div>
      </section>

      {/* BANNER — lazy + client-only as well */}
      <section>
        <ClientOnly>
          <ErrorBoundary fallback={<div className="h-24" />}>
            <Suspense fallback={<div className="h-24" />}>
              <Banner />
            </Suspense>
          </ErrorBoundary>
        </ClientOnly>
      </section>
    </div>
  );
}
