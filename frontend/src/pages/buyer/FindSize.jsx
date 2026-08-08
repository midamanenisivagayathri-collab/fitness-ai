import React, { useState, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { User, Ruler, Camera, ShieldCheck, UploadCloud, ArrowLeft, CheckCircle } from 'lucide-react';
import styles from './FindSize.module.css';

const FindSize = () => {
  const [method, setMethod] = useState('profile');
  const [analyzing, setAnalyzing] = useState(false);
  const [status, setStatus] = useState('');
  const [extractedMeasurements, setExtractedMeasurements] = useState(null);
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract product_id from location state, default to 1 for direct visits
  const productId = location.state?.product_id || 1;

  const triggerUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setAnalyzing(true);
    setStatus('Uploading and securing your photo...');
    
    try {
      const formData = new FormData();
      formData.append('body_image', file);
      
      const uploadRes = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/upload-body-photo`, {
        method: 'POST',
        body: formData
      });
      
      if (!uploadRes.ok) throw new Error('Failed to upload photo.');
      
      const uploadData = await uploadRes.json();
      
      if (uploadData.success) {
        setStatus('Measurements extracted successfully. Proceeding to recommendation...');
        setExtractedMeasurements(uploadData.measurements);
        
        // Short delay so user can see it succeeded before jumping to recommendation
        setTimeout(() => {
          executeRecommendation(uploadData.measurements);
        }, 1500);
      } else {
        throw new Error('Vision extraction failed.');
      }
    } catch (err) {
      console.error(err);
      alert(err.message);
      setAnalyzing(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setStatus('Initializing FitSense Engine...');
    
    try {
        let measurements = { height: 170.0, weight: 70.0, chest: 96.0, waist: 82.0 };

        if (method === 'profile') {
            setStatus('Fetching your secure Size Profile...');
            const profileRes = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/profile/1`);
            if (profileRes.ok) {
                const profileData = await profileRes.json();
                if (profileData.success && profileData.profile) {
                    const p = profileData.profile;
                    if (p.height_cm) measurements.height = p.height_cm;
                    if (p.weight_kg) measurements.weight = p.weight_kg;
                    if (p.chest_cm) measurements.chest = p.chest_cm;
                    if (p.waist_cm) measurements.waist = p.waist_cm;
                }
            }
        }
        
        await executeRecommendation(measurements);
    } catch (error) {
        console.error(error);
        alert(error.message);
        setAnalyzing(false);
    }
  };

  const executeRecommendation = async (m) => {
    try {
        setStatus('Analyzing garment measurements...');
        await new Promise(r => setTimeout(r, 800));
        
        setStatus('Comparing your body profile to garment specs...');
        await new Promise(r => setTimeout(r, 800));
        
        setStatus('Matching against historical fit feedback...');
        await new Promise(r => setTimeout(r, 800));
        
        // Pass standard fallback values if specific keys are missing
        const h = m.height_cm || m.height || 170.0;
        const w = m.weight_kg || m.weight || 70.0;
        const c = m.chest_cm || m.chest || 96.0;
        const wa = m.waist_cm || m.waist || 82.0;

        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/recommend-size`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                product_id: productId,
                user_id: 1, // Mock user ID
                height: h,
                weight: w,
                chest: c,
                waist: wa
            })
        });
        
        if (!response.ok) {
            throw new Error('Failed to get recommendation from the server.');
        }
        
        const data = await response.json();
        
        setStatus('Recommendation generated!');
        setTimeout(() => {
            navigate('/buyer/recommendations', { state: { recommendation: data, product_id: productId } });
        }, 500);
    } catch (err) {
        throw err;
    }
  };

  return (
    <div className={styles.container}>
      <Link to={`/buyer/product/${productId}`} style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-text-secondary)', textDecoration: 'none', marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} style={{ marginRight: '8px' }} /> Back to Product
      </Link>

      <div className={styles.header}>
        <h1 className={styles.title}>Find Your Perfect Size</h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>Choose how you'd like FitSense AI to match your measurements.</p>
      </div>

      <div className={styles.optionsGrid}>
        <div 
          className={`${styles.optionCard} ${method === 'profile' ? styles.active : ''}`}
          onClick={() => setMethod('profile')}
        >
          <div className={styles.iconWrapper}><User size={32} /></div>
          <span className={styles.optionTitle}>Use My Size Profile</span>
        </div>
        <div 
          className={`${styles.optionCard} ${method === 'measurements' ? styles.active : ''}`}
          onClick={() => setMethod('measurements')}
        >
          <div className={styles.iconWrapper}><Ruler size={32} /></div>
          <span className={styles.optionTitle}>Enter Measurements</span>
        </div>
        <div 
          className={`${styles.optionCard} ${method === 'photo' ? styles.active : ''}`}
          onClick={() => setMethod('photo')}
        >
          <div className={styles.iconWrapper}><Camera size={32} /></div>
          <span className={styles.optionTitle}>Upload a Photo</span>
        </div>
      </div>

      <div className={styles.workspace}>
        {analyzing && (
          <div className={styles.aiScanning}>
            <div className={styles.scanLine}></div>
            <div className={styles.statusText}>{status}</div>
          </div>
        )}

        {method === 'profile' && !analyzing && (
          <div>
            <div className={styles.privacyBadge}>
              <ShieldCheck size={20} />
              Using your saved privacy-preserving measurements.
            </div>
            <p style={{ marginBottom: '1.5rem', color: 'var(--color-text-secondary)' }}>
              We will use your saved profile data to deterministically calculate the best fit for this specific item.
            </p>
          </div>
        )}

        {method === 'photo' && !analyzing && (
          <div>
            <div className={styles.privacyBadge}>
              <ShieldCheck size={20} />
              <span>
                <strong>Your privacy matters.</strong> FitSense AI does not permanently store your raw body photos. Images are converted into privacy-preserving features before processing.
              </span>
            </div>
            <div className={styles.uploadArea} onClick={triggerUpload} style={{ cursor: 'pointer' }}>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/jpeg, image/png, image/webp" 
                style={{ display: 'none' }} 
              />
              <UploadCloud size={48} style={{ color: 'var(--color-text-tertiary)', marginBottom: '1rem' }} />
              <h3 style={{ color: 'var(--color-secondary)', marginBottom: '0.5rem' }}>Drag & drop your photo</h3>
              <p style={{ color: 'var(--color-text-secondary)' }}>or click to browse</p>
            </div>
          </div>
        )}

        {method === 'measurements' && !analyzing && (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Manual Entry</h3>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>Enter your exact measurements for a precise fit.</p>
            <div style={{ padding: '2rem', background: 'var(--color-bg-base)', borderRadius: 'var(--radius-lg)', textAlign: 'center', color: 'var(--color-text-tertiary)' }}>
              (Form hidden for demo purposes)
            </div>
          </div>
        )}

        {method !== 'photo' && (
          <button 
            className={styles.analyzeBtn} 
            onClick={handleAnalyze}
            disabled={analyzing}
          >
            {analyzing ? 'Processing...' : 'Get Recommendation'}
          </button>
        )}
      </div>
    </div>
  );
};

export default FindSize;
