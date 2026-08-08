import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/shared/Navbar';

// Lazy loading pages for performance
const Landing = lazy(() => import('./pages/Landing'));
const RoleSelection = lazy(() => import('./pages/RoleSelection'));

// Buyer Pages
const BuyerDashboard = lazy(() => import('./pages/buyer/BuyerDashboard'));
const SizeProfile = lazy(() => import('./pages/buyer/SizeProfile'));
const FindSize = lazy(() => import('./pages/buyer/FindSize'));
const Recommendations = lazy(() => import('./pages/buyer/Recommendations'));
const BuyerProduct = lazy(() => import('./pages/buyer/BuyerProduct'));

// Seller Pages
const SellerDashboard = lazy(() => import('./pages/seller/SellerDashboard'));
const SKUManagement = lazy(() => import('./pages/seller/SKUManagement'));
const GenerateChart = lazy(() => import('./pages/seller/GenerateChart'));
const ReturnAnalytics = lazy(() => import('./pages/seller/ReturnAnalytics'));
const OutlierDetection = lazy(() => import('./pages/seller/OutlierDetection'));
const SellerProductDetails = lazy(() => import('./pages/seller/SellerProductDetails'));

// Simple loading component
const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--color-primary)' }}>
    <div className="loader">Loading...</div>
  </div>
);

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/role-selection" element={<RoleSelection />} />
            
            {/* Buyer Routes */}
            <Route path="/buyer" element={<BuyerDashboard />} />
            <Route path="/buyer/profile" element={<SizeProfile />} />
            <Route path="/buyer/find-size" element={<FindSize />} />
            <Route path="/buyer/recommendations" element={<Recommendations />} />
            <Route path="/buyer/product/:id" element={<BuyerProduct />} />
            
            {/* Seller Routes */}
            <Route path="/seller" element={<SellerDashboard />} />
            <Route path="/seller/skus" element={<SKUManagement />} />
            <Route path="/seller/product/:id" element={<SellerProductDetails />} />
            <Route path="/seller/generate-chart" element={<GenerateChart />} />
            <Route path="/seller/analytics" element={<ReturnAnalytics />} />
            <Route path="/seller/outliers" element={<OutlierDetection />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}

export default App;
