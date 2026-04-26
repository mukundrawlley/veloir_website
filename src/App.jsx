import React from 'react';
import HeroSection from './components/HeroSection';
import BrandStorySection from './components/BrandStorySection';
import FeaturesSection from './components/FeaturesSection';
import ProductShowcase from './components/ProductShowcase';
import CTASection from './components/CTASection';
import Footer from './components/Footer';
import ChocoFluid from './components/ChocoFluid';

function App() {
  return (
    <>
      <ChocoFluid />
      <HeroSection />
      <BrandStorySection />
      <FeaturesSection />
      <ProductShowcase />
      <CTASection />
      <Footer />
    </>
  );
}

export default App;
