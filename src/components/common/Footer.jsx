import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = (props) => {
  return (
    <footer className="w-full bg-global-2">
      <div className="w-full max-w-[1102px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-[27px] md:py-[54px]">
          <div className="flex flex-col font-dm-sans items-center gap-[29px] md:gap-[58px]">
            {/* Navigation Links */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-[16px] sm:gap-[4px] w-full max-w-[460px]">
              {/* About Us */}
              <div className="flex flex-col items-center sm:flex-row sm:items-center gap-[6px] md:gap-[12px]">
                <Link to="/about" className="w-full text-center sm:w-auto">
                  <span className="block text-[16px] sm:text-[18px] md:text-[20px] font-light text-global-10">
                    About Us
                  </span>
                </Link>
                {/* small green line only on mobile */}
                <div className="block sm:hidden w-4 h-[2px] bg-[#A1F480] mt-1"></div>
                {/* divider only on desktop row */}
                <div className="hidden sm:block w-[1px] h-[14px] bg-global-5"></div>
              </div>

              {/* Services */}
              <div className="flex flex-col items-center sm:flex-row sm:items-center gap-[6px] md:gap-[12px]">
                <Link to="/service" className="w-full text-center sm:w-auto">
                  <span className="block text-[16px] sm:text-[18px] md:text-[20px] font-light text-global-10">
                    Services
                  </span>
                </Link>
                <div className="block sm:hidden w-4 h-[2px] bg-[#A1F480] mt-1"></div>
                <div className="hidden sm:block w-[1px] h-[14px] bg-global-5"></div>
              </div>

              {/* Industries */}
              <div className="flex flex-col items-center sm:flex-row sm:items-center gap-[6px] md:gap-[12px]">
                <Link to="#" className="w-full text-center sm:w-auto">
                  <span className="block text-[16px] sm:text-[18px] md:text-[20px] font-light text-global-10">
                    Industries
                  </span>
                </Link>
                <div className="block sm:hidden w-4 h-[2px] bg-[#A1F480] mt-1"></div>
                <div className="hidden sm:block w-[1px] h-[14px] bg-global-5"></div>
              </div>

              {/* Case Studies */}
              <div className="flex flex-col items-center sm:flex-row sm:items-center gap-[6px] md:gap-[12px]">
                <Link to="/casestudies" className="w-full text-center sm:w-auto">
                  <span className="block text-[16px] sm:text-[18px] md:text-[20px] font-light text-global-10">
                    Case Studies
                  </span>
                </Link>
                <div className="block sm:hidden w-4 h-[2px] bg-[#A1F480] mt-1"></div>
              </div>
            </div>

            {/* Company Info */}
            <div className="flex flex-col items-center font-anton gap-[9px] md:gap-[18px] w-full max-w-[690px]">
              <h3 className="text-[20px] sm:text-[18px] md:text-[20px] font-anton font-normal text-center text-global-7">
                <span className="text-[#A1F480] mr-2">Your Partner</span>
                in Reliable IT Innovation
              </h3>

              {/* Logo Strip */}
              <div className="w-full ml-2 flex items-center justify-center">
                <img
                  src={`${import.meta.env.BASE_URL}images/fission-letters-footer.svg`}
                  alt="Fission wordmark"
                  className="w-full h-[63px] sm:h-[95px] md:h-[132px] object-contain"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Footer Bottom */}
            <div className="flex flex-col sm:flex-row justify-center items-center gap-[10px] sm:gap-0 w-full">
              <span className="text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans font-normal text-center text-global-4">
                Copyright © 2025 Fission. All rights reserved.
              </span>

              <div className="flex items-center gap-[10px] md:gap-[20px] sm:ml-auto">
                <span className="text-[14px] sm:text-[16px] md:text-[18px] font-dm-sans font-normal text-center text-global-4">
                  @fission.it
                </span>
                <img
                  src={`${import.meta.env.BASE_URL}images/img_facebook.svg`}
                  alt="Facebook"
                  className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] cursor-pointer hover:opacity-70 transition-opacity"
                />
                <img
                  src={`${import.meta.env.BASE_URL}images/img_twitter_alt_circle.svg`}
                  alt="Twitter"
                  className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] cursor-pointer hover:opacity-70 transition-opacity"
                />
                <img
                  src={`${import.meta.env.BASE_URL}images/img_group_27.svg`}
                  alt="Instagram"
                  className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] cursor-pointer hover:opacity-70 transition-opacity"
                />
                <img
                  src={`${import.meta.env.BASE_URL}images/img_linkedin_1.svg`}
                  alt="LinkedIn"
                  className="w-[16px] h-[16px] md:w-[20px] md:h-[20px] cursor-pointer hover:opacity-70 transition-opacity"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
