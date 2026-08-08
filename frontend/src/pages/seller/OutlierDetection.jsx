import React from 'react';
import { AlertTriangle } from 'lucide-react';
import styles from './OutlierDetection.module.css';

const OutlierDetection = () => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Product Accuracy / Outliers</h1>
      </div>

      <div className={styles.alertCard}>
        <div className={styles.alertHeader}>
          <AlertTriangle size={24} />
          <span className={styles.alertTitle}>Measurement Outlier Detected</span>
        </div>
        
        <div className={styles.skuInfo}>SKU: TSH-1042</div>
        
        <div className={styles.problem}>
          "XL sleeve length is inconsistent with the size progression."
        </div>
        
        <div className={styles.comparison}>
          <div className={styles.compCol}>
            <span className={styles.compLabel}>Expected</span>
            <span className={styles.compValue}>62.5 cm</span>
          </div>
          <div className={styles.compCol}>
            <span className={styles.compLabel}>Detected</span>
            <span className={styles.compValue}>58.0 cm</span>
          </div>
          <div className={styles.compCol}>
            <span className={styles.compLabel}>Severity</span>
            <span className={styles.compValue} style={{ color: 'var(--color-danger)' }}>High</span>
          </div>
        </div>
        
        <div className={styles.recommendation}>
          Recommendation: Review the seller measurement before publishing. The progression from L to XL drops significantly.
        </div>
      </div>
    </div>
  );
};

export default OutlierDetection;
