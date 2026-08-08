import React, { useState, useEffect } from 'react';
import { Lightbulb } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import styles from './ReturnAnalytics.module.css';

const COLORS = ['#d946ef', '#8b5cf6', '#4c1d95'];

const ReturnAnalytics = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/seller/metrics`);
        if (response.ok) {
          const data = await response.json();
          setMetrics(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  const pieData = metrics ? [
    { name: 'Too Small', value: metrics.too_small },
    { name: 'Too Large', value: metrics.too_large },
    { name: 'Proportions', value: 0 }
  ] : [];

  const barData = [
    { size: 'XS', returns: 0 },
    { size: 'S', returns: 0 },
    { size: 'M', returns: 0 },
    { size: 'L', returns: 0 },
    { size: 'XL', returns: 0 }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Fit Return Intelligence</h1>
      </div>

      <div className={styles.insightCard}>
        <div className={styles.insightIcon}>
          <Lightbulb size={24} />
        </div>
        <div className={styles.insightContent}>
          <div className={styles.insightTitle}>AI detected a recurring pattern</div>
          <div className={styles.insightText}>
            Customers selecting S for SKU TSH-1042 have a 31% higher return rate due to tight shoulders.
          </div>
          <div className={styles.insightRecommendation}>
            Recommendation: Consider increasing shoulder allowance by 1.2 cm for size S.
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Return Reasons (Fit Related)</h3>
          <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
            {loading ? (
              <div className={styles.chartPlaceholder}>Loading data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Size Distribution of Returns</h3>
          <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
            {loading ? (
              <div className={styles.chartPlaceholder}>Loading data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="size" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <Tooltip cursor={{ fill: 'var(--color-bg-base)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                  <Bar dataKey="returns" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnAnalytics;
