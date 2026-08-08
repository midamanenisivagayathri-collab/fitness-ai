import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Scan } from 'lucide-react';
import styles from './Landing.module.css';
import mockupImg from '../assets/fitsense_mockup.jpg';

const Landing = () => {
  return (
    <div className={styles.landing}>
      <div className={styles.hero}>
        <div className={styles.content}>
          <h1 className={styles.title}>
            Stop Guessing <br/>
            <span className="text-gradient">Your Size.</span>
          </h1>
          <p className={styles.subtitle}>
            FitSense AI turns garment data, body measurements, fabric behavior and real-world fit feedback into personalized size recommendations.
          </p>
          <div className={styles.actions}>
            <Link to="/role-selection" className={styles.btnPrimary}>
              Find My Size <ArrowRight size={20} style={{ marginLeft: '8px' }} />
            </Link>
            <Link to="/role-selection" className={styles.btnSecondary}>
              Sell Smarter
            </Link>
          </div>
        </div>

        <div className={styles.visual}>
          <div className={styles.apparelMockup}>
            <img src={mockupImg} alt="FitSense AI Garment Analysis" className={styles.mockupImage} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 1, borderRadius: 'var(--radius-2xl)' }} />
          </div>

          <div className={`${styles.floatingCard} ${styles.card1}`}>
            <span className={styles.cardLabel}>Fit Confidence</span>
            <span className={styles.cardValue}>
              <span className={styles.accent}>94%</span>
            </span>
          </div>

          <div className={`${styles.floatingCard} ${styles.card2}`}>
            <span className={styles.cardLabel}>Recommended Size</span>
            <span className={styles.cardValue}>
              <CheckCircle2 className={styles.success} size={24} />
              M
            </span>
          </div>

          <div className={`${styles.floatingCard} ${styles.card3}`}>
            <span className={styles.cardLabel}>Waist Match</span>
            <span className={styles.cardValue}>+1.5 cm</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
