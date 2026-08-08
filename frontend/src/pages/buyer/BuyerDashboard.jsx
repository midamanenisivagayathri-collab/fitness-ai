/*
 * ARCHITECTURE DOCUMENTATION
 * FitSense AI follows a data-grounded architecture.
 * The frontend does not generate AI results or hallucinate fake data.
 * Actual datasets and trained models are processed by the backend.
 * The backend produces validated predictions.
 * The explainability layer converts model inputs/results into understandable reasons.
 * The frontend displays those results.
 * This prevents hallucinated recommendations and makes the system easier to audit.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Store, ArrowRight, Star } from 'lucide-react';
import styles from './BuyerDashboard.module.css';

const BuyerDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/buyer/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  return (
    <div className={styles.dashboard}>
      {/* 1. HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroBadge}>FitSense AI Core v1.0</div>
        <h1 className={styles.title}>Your AI-Powered Personal Fit Assistant</h1>
        <p className={styles.subtitle}>
          Browse our marketplace. Find your perfect size with 99% accuracy across all brands.
        </p>
        <div className={styles.ctaGroup}>
          <Link to="/buyer/profile" className={styles.primaryCta}>
            Setup My Size Profile
          </Link>
        </div>
      </section>

      {/* 2. MARKETPLACE SECTION */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Shop the Collection</h2>
          <p className={styles.sectionSubtitle}>
            These products have been analyzed by FitSense Garment Vision and are ready for size recommendations.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-secondary)' }}>
            No products available yet. Have a seller upload some!
          </div>
        ) : (
          <div className={styles.productGrid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem', padding: '1rem' }}>
            {products.map(product => (
              <Link to={`/buyer/product/${product.id}`} key={product.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className={styles.productCard} style={{ background: 'var(--color-surface)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-4px)' } }}>
                  <div style={{ height: '300px', width: '100%', background: 'var(--color-surface-hover)', overflow: 'hidden' }}>
                    {product.image_path ? (
                      <img 
                        src={`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/${product.image_path.replace(/\\/g, '/')}`} 
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)' }}>No Image</div>
                    )}
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginBottom: '0.5rem', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{product.brand}</div>
                    <h3 style={{ fontSize: '1.125rem', marginBottom: '0.75rem', fontWeight: 600 }}>{product.name}</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary)' }}>${product.price.toFixed(2)}</span>
                      <span style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: 'var(--color-success)', background: 'var(--color-success-light)', padding: '4px 10px', borderRadius: '12px' }}>
                        <Star size={14} style={{ marginRight: '4px' }}/> Fit Enabled
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default BuyerDashboard;
