import React from 'react';
import './CTASection.css';
import ScrollReveal from './ScrollReveal';

const CTASection = () => {
  return (
    <section className="cta-section" data-fluid-theme="dark">
      <div className="container cta-container">
        <ScrollReveal>
          <h2 className="cta-heading">Experience Velour</h2>
        </ScrollReveal>
        
        <ScrollReveal className="delay-1">
          <p className="cta-text">Join our private list to receive exclusive early access to limited seasonal releases and artisan collections.</p>
        </ScrollReveal>

        <ScrollReveal className="delay-2">
          <form className="cta-form" onSubmit={(e) => e.preventDefault()}>
            <input 
              type="email" 
              className="cta-input" 
              placeholder="Enter your email address" 
              required 
            />
            <button type="submit" className="cta-btn">Subscribe</button>
          </form>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default CTASection;
