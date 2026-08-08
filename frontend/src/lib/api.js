/**
 * Mock API layer for FitSense AI.
 * To be replaced with actual Axios/Fetch calls to FastAPI backend (e.g., using VITE_API_BASE_URL).
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE}/health`);
    return await response.json();
  } catch (error) {
    console.error("Backend health check failed:", error);
    return { success: false, status: "unreachable" };
  }
};

export const getUserProfile = async () => {
  await delay(500);
  return {
    height: 170,
    weight: 65,
    shape: 'Hourglass',
    fit: 'Regular',
  };
};

export const updateUserProfile = async (data) => {
  await delay(800);
  return { success: true, data };
};

export const generateSizeChart = async (garmentData) => {
  await delay(2000); // Simulate AI generation
  return {
    success: true,
    data: {
      sizes: ['S', 'M', 'L', 'XL'],
      notes: ['Fabric contains 5% elastane.', 'Measurement anomaly detected in XL.'],
    },
  };
};

export const getFitExplanation = async (sku, userId) => {
  await delay(600);
  return {
    confidence: 94,
    recommendedSize: 'M',
    reasons: [
      'Chest matches M range.',
      'Shoulder ease within preferred range.',
    ],
  };
};

export const getSellerAnalytics = async () => {
  await delay(700);
  return {
    accuracy: 94.6,
    returnRate: 14.2,
    skusAnalyzed: 1284,
    avgConfidence: 91,
  };
};
