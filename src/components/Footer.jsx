import React from 'react';
import './Footer.css';
import ScrollReveal from './ScrollReveal';

const Footer = () => {
  return (
    <footer className="footer-section" data-fluid-theme="dark">
      <div className="container">
        <ScrollReveal>
          <a href="#" className="footer-logo">Velour</a>
        </ScrollReveal>

        <ScrollReveal className="delay-1">
          <ul className="footer-nav">
            <li><a href="#story" className="footer-link">Our Story</a></li>
            <li><a href="#products" className="footer-link">Collections</a></li>
            <li><a href="#" className="footer-link">Gifting</a></li>
            <li><a href="#" className="footer-link">Contact</a></li>
          </ul>
        </ScrollReveal>

        <ScrollReveal className="delay-2">
          <div className="footer-social">
            <a href="#" className="social-icon">In</a>
            <a href="#" className="social-icon">Fb</a>
            <a href="#" className="social-icon">Tw</a>
          </div>
        </ScrollReveal>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Velour Chocolatier. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
