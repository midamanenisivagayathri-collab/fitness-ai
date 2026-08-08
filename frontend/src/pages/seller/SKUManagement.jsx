import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import styles from './SKUManagement.module.css';

const SKUManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});

  const toggleRow = (id) => {
    setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }));
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/seller/products`);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const data = await response.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Product SKUs</h1>
        <div className={styles.filters}>
          <select className={styles.select}>
            <option>All Categories</option>
            <option>T-Shirts</option>
            <option>Pants</option>
          </select>
          <select className={styles.select}>
            <option>Status: All</option>
            <option>Healthy</option>
            <option>Review Needed</option>
          </select>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>PRODUCT</th>
              <th className={styles.th}>SKU</th>
              <th className={styles.th}>CATEGORY</th>
              <th className={styles.th}>FABRIC</th>
              <th className={styles.th}>SIZES</th>
              <th className={styles.th}>FIT CONFIDENCE</th>
              <th className={styles.th}>RETURN RATE</th>
              <th className={styles.th}>DATA QUALITY</th>
              <th className={styles.th}>STATUS</th>
              <th className={styles.th}>ACTION</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
                  Loading products...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="10" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-warning)' }}>
                  {error}. Please ensure the backend server is running.
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="10" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                  <h3 style={{ marginBottom: '1rem', color: 'var(--color-text-primary)' }}>No products yet</h3>
                  <p style={{ color: 'var(--color-text-tertiary)', marginBottom: '2rem' }}>
                    Upload your first garment image or tech pack to generate a dynamic FitSense size chart.
                  </p>
                  <Link to="/seller/generate-chart" className="btn-primary" style={{ display: 'inline-block', padding: '0.75rem 1.5rem', background: 'var(--color-primary)', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontWeight: '500' }}>
                    + Add Product
                  </Link>
                </td>
              </tr>
            ) : (
              products.map((item) => (
                <tr key={item.id} className={styles.tr}>
                  <td className={styles.td} style={{ fontWeight: '500' }}>{item.name}</td>
                  <td className={styles.td}><span className={styles.sku}>{item.sku}</span></td>
                  <td className={styles.td}>{item.category}</td>
                  <td className={styles.td}>{item.fabric}</td>
                  <td className={styles.td}>{item.sizes && item.sizes.length > 0 ? item.sizes.join(', ') : 'Not generated'}</td>
                  <td className={styles.td}>{item.fit_confidence ? `${item.fit_confidence}%` : 'Insufficient data'}</td>
                  <td className={styles.td}>{item.return_rate ? `${item.return_rate}%` : 'No return data yet'}</td>
                  <td className={styles.td}>
                    <Link to={`/seller/product/${item.id}`} style={{ textDecoration: 'none' }}>
                      <span className={`${styles.badge} ${item.data_quality === 'VERIFIED' ? styles.badgeHealthy : item.data_quality === 'NEEDS REVIEW' ? styles.badgeWarning : styles.badgeError}`} style={{ cursor: 'pointer' }}>
                        {item.data_quality}
                      </span>
                    </Link>
                  </td>
                  <td className={styles.td}>{item.status}</td>
                  <td className={styles.td}>
                    <Link to={`/seller/product/${item.id}`} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: '500' }}>
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SKUManagement;
