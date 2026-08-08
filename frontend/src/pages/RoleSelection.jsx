import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Store, Check, ArrowRight } from 'lucide-react';
import styles from './RoleSelection.module.css';

const RoleSelection = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>How will you use FitSense AI?</h1>
        <p className={styles.subtitle}>Select your experience to get started</p>
      </div>

      <div className={styles.cards}>
        <div 
          className={styles.card} 
          onClick={() => navigate('/buyer')}
        >
          <div className={styles.iconWrapper}>
            <User size={32} />
          </div>
          <div className={styles.roleTitle}>
            BUYER
            <ArrowRight size={20} className={styles.arrow} />
          </div>
          <div className={styles.roleSubtitle}>Find your perfect fit</div>
          
          <ul className={styles.features}>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Build your size profile
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Compare your trusted brands
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Get personalized recommendations
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Reduce sizing guesswork
            </li>
          </ul>

          <button className={`${styles.btn} ${styles.btnBuyer}`}>
            Continue as Buyer
          </button>
        </div>

        <div 
          className={styles.card} 
          onClick={() => navigate('/seller')}
        >
          <div className={styles.iconWrapper} style={{ color: 'var(--color-secondary)' }}>
            <Store size={32} />
          </div>
          <div className={styles.roleTitle}>
            SELLER
            <ArrowRight size={20} className={styles.arrow} />
          </div>
          <div className={styles.roleSubtitle}>Sell with confidence</div>
          
          <ul className={styles.features}>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Generate dynamic size charts
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Analyze fit-related returns
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Detect sizing inconsistencies
            </li>
            <li className={styles.feature}>
              <Check size={18} className={styles.checkIcon} />
              Improve conversion
            </li>
          </ul>

          <button className={`${styles.btn} ${styles.btnSeller}`}>
            Continue as Seller
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
