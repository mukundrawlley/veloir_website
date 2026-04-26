import React, { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import './HeroSection.css';
import heroVideo from '../assets/hero.mp4';
import ScrollReveal from './ScrollReveal';

gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);

  useGSAP(() => {
    // Parallax effect: slow translation down and subtle scale up on scroll
    gsap.to(videoRef.current, {
      yPercent: 30, // Move down at 30% speed of scroll
      scale: 1.1, // Subtle zoom in
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Darken overlay slightly as we scroll down to prioritize next section
    gsap.to(overlayRef.current, {
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      ease: 'none',
      scrollTrigger: {
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });
  }, { scope: containerRef });

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      if (videoRef.current.currentTime >= videoRef.current.duration - 1.75) {
        videoRef.current.pause();
      }
    }
  };

  return (
    <section ref={containerRef} className="hero-section" data-fluid-disabled="true" data-fluid-theme="dark">
      <div className="hero-video-container">
        <video
          ref={videoRef}
          src={heroVideo}
          className="hero-video"
          autoPlay
          muted
          playsInline
          onTimeUpdate={handleTimeUpdate}
        />
        <div ref={overlayRef} className="hero-overlay"></div>
      </div>

      <div className="hero-content">
        <ScrollReveal>
          <h1 className="hero-title text-gold" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)' }}>THIS IS NOT NORMAL CHOCOLATE</h1>
        </ScrollReveal>

        <ScrollReveal className="delay-1">
          <p className="hero-subtitle">It's a taste of luxury</p>
        </ScrollReveal>

        <ScrollReveal className="delay-2">
          <a href="#products" className="btn btn-primary" style={{ marginTop: '1rem' }}>Taste The Difference</a>
        </ScrollReveal>
      </div>

      <div className="scroll-indicator">
        <span>Scroll</span>
        <div className="scroll-line"></div>
      </div>
    </section>
  );
};

export default HeroSection;
