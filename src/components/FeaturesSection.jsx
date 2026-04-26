import React from 'react';
import './FeaturesSection.css';
import ScrollReveal from './ScrollReveal';

const features = [
  {
    title: "Handcrafted Process",
    desc: "Exclusively personal, small-batch artisan production where each piece is molded, painted, and finished by hand."
  },
  {
    title: "Curated Recipes",
    desc: "Every flavor is intimately developed in a home kitchen, blending nostalgic memories with sophisticated culinary finesse."
  },
  {
    title: "Pure Indulgence",
    desc: "No artificial ingredients, just the pure, unadulterated essence of fine chocolatiering."
  }
];

const FeaturesSection = () => {
  return (
    <section className="features-section section-padding" data-fluid-theme="dark">
      <div className="container">
        <ScrollReveal>
          <h2 className="story-heading" style={{color: 'var(--color-text-light)'}}>The Pillars of Perfection</h2>
        </ScrollReveal>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <ScrollReveal key={index} className={`delay-${index}`}>
              <div className="feature-item">
                <div className="feature-animated-icon">
                  <div className="spin-wrapper">
                    <div className="morph-ring"></div>
                    <span className="center-diamond">✦</span>
                  </div>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
