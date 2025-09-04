// src/pages/Home/index.jsx
import React from 'react';
import TestimonialsSection from '@/components/common/Testimonal'; // default export
import { Banner } from '@/components/common/Banner';
import ServicesSection from '@/components/common/ServicesSection';
import { Companies } from '@/components/Landing_Components/Companies';
import { Industry } from '@/components/Landing_Components/Industryserve';
import { Process } from '@/components/Landing_Components/Process';
import { Stories } from '@/components/Landing_Components/Stories';
import GreenSplash from '@/components/common/GreenSplash';
import HeroSection from '@/components/common/HeroSection';

const Home = () => {
  const base = import.meta.env.BASE_URL || '/';

  return (
    <div>
      {/* Fullscreen scroll-to-reveal splash (Home only) */}
      <GreenSplash />

      {/* Hero Section */}
      <section>
        <HeroSection
          subtitle="A Powerful Value Proposition"
          title="Empowering Your Business Through Reliable IT innovation"
          underlineImage={`${base}images/img_vector_4.svg`}
          description="From IT consulting to cutting-edge development, we leverage technology to fuel your growth and efficiency."
          buttonText="Request a Free Consultation"
          leftImage={`${base}images/img_mask_group.png`}
          rightImage={`${base}images/img_mask_group.png`}
          taglineText="Delivering excellence in IT services for 15+ years"
          taglineHighlight="15+ years"
          inlineUnderlineTarget="IT innovation"
        />
      </section>

      {/* Trusted Companies Section */}
      <Companies />

      {/* What We Do Section */}
      <section>
        <ServicesSection
          sectionLabel="Our Services"
          sectionTitle="What We Do"
          sectionDescription="End-to-End IT Solutions: From advisory consulting to creative design and emerging tech, Fission provides a one-stop partnership for all your digital needs."
          boxes={[
            {
              title: 'Core IT Services ',
              icon: `${import.meta.env.BASE_URL}images/img_code.svg`,
              bgColor: 'bg-global-4',
              height: 'md:h-[320px]  h-[30%px]',
              layoutClass: 'lg:w-[36%] lg:mt-[80px]',
            },
            {
              title: 'Specialized IT Services',
              icon: `${import.meta.env.BASE_URL}images/img_artificial_intelligence.svg`,
              bgColor: 'bg-global-3',
              textColor: 'text-white',
              height: 'md:h-[320px] h:[70px] ',
              layoutClass: 'sm:w-[350px] h-[300px]',
            },
            {
              title: 'Design  Experience Service',
              icon: `${import.meta.env.BASE_URL}images/img_ui_design.svg`,
              bgColor: 'bg-global-8',
              height: 'lg:h-[365px] md:h-[300px] h-[100%]',
              layoutClass: 'sm:w-[350px] lg:mt-[20px] h-[350px]',
            },
          ]}
        />
      </section>

      {/* Industries We Serve Section */}
      <Industry />

      {/* Our Approach & Process Section */}
      <Process />

      {/* Success Stories Section */}
      <Stories />

      <section className="w-full bg-global-10 relative">
        <TestimonialsSection />
      </section>

      <Banner />
    </div>
  );
};

export default Home;
