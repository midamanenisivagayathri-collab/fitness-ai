import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, Activity } from 'lucide-react';
import styles from './Navbar.module.css';
import clsx from 'clsx';

const Navbar = () => {
  const location = useLocation();
  const isSeller = location.pathname.startsWith('/seller');
  const isBuyer = location.pathname.startsWith('/buyer');

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        <Activity className={styles.logoIcon} size={28} />
        <span>FitSense AI</span>
      </Link>

      <div className={styles.navLinks}>
        {isSeller && (
          <>
            <Link to="/seller" className={styles.link}>Dashboard</Link>
            <Link to="/seller/skus" className={styles.link}>Products</Link>
            <Link to="/seller/generate-chart" className={styles.link}>Size Charts</Link>
            <Link to="/seller/analytics" className={styles.link}>Analytics</Link>
          </>
        )}
        {isBuyer && (
          <>
            <Link to="/buyer" className={styles.link}>Home</Link>
            <Link to="/buyer/profile" className={styles.link}>My Profile</Link>
            <Link to="/buyer/find-size" className={styles.link}>Find My Size</Link>
            <Link to="/buyer/recommendations" className={styles.link}>Recommendations</Link>
          </>
        )}
      </div>

      <div className={styles.actions}>
        <Link to="/role-selection" className={styles.demoBtn}>
          <Sparkles size={16} style={{ display: 'inline', marginRight: '4px' }}/>
          Try Demo
        </Link>
        {isSeller || isBuyer ? (
          <div className={styles.primaryBtn}>Account</div>
        ) : (
          <Link to="/role-selection" className={styles.primaryBtn}>Get Started</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
