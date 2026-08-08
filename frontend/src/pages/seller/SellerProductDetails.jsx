import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle2 } from 'lucide-react';
import styles from './SKUManagement.module.css';

const SellerProductDetails = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/seller/products/${id}`);
        if (!res.ok) throw new Error('Product not found or failed to load');
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  if (loading) return <div style={{ padding: '2rem' }}>Loading product details...</div>;
  if (error) return <div style={{ padding: '2rem', color: 'var(--color-warning)' }}>{error}</div>;
  if (!product) return <div style={{ padding: '2rem' }}>No product found.</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <Link to="/seller/skus" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--color-primary)', textDecoration: 'none', marginBottom: '2rem' }}>
        <ArrowLeft size={20} /> Back to Products
      </Link>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', marginBottom: '2rem' }}>
        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h2 style={{ marginBottom: '1rem', color: 'var(--color-secondary)' }}>Product Information</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Product Name</span>
              <div style={{ fontWeight: '600' }}>{product.name}</div>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>SKU</span>
              <div>{product.sku}</div>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Category</span>
              <div>{product.category}</div>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Brand</span>
              <div>{product.brand || 'Not provided'}</div>
            </div>
            <div>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>Fabric Composition</span>
              <div>{product.fabric}</div>
            </div>
          </div>
        </div>

        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h2 style={{ marginBottom: '1rem', color: 'var(--color-secondary)' }}>FitSense Size Chart</h2>
          {product.size_charts && product.size_charts.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'var(--color-bg-base)' }}>
                  <tr>
                    <th style={{ padding: '12px' }}>Size</th>
                    <th style={{ padding: '12px' }}>Chest (cm)</th>
                    <th style={{ padding: '12px' }}>Waist (cm)</th>
                    <th style={{ padding: '12px' }}>Shoulder (cm)</th>
                    <th style={{ padding: '12px' }}>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {product.size_charts.map((sc, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '12px', fontWeight: '600' }}>{sc.size}</td>
                      <td style={{ padding: '12px' }}>{sc.chest}</td>
                      <td style={{ padding: '12px' }}>{sc.waist}</td>
                      <td style={{ padding: '12px' }}>{sc.shoulder}</td>
                      <td style={{ padding: '12px' }}>{sc.confidence ? Math.round(sc.confidence * 100) + '%' : 'Insufficient data'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-tertiary)' }}>No size chart generated yet.</p>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
          <h2 style={{ marginBottom: '1rem', color: 'var(--color-secondary)' }}>How FitSense generated this chart</h2>
          {product.explanation && product.explanation.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {product.explanation.map((exp, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <CheckCircle2 size={20} color="var(--color-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{exp}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-tertiary)' }}>No AI explanation available.</p>
          )}
        </div>

        {product.outliers && product.outliers.length > 0 && (
          <div style={{ background: '#FFF4F4', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--color-warning)' }}>
            <h2 style={{ marginBottom: '1rem', color: 'var(--color-warning)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={24} /> Measurement Review Required
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {product.outliers.map((outlier, i) => (
                <div key={i} style={{ color: '#D92D20' }}>• {outlier}</div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerProductDetails;
