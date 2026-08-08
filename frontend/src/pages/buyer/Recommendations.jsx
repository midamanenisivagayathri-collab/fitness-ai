import React, { useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Activity, ArrowLeft, ShoppingBag, ThumbsUp, ThumbsDown } from 'lucide-react';
import styles from './Recommendations.module.css';

const Recommendations = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const recommendation = location.state?.recommendation;
  const productId = location.state?.product_id || 1;

  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!recommendation) {
    return (
      <div className={styles.container} style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>No recommendation data found</h2>
        <Link to="/buyer/find-size" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Go back and find your size</Link>
      </div>
    );
  }

  const { recommended_size, confidence, explanation, size_chart } = recommendation;
  const confPercent = Math.round(confidence * 100);

  const handleFeedback = async (rating) => {
    setIsSubmitting(true);
    try {
      const fbData = {
        product_id: productId,
        user_id: 1, // Mock user ID for MVP
        purchased_size: recommended_size,
        feedback: rating === 'up' ? 'perfect' : 'too_small', // Simple mock translation
        fit_issue: rating === 'up' ? null : 'Size felt inaccurate based on recommendation',
        returned: rating === 'down'
      };

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api/buyer/products/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fbData)
      });

      if (res.ok) {
        setFeedbackGiven(true);
        setTimeout(() => navigate('/buyer'), 3000);
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (err) {
      console.error(err);
      alert('Could not submit feedback.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Why FitSense recommends {recommended_size}</h1>
      </div>

      <div className={styles.resultCard}>
        <div className={styles.sizeCircle}>{recommended_size}</div>
        <div className={styles.confidence}>
          <Activity size={20} color="var(--color-primary)" />
          Fit Confidence: {confPercent}%
        </div>
        <p style={{ marginTop: '1rem', color: 'var(--color-text-secondary)', maxWidth: '600px', margin: '1rem auto 0' }}>
          {explanation && explanation.length > 0 ? explanation[0] : "Based on your measurements, this size provides the best fit."}
        </p>
      </div>

      <div className={styles.explanationGrid}>
        {explanation && explanation.slice(1).map((reason, idx) => (
          <div key={idx} className={`${styles.explainCard} ${styles.success}`}>
            <CheckCircle2 className={styles.explainIcon} size={24} />
            <div className={styles.explainContent}>
              <div className={styles.explainTitle}>Insight {idx + 1}</div>
              <div className={styles.explainText}>{reason}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.chartContainer}>
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-secondary)' }}>Product Size Chart</h3>
        
        {size_chart && size_chart.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
                  <th style={{ padding: '12px' }}>Size</th>
                  <th style={{ padding: '12px' }}>Chest (cm)</th>
                  <th style={{ padding: '12px' }}>Waist (cm)</th>
                  <th style={{ padding: '12px' }}>Shoulder (cm)</th>
                </tr>
              </thead>
              <tbody>
                {size_chart.map((sc, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--color-border)', background: sc.size === recommended_size ? 'var(--color-primary-light)' : 'transparent' }}>
                    <td style={{ padding: '12px', fontWeight: sc.size === recommended_size ? '600' : '400' }}>{sc.size}</td>
                    <td style={{ padding: '12px' }}>{sc.chest}</td>
                    <td style={{ padding: '12px' }}>{sc.waist}</td>
                    <td style={{ padding: '12px' }}>{sc.shoulder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-tertiary)' }}>No size chart data available for this garment.</p>
        )}
      </div>

      <div style={{ marginTop: '3rem', textAlign: 'center' }}>
        {!showFeedback && !feedbackGiven && (
          <button 
            style={{ padding: '1rem 3rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-full)', fontWeight: '600', cursor: 'pointer', fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => setShowFeedback(true)}
          >
            <ShoppingBag size={20} /> Purchase {recommended_size}
          </button>
        )}

        {showFeedback && !feedbackGiven && (
          <div style={{ background: 'var(--color-bg-base)', padding: '2rem', borderRadius: 'var(--radius-lg)', maxWidth: '500px', margin: '0 auto', border: '1px solid var(--color-border)' }}>
            <h3 style={{ marginBottom: '0.5rem', color: 'var(--color-secondary)' }}>Order Confirmed! 🎉</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
              For demo purposes, imagine you received the item. How was the fit?
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                onClick={() => handleFeedback('up')}
                disabled={isSubmitting}
                style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-success-light)', color: 'var(--color-success)', border: '1px solid var(--color-success)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: '500' }}
              >
                <ThumbsUp size={18} /> Perfect Fit
              </button>
              <button 
                onClick={() => handleFeedback('down')}
                disabled={isSubmitting}
                style={{ padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--color-danger-light)', color: 'var(--color-danger)', border: '1px solid var(--color-danger)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: '500' }}
              >
                <ThumbsDown size={18} /> Didn't Fit
              </button>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-tertiary)', marginTop: '1rem' }}>
              Your feedback is sent back to the Seller Dashboard to improve future AI accuracy!
            </p>
          </div>
        )}

        {feedbackGiven && (
          <div style={{ background: 'var(--color-success-light)', color: 'var(--color-success)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', maxWidth: '500px', margin: '0 auto', display: 'flex', alignItems: 'center', gap: '1rem', justifyContent: 'center', border: '1px solid var(--color-success)' }}>
            <CheckCircle2 size={24} />
            <div style={{ textAlign: 'left' }}>
              <strong style={{ display: 'block', fontSize: '1.1rem' }}>Feedback Received!</strong>
              <span style={{ fontSize: '0.9rem' }}>Thank you. Returning to marketplace...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;
