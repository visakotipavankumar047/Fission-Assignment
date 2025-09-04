import React from 'react';
import StoriesHeader from './StoriesHeader';
import StoriesCards from './StoriesCards';

export const Stories = () => {
  return (
    <section className="w-full bg-global-9 relative">
      <div className="w-full max-w-[1102px] mx-auto px-8 sm:px-6 lg:px-8">
        <div className="py-8 sm:py-12 md:py-20">
          <div className="flex flex-col items-center">
            <StoriesHeader />
            <div className="lg:ml-[4%]">
              <StoriesCards />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
