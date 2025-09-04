import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import Header from '@components/common/Header';
import { Footer } from '@components/common/Footer';

// Import page components
import HomePage from './pages/Home';
import LoadingPage from './pages/Loading_Page';
import  CaseStudies  from './pages/CaseStudies';
import { Testimonials } from './pages/Testimonial';
import { Teams } from './pages/Team';
import { Contactus } from './pages/Contact';
import Services from './pages/Services';
import About from './pages/About';

const AppRoutes = () => {
  return (
    <Router basename={import.meta.env.BASE_URL || '/new'}>
      <Header />
      <main id="app-main" className="pt-[var(--header-h,72px)] ">
        <Routes>
          <Route path="/" element={<LoadingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/casestudies" element={<CaseStudies />} />
          <Route path="/testimonial" element={<Testimonials />} />
          <Route path="/team" element={<Teams />} />
          <Route path="/contact" element={<Contactus />} />
          <Route path="/service" element={<Services />} />
        </Routes>
      </main>
      <Footer />
    </Router>
  );
};

export default AppRoutes;
