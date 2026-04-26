import React from 'react';
import './BrandStorySection.css';
import ScrollReveal from './ScrollReveal';

const BrandStorySection = () => {
  return (
    <section className="story-section section-padding" id="story" data-fluid-theme="light">
      <div className="container story-container">
        <ScrollReveal>
          <img src="/images/story-v2.png" alt="Artisan Cacao Story" className="story-image" />
        </ScrollReveal>
        
        <div className="story-content">
          <ScrollReveal className="delay-1">
            <h2 className="story-heading">Heritage & Craft</h2>
          </ScrollReveal>
          <ScrollReveal className="delay-2">
            <p className="story-text">
              Born from a quiet devotion to genuine artistry, Velour Chocolatier redefines the elegance of homemade confections. Every piece is intimately crafted by hand within our personal kitchen, ensuring absolute perfection before it leaves our doors.
            </p>
            <p className="story-text">
              We trade industrial machinery for patience, blending nostalgic homemade traditions with refined, sophisticated flavor profiles. Every meticulously sculpted morsel is a deeply personal invitation into a world of pure, unhurried indulgence.
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default BrandStorySection;
