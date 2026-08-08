import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import styles from './BuyerProduct.module.css';

const BuyerProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/buyer/products/${id}`);
        if (!response.ok) throw new Error('Failed to fetch product details');
        const data = await response.json();
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProductDetails();
  }, [id]);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-secondary)' }}>Loading product details...</div>;
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Product not found</h2>
        <Link to="/buyer" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Back to Marketplace</Link>
      </div>
    );
  }

  const handleFindSize = () => {
    navigate('/buyer/find-size', { state: { product_id: product.id } });
  };

  return (
    <div className={styles.container}>
      <Link to="/buyer" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-text-secondary)', textDecoration: 'none', marginBottom: '2rem' }}>
        <ArrowLeft size={16} style={{ marginRight: '8px' }} /> Back to Marketplace
      </Link>
      
      <div style={{ display: 'flex', gap: '4rem', alignItems: 'flex-start' }}>
        {/* LEFT COLUMN: IMAGE */}
        <div className={styles.gallery} style={{ flex: '1', maxWidth: '600px', background: 'var(--color-surface-hover)', borderRadius: '16px', overflow: 'hidden' }}>
          {product.image_path ? (
            <img 
              src={`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/${product.image_path.replace(/\\/g, '/')}`} 
              alt={product.name}
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          ) : (
            <div style={{ height: '600px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)' }}>No Image</div>
          )}
        </div>

        {/* RIGHT COLUMN: DETAILS */}
        <div className={styles.productDetails} style={{ flex: '1', minWidth: '350px' }}>
          <div className={styles.brand} style={{ color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>
            {product.brand}
          </div>
          <h1 className={styles.title} style={{ fontSize: '2.5rem', fontWeight: 700, margin: '0.5rem 0 1rem' }}>
            {product.name}
          </h1>
          <div className={styles.price} style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--color-text)', marginBottom: '2rem' }}>
            ${product.price.toFixed(2)}
          </div>

          <div style={{ padding: '1.5rem', background: 'var(--color-surface-hover)', borderRadius: '12px', border: '1px solid var(--color-primary-light)', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', fontWeight: 600, marginBottom: '0.5rem' }}>
              <Sparkles size={20} /> FitSense AI Engine
            </div>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.95rem', marginBottom: '1rem' }}>
              Not sure which size to buy? Let our AI analyze the garment measurements against your body profile to find the perfect fit.
            </p>
            <button 
              onClick={handleFindSize}
              style={{ width: '100%', padding: '12px', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
            >
              Find My Size <ArrowRight size={16} />
            </button>
          </div>

          <div className={styles.sizeSelector} style={{ marginBottom: '2rem' }}>
            <div className={styles.sizeHeader} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontWeight: 600 }}>Available Sizes</span>
            </div>
            <div className={styles.sizeGrid} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '10px' }}>
              {product.available_sizes && product.available_sizes.length > 0 ? (
                product.available_sizes.map(size => (
                  <button 
                    key={size} 
                    onClick={() => setSelectedSize(size)}
                    style={{ 
                      padding: '12px', 
                      background: selectedSize === size ? 'var(--color-text)' : 'transparent', 
                      color: selectedSize === size ? 'white' : 'var(--color-text)', 
                      border: '1px solid var(--color-border)', 
                      borderRadius: '8px', 
                      fontWeight: 600, 
                      cursor: 'pointer' 
                    }}
                  >
                    {size}
                  </button>
                ))
              ) : (
                <span style={{ color: 'var(--color-text-tertiary)' }}>No sizes listed.</span>
              )}
            </div>
          </div>

          <button 
            disabled={!selectedSize}
            style={{ 
              width: '100%', 
              padding: '16px', 
              background: selectedSize ? 'var(--color-text)' : 'var(--color-surface-hover)', 
              color: selectedSize ? 'white' : 'var(--color-text-tertiary)', 
              border: 'none', 
              borderRadius: '8px', 
              fontWeight: 600, 
              cursor: selectedSize ? 'pointer' : 'not-allowed',
              fontSize: '1.1rem'
            }}
          >
            {selectedSize ? `Add Size ${selectedSize} to Cart` : 'Select a Size'}
          </button>
          
          {product.fabric && product.fabric !== "Not provided" && (
            <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Product Details</h3>
              <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                <strong>Fabric:</strong> {product.fabric}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuyerProduct;
