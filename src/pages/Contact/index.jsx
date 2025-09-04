import { Banner } from '@/components/common/Banner';
import HeroSection from '@/components/common/HeroSection';
import ServicesSection from '@/components/common/ServicesSection';
import TestimonialsSection from '@/components/common/Testimonal';
import Button from '@/components/ui/Button';
import React from 'react';

export const Contactus = (props) => {
  return (
    <div>
      <section>
        <HeroSection
          size="sub"
          offset={24}
          subtitle="Contact Us"
          title={
            <span>
              Let’s{' '}
              <span className="relative inline-block align-baseline">
                connect
                <img
                  src={`${import.meta.env.BASE_URL}images/scribble-4.svg`}
                  alt=""
                  aria-hidden="true"
                  className="absolute left-0 -bottom-2 w-full h-auto pointer-events-none select-none"
                />
              </span>
            </span>
          }
          description={
            <div className="mt-8 sm:mt-16 md:mt-24 ml-0 sm:ml-6 md:ml-8 max-w-full sm:max-w-[300px] md:max-w-[540px]">
              <p className="leading-relaxed text-global-4 normal-case text-[16px] sm:text-[18px] md:text-[20px]">
                Let’s discuss how our experts can solve your IT challenges and drive your business forward.
              </p>
            </div>
          }
        />
      </section>

      <section>
        <ServicesSection
          boxes={[
            {
              title: 'email us',
              icon: `${import.meta.env.BASE_URL}images/email.svg`,
              bgColor: 'bg-global-4',
              description: 'info@fission.it',
              height: 'md:h-[300px]  h-[30%px]',
              layoutClass: 'lg:w-[36%] lg:mt-[80px]',
            },
            {
              title: 'Visit our office',
              icon: `${import.meta.env.BASE_URL}images/map.svg`,
              bgColor: 'bg-global-3',
              textColor: 'text-white',
              description:
                'India Nasuja building H. No. 1 - 89 / G / 36, Plot No. 36 Shilpi Valley, Madhapur, Hyderabad - 500081.',
              revealContent:
                'India\nNasuja Building\nH. No. 1 - 89 / G / 36\nPlot No. 36, Shilpi Valley\nMadhapur, Hyderabad - 500081',
              height: 'lg:h-[370px] md:h-[300px] h-[100%]',
              layoutClass: 'sm:w-[350px]',
            },

            {
              title: 'call us',
              icon: `${import.meta.env.BASE_URL}images/call.svg`,
              bgColor: 'bg-global-8',
              description: '+91-98765432',
              height: 'md:h-[300px] h-[100px]',
              layoutClass: 'sm:w-[350px] lg:mt-[20px]',
            },
          ]}
        />
      </section>

      <section className="bg-black">
        <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-8 lg:px-8 py-12 sm:py-16 md:py-24">
          {/* Heading */}
          <h2 className="text-white font-anton text-[40px] sm:text-[50px] md:text-[80px] leading-tight uppercase mb-8 sm:mb-12 md:mb-16">
            Get in Touch
          </h2>

          {/* Form */}
          <form className="space-y-8 sm:space-y-10 md:space-y-12">
            {/* Row 1 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 sm:gap-y-8 gap-x-6 sm:gap-x-8">
              <input
                type="text"
                placeholder="FULL NAME"
                className="bg-transparent border-b border-gray-500 text-white placeholder-gray-400 py-3 md:py-4 focus:outline-none"
              />
              <input
                type="email"
                placeholder="EMAIL"
                className="bg-transparent border-b border-gray-500 text-white placeholder-gray-400 py-3 md:py-4 focus:outline-none"
              />
            </div>

            {/* Row 2 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 sm:gap-y-8 gap-x-6 sm:gap-x-8">
              <input
                type="text"
                placeholder="PHONE NUMBER"
                className="bg-transparent border-b border-gray-500 text-white placeholder-gray-400 py-3 md:py-4 focus:outline-none"
              />
              <input
                type="text"
                placeholder="SUBJECT"
                className="bg-transparent border-b border-gray-500 text-white placeholder-gray-400 py-3 md:py-4 focus:outline-none"
              />
            </div>

            {/* Message */}
            <textarea
              placeholder="WRITE YOUR MESSAGE HERE..."
              rows="5"
              className="w-full bg-transparent border-b border-gray-500 text-white placeholder-gray-400 py-3 md:py-4 focus:outline-none"
            />

            {/* Button */}
            <div className="pt-2 sm:pt-4">
              <Button
                variant="primary"
                size="medium"
                arrowColor="#fff" // white arrow glyph
                className="bg-black text-white border border-white 
             px-[10px] sm:px-[35px] md:px-[50px] 
             py-[4px] sm:py-[6px] md:py-[8px] 
             rounded-[22px]"
              >
                Send Message
              </Button>
            </div>
          </form>
        </div>
      </section>

      <section>
        <TestimonialsSection />
      </section>
      <section>
        <Banner />
      </section>
    </div>
  );
};
