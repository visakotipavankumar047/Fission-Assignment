import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { Banner } from '@/components/common/Banner';
import HeroSection from '@/components/common/HeroSection';
import Button from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy-load anything DOM-hungry
const TestimonialsSection = lazy(() => import('@/components/common/Testimonal'));

const sevicetwo = `${import.meta.env.BASE_URL}images/service_1.png`;
const sevicethree = `${import.meta.env.BASE_URL}images/service_2.png`;

/* ---------- ClientOnly & ErrorBoundary ---------- */
function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <>{children}</>;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    // Optional: log error
    // console.error('Testimonials crash:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

/* --- Reusable pill CTA that matches Figma (330x46 + 30x30 arrow) --- */
function PillCTA() {
  return (
    <Button
      variant="primary"
      size="medium"
      arrowColor="#fff"
      className="bg-white text-black px-[10px] sm:px-[35px] md:px-[50px] py-[4px] sm:py-[6px] md:py-[8px] rounded-[22px]"
    >
      Request a Free Consultation
    </Button>
  );
}

const Services = () => {
  const coreServices = [
    {
      title: 'Software Development',
      desc: 'Build custom software and applications tailored to your requirements.',
    },
    {
      title: 'IT Consulting & Strategy',
      desc: 'Align technology with business goals through expert advice and roadmaps.',
    },
    {
      title: 'IT Staff Augmentation',
      desc: 'Quickly scale your team with our vetted IT professionals and specialists.',
    },
    {
      title: 'DevOps & Automation',
      desc: 'Streamline development pipelines and operations with CI/CD, automation, and best practices.',
    },
    {
      title: 'Cybersecurity Services',
      desc: 'Protect systems and data with robust security assessments, implementations, and monitoring.',
    },
    {
      title: 'Cloud Services',
      desc: 'Enable scalability and flexibility with cloud migration, management, and optimization.',
    },
    {
      title: 'IT Support & Help Desk',
      desc: 'Ensure business continuity with 24/7 support, troubleshooting, and maintenance.',
    },
    {
      title: 'Data Services',
      desc: 'Leverage data analytics, warehousing, and management to unlock insights and drive decisions.',
    },
    {
      title: 'Networking & Infrastructure',
      desc: 'Design and manage reliable IT infrastructure and networks for peak performance.',
    },
  ];

  const itServices = [
    {
      title: 'AI & MACHINE LEARNING',
      desc: 'Implement AI/ML solutions for automation, insights, and intelligent systems.',
    },
    {
      title: 'IOT SETUP & MANAGEMENT',
      desc: 'Deploy and manage IoT devices, connectivity, and analytics.',
    },
    {
      title: 'RPA (ROBOTIC PROCESS AUTOMATION)',
      desc: 'Automate repetitive tasks and processes using RPA tools.',
    },
    {
      title: 'BLOCKCHAIN & SMART CONTRACTS',
      desc: 'Build secure blockchain solutions and smart contract systems.',
    },
  ];

  const designServices = [
    {
      title: 'UI/UX DESIGN',
      desc: 'Craft intuitive user interfaces and experiences that delight customers.',
    },
    {
      title: 'PRODUCT DESIGN',
      desc: 'Create functional, market-ready product designs that engage users.',
    },
    {
      title: 'BRANDING & VISUAL DESIGN',
      desc: 'Develop a strong visual identity for your business.',
    },
    {
      title: 'DESIGN SYSTEMS & PROTOTYPING',
      desc: 'Standardize design with reusable systems and rapid prototypes.',
    },
  ];

  const [activeIT, setActiveIT] = useState(null);
  const [activeDesign, setActiveDesign] = useState(null);

  // hero underline (not strictly required, safe to keep)
  const underlineRef = useRef(null);
  const [underlineInView, setUnderlineInView] = useState(false);
  useEffect(() => {
    const el = underlineRef.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setUnderlineInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setUnderlineInView(true),
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // ---------- Reusable Accordion ----------
  const ServiceList = ({
    services,
    active,
    setActive,
    inactiveBg = 'bg-[rgba(227,227,227,0.30)]',
    activeBg = 'bg-[#A1F480]',
    inactiveText = '#1D1D1D',
    activeText = '#1D1D1D',
  }) => (
    <div className="flex flex-col gap-3">
      {services.map((service, index) => {
        const isActive = active === index;
        return (
          <div
            key={index}
            className={`w-full rounded-[16px] px-5 md:px-6 py-4 md:py-5 transition-all duration-300 cursor-pointer ${
              isActive ? `${activeBg}` : `${inactiveBg}`
            }`}
            onClick={() => setActive(isActive ? null : index)}
          >
            <div className="flex items-center justify-between">
              <h3
                className="font-anton text-[20px] sm:text-[22px] md:text-[24px]"
                style={{ color: isActive ? activeText : inactiveText }}
              >
                {service.title}
              </h3>

              {/* Toggle Button */}
              <span
                aria-hidden
                className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-[20px] font-bold transition-colors duration-300 ${
                  isActive ? 'bg-[#1D1D1D] text-white' : 'bg-[#E3E3E3] text-black'
                }`}
              >
                {isActive ? '−' : '+'}
              </span>
            </div>

            {isActive && service.desc && (
              <p
                className="text-[14px] sm:text-[16px] md:text-[18px] mt-2 font-dm-sans"
                style={{ color: activeText }}
              >
                {service.desc}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
  // -------------------------------------------------------

  return (
    <div>
      <section>
        <HeroSection
          size="sub"
          offset={24}
          subtitle="Our Services"
          title={
            <span className="inline-block relative text-[50px] md:text-[60px] lg:text-[100px]">
              WHAT{' '}
              <span className="relative inline-block align-baseline">
                <span className="relative inline-block">
                  WE DO
                  <img
                    ref={underlineRef}
                    src={`${import.meta.env.BASE_URL}images/scribble-3.svg`}
                    alt=""
                    aria-hidden="true"
                    className="absolute left-0 -bottom-2 w-full h-auto pointer-events-none select-none"
                  />
                </span>
              </span>
            </span>
          }
          description={
            <div className="mt-8 sm:mt-16 md:mt-24 ml-0 sm:ml-6 md:ml-8 max-w-full sm:max-w-[520px] md:max-w-[480px]">
              <p className="leading-relaxed text-global-4 normal-case text-[16px] sm:text-[18px] md:text-[20px]">
                <span className="font-semibold">End-to-End IT Solutions</span>: From advisory consulting to creative design and emerging
                tech, Fission provides a one-stop partnership for all your digital needs.
              </p>

              <div className="mt-5 sm:mt-6 flex justify-start">
                <PillCTA />
              </div>
            </div>
          }
          taglineHighlight="15+ years"
        />
      </section>

      {/* Core IT Services */}
      <section className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 pt-8 sm:pt-12 mt-6 mb-12 sm:mb-16 bg-white">
        <h2
          className="font-anton uppercase mb-6 md:mb-10 tracking-tight text-[44px] leading-[1] md:text-[80px] md:leading-none"
          style={{ color: '#1D1D1D' }}
        >
          CORE IT
          <br className="md:hidden" />
          <span className="md:ml-3">SERVICES</span>
        </h2>

        <MobileCoreServicesCarousel items={coreServices} />

        <div className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10 items-stretch">
          {coreServices.map((service, idx) => (
            <div key={idx} className="h-full">
              <div className="relative h-full rounded-xl border border-black/10 bg-gray-100 hover:bg-[#A1F480] p-5 transition-all duration-300 will-change-transform hover:-translate-y-[2px] hover:shadow-[0_12px_28px_rgba(0,0,0,0.10)] flex flex-col">
                <h3 className="text-lg font-anton uppercase tracking-tight text-black relative inline-block">
                  {service.title}
                  <span className="absolute left-0 -bottom-1 h-[2px] w-6 bg-black" />
                </h3>
                <p className="mt-2 text-sm font-dm-sans leading-relaxed text-[#444444]">
                  {service.desc}
                </p>
                <div className="mt-auto" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Specialized IT Services (dark) */}
      <section className="w-full" style={{ backgroundColor: '#1D1D1D' }}>
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-16 lg:py-24">
          <div className="grid md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr] gap-x-6 sm:gap-x-10 gap-y-10 items-center md:min-h-[560px] md:content-center">
            <div className="flex flex-col md:h-[560px] lg:h-[680px]">
              <h2
                className="font-anton uppercase mb-6 sm:mb-8 tracking-tight text-[40px] sm:text-[56px] md:text-[72px] lg:text-[80px] leading-[0.98] sm:leading-[0.95]"
                style={{ color: '#E3E3E3' }}
              >
                SPECIALIZED
                <br />
                IT SERVICES
              </h2>

              <div className="min-h-0 flex-1 md:max-h-[400px] lg:max-h-[500px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pr-1">
                <div className="w-full max-w-full sm:max-w-[620px]">
                  <ServiceList
                    services={itServices}
                    active={activeIT}
                    setActive={setActiveIT}
                    inactiveBg="bg-[rgba(227,227,227,0.05)]"
                    activeBg="bg-[#A1F480]"
                    inactiveText="#E3E3E3"
                    activeText="#1D1D1D"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-center md:justify-end items-center">
              <div
                className="overflow-hidden rounded-[24px] sm:rounded-[32px]
                           w-[300px] h-[300px]
                           md:w-full md:max-w-[520px] md:h-[360px]
                           lg:max-w-[361px] lg:h-[784px]
                           shadow-[0_12px_30px_rgba(0,0,0,0.20)]"
              >
                <img
                  src={sevicetwo}
                  alt="Service"
                  className="block w-full h-full object-cover object-center"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Design & Experience Services (light) */}
      <section className="w-full bg-white">
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid md:grid-cols-2 gap-x-8 sm:gap-x-12 items-center md:min-h-[560px] md:content-center">
            <div className="order-2 md:order-1 flex justify-center md:justify-start pt-[25px] md:pt-0">
              <div
                className="rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-[0_12px_30px_rgba(0,0,0,0.20)]
                           w-[300px] h-[300px]
                           md:w-full md:max-w=[520px] md:h-[360px]
                           lg:max-w-[361px] lg:h-[784px]"
              >
                <img
                  src={sevicethree}
                  alt="Design Services"
                  loading="lazy"
                  className="block w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="order-1 md:order-2 md:pl-6 lg:pl-8 flex flex-col md:h-[560px] lg:h-[640px]">
              <h2
                className="font-anton uppercase tracking-tight
                           text-[40px] sm:text-[56px] md:text-[72px] lg:text-[76px]
                           leading-[0.98] sm:leading-[0.95] mb-6 sm:mb-8
                           md:-ml-[40px] lg:-ml-[120px]"
                style={{ color: '#1D1D1D' }}
              >
                DESIGN & EXPERIENCE
                <br />
                SERVICES
              </h2>

              <div className="min-h-0 flex-1 overflow-visible pr-1 md:-ml-[40px] lg:-ml-[120px]">
                <div className="w-full">
                  <ServiceList
                    services={designServices}
                    active={activeDesign}
                    setActive={setActiveDesign}
                    inactiveBg="bg-[rgba(227,227,227,0.30)]"
                    activeBg="bg-[#A1F480]"
                    inactiveText="#1D1D1D"
                    activeText="#1D1D1D"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials (lazy, client-only, safe fallback) */}
      <section className="w-full bg-global-10 relative pt-10 sm:pt-12 pb-16 sm:pb-20">
        <div className=" ">
          <ClientOnly>
            <ErrorBoundary fallback={<div className="h-40 rounded-xl bg-black/5 animate-pulse" />}>
              <Suspense fallback={<div className="h-40 rounded-xl bg-black/5 animate-pulse" />}>
                <TestimonialsSection />
              </Suspense>
            </ErrorBoundary>
          </ClientOnly>
        </div>
      </section>

      <Banner />
    </div>
  );
};

export default Services;

/* ------------------------------------------------------------------ */
/* MOBILE CORE SERVICES: 3 CARDS/PAGE, STICKY VISIBLE ARROWS          */
/* ------------------------------------------------------------------ */
function MobileCoreServicesCarousel({ items }) {
  const pages = [];
  for (let i = 0; i < items.length; i += 3) pages.push(items.slice(i, i + 3));

  const [[page, direction], setPage] = useState([0, 0]);
  const [activeCard, setActiveCard] = useState(null);

  const prev = () => {
    if (page > 0) {
      setPage([page - 1, -1]);
    }
  };
  const next = () => {
    if (page < pages.length - 1) {
      setPage([page + 1, 1]);
    }
  };

  useEffect(() => {
    setActiveCard(null);
  }, [page]);

  if (pages.length === 0) return null;

  const pageVariants = {
    hidden: {
      opacity: 0,
    },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        staggerDirection: 1,
      },
    },
    exit: {
      opacity: 0,
      transition: {
        staggerChildren: 0.15,
        staggerDirection: -1,
      },
    },
  };

  const cardVariants = {
    // Defines where new cards START their animation.
    hidden: (direction) => ({
      opacity: 0,
      // On NEXT (direction > 0), START from the LEFT (-50).
      // On PREV (direction < 0), START from the RIGHT (+50).
      x: direction > 0 ? -50 : 50,
    }),
    // The final state for all cards.
    visible: {
      opacity: 1,
      x: 0,
      transition: { type: 'spring', stiffness: 260, damping: 25 },
    },
    // Defines where old cards GO to disappear.
    exit: (direction) => ({
      opacity: 0,
      // On NEXT (direction > 0), GO to the LEFT (-50).
      // On PREV (direction < 0), GO to the RIGHT (+50).
      x: direction < 0 ? 50 : -50,
      transition: {
        duration: 0.3,
      },
    }),
  };

  return (
    <div className="md:hidden relative">
      <div className="relative min-h-[560px] pb-16 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={page}
            custom={direction}
            variants={pageVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute top-0 left-0 w-full space-y-4"
          >
            {pages[page].map((s, i) => (
              <motion.div key={`${s.title}-${i}`} variants={cardVariants}>
                <div
                  onClick={() => setActiveCard(`${page}-${i}`)}
                  className={`rounded-[20px] p-5 shadow-[0_10px_24px_rgba(0,0,0,0.08)] border cursor-pointer ${
                    activeCard === `${page}-${i}`
                      ? 'bg-[#A1F480] border-transparent'
                      : 'bg-[#E7E7E7] border-black/10'
                  }`}
                >
                  <h3 className="font-anton text-[22px] leading-tight uppercase text-black">
                    {s.title}
                  </h3>
                  <span className="block h-[3px] w-[22px] bg-black mt-2 mb-3" />
                  <p className="text-[14px] italic font-dm-sans text-[#1D1D1D]/80">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="sticky bottom-4 z-50 flex w-full items-center justify-center gap-4 pointer-events-none">
        <button
          onClick={prev}
          aria-label="Previous"
          className={`pointer-events-auto w-12 h-12 rounded-full bg-[#1D1D1D] flex items-center justify-center shadow-md active:scale-95 transition ${
            page === 0 ? 'opacity-40 pointer-events-none' : ''
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 6L9 12L15 18"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          onClick={next}
          aria-label="Next"
          className={`pointer-events-auto w-12 h-12 rounded-full bg-[#1D1D1D] flex items-center justify-center shadow-md active:scale-95 transition ${
            page === pages.length - 1 ? 'opacity-40 pointer-events-none' : ''
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 6L15 12L9 18"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
