import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import SplashScreen from '@/src/pages/onboarding/SplashScreen';
import WelcomeScreen from '@/src/pages/onboarding/WelcomeScreen';
import OnboardingScreen from '@/src/pages/onboarding/OnboardingScreen';
import ChooseRoleScreen from '@/src/pages/onboarding/ChooseRoleScreen';
import LoginScreen from '@/src/pages/auth/LoginScreen';
import RegisterScreen from '@/src/pages/auth/RegisterScreen';

import BuyerLayout from '@/src/components/layout/BuyerLayout';
import BuyerHome from '@/src/pages/buyer/BuyerHome';

import MerchantLayout from '@/src/components/layout/MerchantLayout';
import MerchantDashboard from '@/src/pages/merchant/MerchantDashboard';

import AdminLayout from '@/src/components/layout/AdminLayout';

import MerchantProducts from '@/src/pages/merchant/MerchantProducts';
import CreateProduct from '@/src/pages/merchant/CreateProduct';

import AIStudio from '@/src/pages/merchant/AIStudio';

import Discover from '@/src/pages/buyer/Discover';

import ProductDetails from '@/src/pages/buyer/ProductDetails';

import CustomRequests from '@/src/pages/buyer/CustomRequests';

import MerchantApproval from '@/src/pages/admin/MerchantApproval';

import AdminDashboard from '@/src/pages/admin/AdminDashboard';

import ChatCenter from '@/src/components/chat/ChatCenter';

import Favorites from '@/src/pages/buyer/Favorites';

import UserProfile from '@/src/pages/buyer/UserProfile';

import BuyerAIStudio from '@/src/pages/buyer/BuyerAIStudio';
import Planner3D from '@/src/pages/buyer/Planner3D';

import StoreSettings from '@/src/pages/merchant/StoreSettings';

import GenericAdminView from '@/src/pages/admin/GenericAdminView';
import AdminUserManagement from '@/src/pages/admin/AdminUserManagement';
import AdminSettings from '@/src/pages/admin/AdminSettings';

// Added this to support new store view feature
import PublicStore from '@/src/pages/buyer/PublicStore';

// Placeholder Components
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex h-full items-center justify-center p-6 text-center">
    <div>
      <h2 className="text-2xl font-bold mb-2">{title}</h2>
      <p className="text-neutral-500">This module is part of the implementation plan.</p>
    </div>
  </div>
);

function App() {
  const { session, isGuest, loading } = useAuth();

  if (loading) {
    return <div className="h-screen w-full bg-neutral-100 flex items-center justify-center">Loading...</div>;
  }

  const ProtectedRoute = ({ children, requireRole }: { children: React.ReactNode, requireRole?: string }) => {
    if (!session && !isGuest) return <Navigate to="/login" />;
    
    if (requireRole) {
      if (!session && isGuest && requireRole !== 'buyer') {
         return <Navigate to="/login" />;
      }
      if (session) {
         const role = session.user?.user_metadata?.role;
         const actualRole = session.user?.email === 'dosra@dosra.com' ? 'admin' : role;
         if (actualRole !== requireRole) {
            return <Navigate to="/login" />;
         }
      }
    }
    
    return children;
  };

  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    if (session) {
      const email = session.user?.email;
      if (email === 'dosra@dosra.com') {
         return <Navigate to="/admin/dashboard" replace />;
      }
      const role = session.user?.user_metadata?.role;
      if (role === 'merchant') {
         return <Navigate to="/merchant/dashboard" replace />;
      }
      return <Navigate to="/home" replace />;
    }
    if (isGuest) {
      return <Navigate to="/home" replace />;
    }
    return children;
  };

  if (session?.user?.email === 'dosra@dosra.com') {
    return (
      <BrowserRouter>
        <div className="w-full min-h-[100dvh] relative bg-white dark:bg-[#1C1816] select-none">
          <Routes>
            <Route path="/" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="admin/merchants" element={<MerchantApproval />} />
              <Route path="admin/users" element={<AdminUserManagement />} />
              <Route path="admin/reports" element={<GenericAdminView title="Reports & Moderation" description="System reports" />} />
              <Route path="admin/settings" element={<AdminSettings />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Routes>
        </div>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="w-full min-h-[100dvh] relative bg-white dark:bg-[#1C1816] select-none">
        <Routes>
          <Route path="/" element={<PublicRoute><SplashScreen /></PublicRoute>} />
          <Route path="/welcome" element={<PublicRoute><WelcomeScreen /></PublicRoute>} />
          <Route path="/onboarding" element={<PublicRoute><OnboardingScreen /></PublicRoute>} />
          <Route path="/choose-role" element={<PublicRoute><ChooseRoleScreen /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><LoginScreen /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterScreen /></PublicRoute>} />
          
          {/* Buyer Routes */}
          <Route path="/" element={<ProtectedRoute requireRole="buyer"><BuyerLayout /></ProtectedRoute>}>
            <Route path="home" element={<BuyerHome />} />
            <Route path="discover" element={<Discover />} />
            <Route path="product/:id" element={<ProductDetails />} />
            <Route path="requests" element={<CustomRequests />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="profile" element={<UserProfile />} />
            <Route path="ai-studio" element={<BuyerAIStudio />} />
            <Route path="3d-studio" element={<Planner3D />} />
            <Route path="store/:id" element={<PublicStore />} />
            <Route path="chat" element={<ChatCenter />} />
          </Route>

          {/* Merchant Routes */}
          <Route path="/merchant" element={<ProtectedRoute requireRole="merchant"><MerchantLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<MerchantDashboard />} />
            <Route path="products" element={<MerchantProducts />} />
            <Route path="products/new" element={<CreateProduct />} />
            <Route path="products/:id" element={<CreateProduct />} />
            <Route path="ai-studio" element={<AIStudio />} />
            <Route path="3d-studio" element={<Planner3D />} />
            <Route path="chat" element={<ChatCenter />} />
            <Route path="profile" element={<StoreSettings />} />
          </Route>

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute requireRole="admin"><AdminLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="merchants" element={<MerchantApproval />} />
            <Route path="users" element={<GenericAdminView title="User Management" description="Buyer and account controls" />} />
            <Route path="reports" element={<GenericAdminView title="Reports & Moderation" description="System reports" />} />
            <Route path="settings" element={<GenericAdminView title="System Settings" description="Global platform config" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
