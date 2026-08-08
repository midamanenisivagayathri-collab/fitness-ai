import React, { useState } from 'react';
import { UploadCloud, CheckCircle2, AlertTriangle, FileText, Image as ImageIcon, Ruler, Zap } from 'lucide-react';
import styles from './GenerateChart.module.css';

const GenerateChart = () => {
  const [generating, setGenerating] = useState(false);
  const [finished, setFinished] = useState(false);
  
  // Form states
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('T-Shirt');
  const [brand, setBrand] = useState('');
  const [fitType, setFitType] = useState('Regular');
  const [composition, setComposition] = useState('');
  const [stretchPercent, setStretchPercent] = useState('');
  const [referenceMeasurement, setReferenceMeasurement] = useState('');
  
  // File states
  const [techPackFile, setTechPackFile] = useState(null);
  const [garmentImageFiles, setGarmentImageFiles] = useState([]);
  
  // Response state
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleTechPackChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setTechPackFile(e.target.files[0]);
    }
  };

  const handleGarmentImagesChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setGarmentImageFiles(Array.from(e.target.files));
    }
  };

  const handleGenerate = async () => {
    if (garmentImageFiles.length === 0) {
      alert("Please upload at least one garment image for vision analysis.");
      return;
    }
    
    setGenerating(true);
    
    try {
      const formData = new FormData();
      formData.append('product_name', productName || 'Unnamed Product');
      formData.append('category', category || 'T-Shirt');
      formData.append('brand', brand || 'Unknown Brand');
      formData.append('fit_type', fitType || 'Regular');
      formData.append('composition', composition || 'Unknown');
      
      if (stretchPercent) formData.append('stretch_percent', stretchPercent);
      if (referenceMeasurement) formData.append('reference_measurement_cm', referenceMeasurement);
      
      if (techPackFile) {
        formData.append('tech_pack', techPackFile);
      }
      
      garmentImageFiles.forEach(file => {
        formData.append('garment_images', file);
      });

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/upload-product`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = 'Upload failed';
        try {
          const errorData = await response.json();
          errorMsg = `Server error: ${JSON.stringify(errorData)}`;
        } catch (e) {
          errorMsg = `Server error: ${response.statusText}`;
        }
        throw new Error(errorMsg);
      }

      const data = await response.json();
      setAnalysisResult(data);
      setFinished(true);
    } catch (error) {
      console.error(error);
      alert(error.message || 'Failed to analyze product. Ensure backend is running.');
    } finally {
      setGenerating(false);
    }
  };

  const resetForm = () => {
    setFinished(false);
    setAnalysisResult(null);
    setProductName('');
    setBrand('');
    setComposition('');
    setStretchPercent('');
    setReferenceMeasurement('');
    setTechPackFile(null);
    setGarmentImageFiles([]);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Upload Garment & Vision Analysis</h1>
        <p style={{color: 'var(--color-text-secondary)', marginTop: '4px'}}>
          Upload product assets to extract technical measurements using AI computer vision.
        </p>
      </div>

      {!generating && !finished && (
        <>
          <div className={styles.formGrid}>
            <div>
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Product Information</h2>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Product Name</label>
                  <input type="text" className={styles.input} placeholder="e.g. Classic Tee" value={productName} onChange={(e) => setProductName(e.target.value)} />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Brand</label>
                  <input type="text" className={styles.input} placeholder="e.g. MyBrand" value={brand} onChange={(e) => setBrand(e.target.value)} />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Category</label>
                  <select className={styles.select} value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>T-Shirt</option>
                    <option>Pants</option>
                    <option>Dress</option>
                    <option>Outerwear</option>
                  </select>
                </div>
              </div>

              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Material & Fit</h2>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Composition</label>
                  <input type="text" className={styles.input} placeholder="e.g. 100% Cotton" value={composition} onChange={(e) => setComposition(e.target.value)} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div className={styles.inputGroup}>
                    <label className={styles.label}>Stretch %</label>
                    <input type="number" className={styles.input} placeholder="e.g. 5" value={stretchPercent} onChange={(e) => setStretchPercent(e.target.value)} />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.label}>Fit Type</label>
                    <select className={styles.select} value={fitType} onChange={(e) => setFitType(e.target.value)}>
                      <option>Regular</option>
                      <option>Slim</option>
                      <option>Oversized</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Optional Calibration</h2>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Known Reference (cm)</label>
                  <input type="number" className={styles.input} placeholder="E.g., known physical length in image" value={referenceMeasurement} onChange={(e) => setReferenceMeasurement(e.target.value)} />
                  <p style={{fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px'}}>
                    Provide a physical reference to convert YOLO11 pixel boundaries into real-world cm.
                  </p>
                </div>
              </div>

              <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Upload Assets</h2>
                
                {/* Garment Images Upload */}
                <div className={styles.uploadArea} style={{ borderColor: garmentImageFiles.length > 0 ? 'var(--color-primary)' : '' }}>
                  <input 
                    type="file" 
                    id="garment-images-upload" 
                    style={{ display: 'none' }} 
                    accept="image/*"
                    multiple
                    onChange={handleGarmentImagesChange} 
                  />
                  <label htmlFor="garment-images-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                    {garmentImageFiles.length > 0 ? (
                      <>
                        <ImageIcon size={24} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
                        <div style={{ fontSize: '14px', color: 'var(--color-primary)', fontWeight: 600 }}>
                          {garmentImageFiles.length} image(s) selected
                        </div>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={24} style={{ color: 'var(--color-text-tertiary)', marginBottom: '8px' }} />
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>Upload Garment Images *</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>JPG, PNG for YOLO11 vision analysis</div>
                      </>
                    )}
                  </label>
                </div>

                {/* Tech Pack Upload */}
                <div className={styles.uploadArea} style={{ marginTop: '16px' }}>
                  <input 
                    type="file" 
                    id="tech-pack-upload" 
                    style={{ display: 'none' }} 
                    accept=".pdf"
                    onChange={handleTechPackChange} 
                  />
                  <label htmlFor="tech-pack-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                    {techPackFile ? (
                      <>
                        <FileText size={24} style={{ color: 'var(--color-primary)', marginBottom: '8px' }} />
                        <div style={{ fontSize: '14px', color: 'var(--color-secondary)', fontWeight: 500 }}>
                          {techPackFile.name}
                        </div>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={24} style={{ color: 'var(--color-text-tertiary)', marginBottom: '8px' }} />
                        <div style={{ fontSize: '14px', fontWeight: 500 }}>Upload Tech Pack PDF (Optional)</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>PDF Only</div>
                      </>
                    )}
                  </label>
                </div>

              </div>
            </div>
          </div>

          <button className={styles.generateBtn} onClick={handleGenerate}>
            Run AI Analysis & Upload
          </button>
        </>
      )}

      {generating && (
        <div className={styles.aiView}>
          <div style={{ textAlign: 'center' }}>
            <Zap size={48} style={{ color: 'var(--color-primary)', margin: '0 auto 16px auto' }} className="pulse" />
            <h2 style={{ marginBottom: '1rem', color: 'var(--color-secondary)' }}>Analyzing Garment...</h2>
            <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
              Running YOLO11 object detection and processing Tech Pack data...
            </p>
            <div className={styles.spinner} style={{ margin: '0 auto' }} />
          </div>
        </div>
      )}

      {finished && analysisResult && (
        <div className={styles.aiView} style={{ textAlign: 'left' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '16px' }}>
            <div>
              <h2 style={{ color: 'var(--color-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={24} style={{ color: '#10b981' }} />
                Analysis Complete
              </h2>
              <p style={{marginTop: '4px', color: 'var(--color-text-secondary)'}}>
                Product <strong>{analysisResult.product_name}</strong> successfully cataloged.
              </p>
            </div>
            <button style={{ padding: '8px 16px', borderRadius: '8px', background: 'var(--color-primary)', color: 'white', fontWeight: 500 }}>
              View in Dashboard
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
            
            {/* Vision Analysis Card */}
            <div style={{ background: 'var(--color-bg-elevated)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Ruler size={18} style={{color: 'var(--color-primary)'}} />
                YOLO11 Vision Intelligence
              </h3>
              
              {analysisResult.vision_analysis?.detected ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Detected Object:</span>
                    <span style={{ fontWeight: 600, color: 'var(--color-primary)', textTransform: 'capitalize' }}>
                      {analysisResult.vision_analysis.object_type}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>AI Confidence:</span>
                    <span style={{ fontWeight: 600 }}>
                      {Math.round(analysisResult.vision_analysis.confidence * 100)}%
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Pixel Width:</span>
                    <span style={{ fontWeight: 600 }}>{analysisResult.vision_analysis.pixel_width}px</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-text-secondary)' }}>Pixel Height:</span>
                    <span style={{ fontWeight: 600 }}>{analysisResult.vision_analysis.pixel_height}px</span>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--color-text-tertiary)', padding: '16px', background: 'var(--color-bg-base)', borderRadius: '8px' }}>
                  <AlertTriangle size={20} />
                  <span>No garments reliably detected in the image.</span>
                </div>
              )}
            </div>

            {/* Measurement Status Card */}
            <div style={{ background: 'var(--color-bg-elevated)', padding: '20px', borderRadius: '12px', border: '1px solid var(--color-border)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={18} style={{color: 'var(--color-primary)'}} />
                Data Integrity Status
              </h3>
              
              <div style={{ padding: '16px', borderRadius: '8px', background: analysisResult.measurement_status === 'available_from_tech_pack' ? '#ecfdf5' : 'var(--color-bg-base)', border: '1px solid', borderColor: analysisResult.measurement_status === 'available_from_tech_pack' ? '#6ee7b7' : 'var(--color-border)' }}>
                <div style={{ fontWeight: 600, color: analysisResult.measurement_status === 'available_from_tech_pack' ? '#065f46' : 'var(--color-text-primary)', marginBottom: '4px' }}>
                  Status: {analysisResult.measurement_status.split('_').join(' ').toUpperCase()}
                </div>
                <p style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                  {analysisResult.measurement_status === 'requires_reference' && 'The AI has identified the garment boundaries in pixels. Please provide a physical reference scale to calculate exact centimeters.'}
                  {analysisResult.measurement_status === 'insufficient_data' && 'No physical measurement data could be extracted. Measurements will not be hallucinated.'}
                  {analysisResult.measurement_status === 'available_from_tech_pack' && 'Physical measurements were securely extracted from the provided Tech Pack.'}
                </p>
              </div>

              <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--color-text-secondary)' }}>Tech Pack Uploaded:</span>
                <span style={{ fontWeight: 600 }}>{analysisResult.tech_pack_uploaded ? 'Yes' : 'No'}</span>
              </div>
            </div>
            
          </div>

          <div style={{ marginTop: '2rem', textAlign: 'center' }}>
            <button 
              className={styles.generateBtn} 
              style={{ width: 'auto', display: 'inline-block', background: 'var(--color-bg-base)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}
              onClick={resetForm}
            >
              Upload Another Product
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GenerateChart;
