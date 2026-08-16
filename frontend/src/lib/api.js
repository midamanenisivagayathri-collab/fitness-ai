/**
 * FitSense AI - Production API Layer
 * Connects frontend to the FastAPI backend with Railway / Localhost fallback support.
 */

export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'https://fitness-ai-production-7c6b.up.railway.app'
).replace(/\/$/, '');

/**
 * Normalizes and builds full image URLs from backend paths.
 * Handles Windows paths, multiple comma-separated images, and external URLs.
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  // If multiple comma-separated image paths, pick the primary (first) image
  let path = imagePath.split(',')[0].trim();
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  // Normalize Windows backslashes
  path = path.replace(/\\/g, '/');
  // Strip leading dot or slash
  if (path.startsWith('./')) {
    path = path.substring(2);
  }
  if (path.startsWith('/')) {
    path = path.substring(1);
  }
  return `${API_BASE}/${path}`;
};

/**
 * Generic request helper with robust error messages.
 */
const request = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      let errorDetail = `HTTP ${res.status}: ${res.statusText}`;
      try {
        const errorJson = await res.json();
        errorDetail = errorJson.message || errorJson.detail || JSON.stringify(errorJson);
      } catch (e) {
        // Fall back to HTTP status text
      }
      throw new Error(errorDetail);
    }
    return await res.json();
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'} ${url}]:`, err);
    throw err;
  }
};

// ==================== Health & System ====================

export const checkBackendHealth = async () => {
  try {
    return await request('/health');
  } catch (error) {
    return { success: false, status: 'unreachable', error: error.message };
  }
};

// ==================== Buyer Endpoints ====================

export const fetchBuyerProducts = async () => {
  return await request('/api/buyer/products');
};

export const fetchBuyerProductDetails = async (productId) => {
  return await request(`/api/buyer/products/${productId}`);
};

export const submitFeedback = async (feedbackData) => {
  return await request('/api/buyer/products/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feedbackData),
  });
};

export const uploadBodyPhoto = async (file) => {
  const formData = new FormData();
  formData.append('body_image', file);
  const res = await fetch(`${API_BASE}/upload-body-photo`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    throw new Error(`Failed to extract body measurements: ${res.statusText}`);
  }
  return await res.json();
};

export const recommendSize = async (data) => {
  return await request('/recommend-size', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
};

export const getUserProfile = async (userId = 1) => {
  return await request(`/profile/${userId}`);
};

export const updateUserProfile = async (profileData) => {
  return await request('/profile', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileData),
  });
};

export const getBrands = async () => {
  return await request('/brands');
};

// ==================== Seller Endpoints ====================

export const getSellerMetrics = async () => {
  return await request('/seller/metrics');
};

export const getSellerProducts = async () => {
  return await request('/api/seller/products');
};

export const getSellerProductDetails = async (productId) => {
  return await request(`/api/seller/products/${productId}`);
};

export const uploadProduct = async (formData) => {
  const res = await fetch(`${API_BASE}/upload-product`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    let errorDetail = `Upload failed (${res.status})`;
    try {
      const errJson = await res.json();
      errorDetail = errJson.message || errJson.detail || JSON.stringify(errJson);
    } catch (e) {}
    throw new Error(errorDetail);
  }
  return await res.json();
};

export const generateSizeChart = async (productId) => {
  return await request('/generate-size-chart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ product_id: productId }),
  });
};

export const validateSizeChart = async (productId, sellerMeasurements) => {
  return await request('/validate-size-chart', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      product_id: productId,
      seller_measurements: sellerMeasurements,
    }),
  });
};

export const getExplanation = async (productId) => {
  return await request(`/explanation/${productId}`);
};

