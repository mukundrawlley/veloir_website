import React from 'react';
import './ProductShowcase.css';
import ScrollReveal from './ScrollReveal';

const products = [
  { id: 1, name: "Silk Crème", image: "/images/product-1.png" },
  { id: 2, name: "Midnight Cocoa", image: "/images/product-2.png" },
  { id: 3, name: "Nutty Bites", image: "/images/product-3.png" },
  { id: 4, name: "Signature Collection", image: "/images/product-4.png" },
  { id: 5, name: "Zero Guilt Reserve", image: "/images/product-5.png" },
  { id: 6, name: "Milky Ivory", image: "/images/product-6.png" }
];

const ProductShowcase = () => {
  return (
    <section className="products-section section-padding" id="products" data-fluid-theme="light">
      <div className="container">
        <ScrollReveal>
          <div className="products-header">
            <h2 className="story-heading">Masterpieces</h2>
            <p className="story-text" style={{margin: '0 auto'}}>Curated collections for the discerning palate.</p>
          </div>
        </ScrollReveal>
        
        <div className="products-grid">
          {products.map((product, index) => (
            <ScrollReveal key={product.id} className={`delay-${index}`}>
              <div className="product-card">
                <div className="product-image-container">
                  <img src={product.image} alt={product.name} className="product-image" />
                </div>
                <div className="product-info">
                  <h3 className="product-name" style={{ textAlign: "center" }}>{product.name}</h3>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal className="delay-1">
          <div className="products-footer">
            <p className="premium-note">Each curated box presents eight masterfully crafted artisan bites.</p>
            <p className="premium-price">Experiences begin at ₹180</p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ProductShowcase;
