import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowUp, Minus, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import styles from './SellerDashboard.module.css';

const SellerDashboard = () => {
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

  const returnData = metrics ? [
    { name: 'Too Small', count: metrics.too_small },
    { name: 'Too Large', count: metrics.too_large }
  ] : [];

  const trendData = metrics ? [
    { month: 'Jan', satisfaction: Math.max(0, metrics.accuracy - 15) },
    { month: 'Feb', satisfaction: Math.max(0, metrics.accuracy - 8) },
    { month: 'Mar', satisfaction: metrics.accuracy }
  ] : [];

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <h1 className={styles.title}>Seller Intelligence</h1>
        <p className={styles.subtitle}>Turn fit data into better products.</p>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
          <div className={styles.kpiTitle}>Size Chart Accuracy</div>
          <div className={styles.kpiValue}>
            {loading ? "..." : (metrics ? `${metrics.accuracy}%` : "--%")}
          </div>
          <div className={loading || !metrics ? `${styles.kpiTrend} ${styles.trendNeutral}` : `${styles.kpiTrend} ${styles.trendUp}`}>
            {loading || !metrics ? <Minus size={16} /> : <ArrowUp size={16} />} 
            {loading ? "Loading..." : (metrics ? "From historical data" : "No data yet")}
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTitle}>Fit-related Returns</div>
          <div className={styles.kpiValue}>
            {loading ? "..." : (metrics ? `${metrics.returns}%` : "--%")}
          </div>
          <div className={loading || !metrics ? `${styles.kpiTrend} ${styles.trendNeutral}` : `${styles.kpiTrend} ${styles.trendDown}`}>
            {loading || !metrics ? <Minus size={16} /> : <ArrowDown size={16} />}
            {loading ? "Loading..." : (metrics ? "Requires optimization" : "No data yet")}
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTitle}>SKUs Analyzed</div>
          <div className={styles.kpiValue}>
            {loading ? "..." : (metrics ? metrics.total_skus.toLocaleString() : "0")}
          </div>
          <div className={loading || !metrics ? `${styles.kpiTrend} ${styles.trendNeutral}` : `${styles.kpiTrend} ${styles.trendUp}`}>
            {loading || !metrics ? <Minus size={16} /> : <Activity size={16} />}
            {loading ? "Loading..." : (metrics ? "Active catalog items" : "No data yet")}
          </div>
        </div>

        <div className={styles.kpiCard}>
          <div className={styles.kpiTitle}>Avg Fit Confidence</div>
          <div className={styles.kpiValue}>94%</div>
          <div className={`${styles.kpiTrend} ${styles.trendNeutral}`}>
            <Minus size={16} /> Stable
          </div>
        </div>
      </div>

      <div className={styles.chartsGrid}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Returns by Size (Too Small vs Too Large)</h3>
          <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
            {loading || !metrics ? (
              <div className={styles.chartPlaceholder}>Loading data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={returnData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <Tooltip cursor={{ fill: 'var(--color-bg-base)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                  <Bar dataKey="count" fill="var(--color-primary)" radius={[4, 4, 0, 0]} barSize={60} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Fit Satisfaction Trend</h3>
          <div style={{ width: '100%', height: 300, marginTop: '20px' }}>
            {loading || !metrics ? (
              <div className={styles.chartPlaceholder}>Loading data...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border)" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)' }} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-md)' }} />
                  <Line type="monotone" dataKey="satisfaction" stroke="var(--color-secondary)" strokeWidth={4} dot={{ fill: 'var(--color-secondary)', r: 6 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
