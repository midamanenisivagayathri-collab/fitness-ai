import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Check } from 'lucide-react';
import styles from './SizeProfile.module.css';

const STEPS = ['Height', 'Weight', 'Measurements', 'Body Shape', 'Fit', 'Brands'];

const SizeProfile = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [availableBrands, setAvailableBrands] = useState([]);
  const [profile, setProfile] = useState({
    height_cm: '',
    weight_kg: '',
    chest_cm: '',
    waist_cm: '',
    hip_cm: '',
    shoulder_cm: '',
    shape: '',
    fit: '',
    trusted_brands: [] // Array of { brand_name, size_label }
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/brands`);
        const data = await response.json();
        if (data.success) {
          setAvailableBrands(data.brands);
        }
      } catch (err) {
        console.error('Failed to fetch brands:', err);
      }
    };
    fetchBrands();
  }, []);

  const handleNext = async () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save profile to backend MVP
      try {
        const payload = {
          user_id: 1, // Mock user ID for MVP
          height_cm: profile.height_cm ? parseFloat(profile.height_cm) : null,
          weight_kg: profile.weight_kg ? parseFloat(profile.weight_kg) : null,
          chest_cm: profile.chest_cm ? parseFloat(profile.chest_cm) : null,
          waist_cm: profile.waist_cm ? parseFloat(profile.waist_cm) : null,
          hips_cm: profile.hip_cm ? parseFloat(profile.hip_cm) : null,
          body_shape: profile.shape,
          preferred_fit: profile.fit,
          trusted_brands: profile.trusted_brands
        };
        await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/profile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error('Failed to save profile:', err);
      }
      navigate('/buyer');
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const addBrandSize = (brandName, sizeLabel) => {
    if (!sizeLabel) return;
    setProfile(prev => {
      // Remove if already exists for this brand to update size, or just filter it out first
      const filtered = prev.trusted_brands.filter(b => b.brand_name !== brandName);
      return { ...prev, trusted_brands: [...filtered, { brand_name: brandName, size_label: sizeLabel }] };
    });
  };

  const removeBrand = (brandName) => {
    setProfile(prev => ({
      ...prev,
      trusted_brands: prev.trusted_brands.filter(b => b.brand_name !== brandName)
    }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <>
            <h2 className={styles.stepTitle}>What is your height?</h2>
            <input 
              type="number" 
              placeholder="cm" 
              className={styles.input} 
              value={profile.height_cm}
              onChange={(e) => setProfile({...profile, height_cm: e.target.value})}
            />
          </>
        );
      case 1:
        return (
          <>
            <h2 className={styles.stepTitle}>What is your weight?</h2>
            <input 
              type="number" 
              placeholder="kg" 
              className={styles.input}
              value={profile.weight_kg}
              onChange={(e) => setProfile({...profile, weight_kg: e.target.value})}
            />
          </>
        );
      case 2:
        return (
          <>
            <h2 className={styles.stepTitle}>Core Measurements</h2>
            <div className={styles.optionsGrid}>
              <input type="number" placeholder="Chest (cm)" className={styles.input} style={{maxWidth: '100%'}} value={profile.chest_cm} onChange={(e) => setProfile({...profile, chest_cm: e.target.value})} />
              <input type="number" placeholder="Waist (cm)" className={styles.input} style={{maxWidth: '100%'}} value={profile.waist_cm} onChange={(e) => setProfile({...profile, waist_cm: e.target.value})} />
              <input type="number" placeholder="Hip (cm)" className={styles.input} style={{maxWidth: '100%'}} value={profile.hip_cm} onChange={(e) => setProfile({...profile, hip_cm: e.target.value})} />
              <input type="number" placeholder="Shoulder (cm)" className={styles.input} style={{maxWidth: '100%'}} value={profile.shoulder_cm} onChange={(e) => setProfile({...profile, shoulder_cm: e.target.value})} />
            </div>
          </>
        );
      case 3:
        return (
          <>
            <h2 className={styles.stepTitle}>Body Shape</h2>
            <div className={styles.optionsGrid}>
              {[
                'Hourglass', 'Rectangle', 'Triangle (Pear)', 'Inverted Triangle', 
                'Round (Apple)', 'Diamond', 'Athletic', 'Oval', 'Spoon'
              ].map(shape => (
                <button 
                  key={shape}
                  className={`${styles.optionBtn} ${profile.shape === shape ? styles.selected : ''}`}
                  onClick={() => setProfile({...profile, shape})}
                >
                  {shape}
                </button>
              ))}
            </div>
          </>
        );
      case 4:
        return (
          <>
            <h2 className={styles.stepTitle}>Preferred Fit</h2>
            <div className={styles.optionsGrid}>
              {['Slim', 'Regular', 'Relaxed', 'Oversized'].map(fit => (
                <button 
                  key={fit}
                  className={`${styles.optionBtn} ${profile.fit === fit ? styles.selected : ''}`}
                  onClick={() => setProfile({...profile, fit})}
                >
                  {fit}
                </button>
              ))}
            </div>
          </>
        );
      case 5:
        return (
          <>
            <h2 className={styles.stepTitle}>Trusted Brands (Dynamic)</h2>
            <p style={{marginBottom: '1rem', color: 'var(--color-text-secondary)'}}>Select brands and your sizes directly from our datasets.</p>
            
            <div style={{ marginBottom: '20px' }}>
              <h3 style={{fontSize: '1rem', marginBottom: '10px'}}>Selected Trusted Brands:</h3>
              {profile.trusted_brands.length === 0 && <p style={{fontSize: '0.9rem', color: '#666'}}>No brands selected yet.</p>}
              {profile.trusted_brands.map((tb, idx) => (
                <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', background: 'var(--color-surface-hover)', borderRadius: '8px', marginBottom: '8px' }}>
                  <span><strong>{tb.brand_name}</strong> - Size: {tb.size_label}</span>
                  <button onClick={() => removeBrand(tb.brand_name)} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>Remove</button>
                </div>
              ))}
            </div>

            <div className={styles.optionsGrid} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {availableBrands.map(b => {
                const isSelected = profile.trusted_brands.some(tb => tb.brand_name === b.brand);
                return (
                  <div key={b.brand} style={{ padding: '15px', border: '1px solid var(--color-border)', borderRadius: '12px', background: isSelected ? 'var(--color-primary-light)' : 'transparent' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: '600' }}>{b.brand}</span>
                      <select 
                        onChange={(e) => addBrandSize(b.brand, e.target.value)}
                        value={profile.trusted_brands.find(tb => tb.brand_name === b.brand)?.size_label || ''}
                        style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc' }}
                      >
                        <option value="">Select Size...</option>
                        {b.available_sizes.map(size => (
                          <option key={size} value={size}>{size}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className={styles.wizard}>
      <div className={styles.header}>
        <h1 className={styles.title}>Build Your Size Profile</h1>
      </div>

      <div className={styles.progress}>
        {STEPS.map((step, index) => (
          <div 
            key={index} 
            className={`${styles.stepNode} ${index === currentStep ? styles.active : ''} ${index < currentStep ? styles.completed : ''}`}
          >
            {index < currentStep ? <Check size={16} /> : (index + 1)}
          </div>
        ))}
      </div>

      <div className={styles.stepContent}>
        {renderStep()}
        
        <div className={styles.actions}>
          <button className={styles.btnPrev} onClick={handlePrev} style={{ opacity: currentStep === 0 ? 0 : 1 }}>
            Back
          </button>
          <button className={styles.btnNext} onClick={handleNext}>
            {currentStep === STEPS.length - 1 ? 'Finish Profile' : 'Continue'}
          </button>
        </div>
      </div>

      <div className={styles.privacyFooter}>
        <ShieldCheck size={24} style={{color: 'var(--color-success)', flexShrink: 0}} />
        <div>
          <strong>Your privacy matters.</strong> FitSense AI does not permanently store your raw body photos. Images are converted into privacy-preserving features before processing.
        </div>
      </div>
    </div>
  );
};

export default SizeProfile;
