import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminLayout } from './pages/admin/AdminLayout';
import { Dashboard as AdminDashboard } from './pages/admin/Dashboard';
import { Users as AdminUsers } from './pages/admin/Users';
import { UserDetail } from './pages/admin/UserDetail';
import { Stores as AdminStores } from './pages/admin/Stores';
import { Forbidden } from './pages/Forbidden';
import { UserLayout } from './pages/user/UserLayout';
import { Stores as UserStores } from './pages/user/Stores';
import { Settings as UserSettings } from './pages/user/Settings';
import { OwnerLayout } from './pages/owner/OwnerLayout';
import { Dashboard as OwnerDashboard } from './pages/owner/Dashboard';

import { Login } from './pages/Login';
import { Register } from './pages/Register';

const ProtectedRoute = ({ children, roles }: { children: React.ReactNode, roles?: string[] }) => {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="p-8">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/403" replace />;
  
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/403" element={<Forbidden />} />
          
          <Route path="/admin" element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/:id" element={<UserDetail />} />
            <Route path="stores" element={<AdminStores />} />
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
          </Route>

          <Route path="/user" element={
            <ProtectedRoute roles={['NORMAL']}>
              <UserLayout />
            </ProtectedRoute>
          }>
            <Route path="stores" element={<UserStores />} />
            <Route path="settings" element={<UserSettings />} />
            <Route index element={<Navigate to="/user/stores" replace />} />
          </Route>

          <Route path="/owner" element={
            <ProtectedRoute roles={['STORE_OWNER']}>
              <OwnerLayout />
            </ProtectedRoute>
          }>
            <Route path="dashboard" element={<OwnerDashboard />} />
            <Route path="settings" element={<UserSettings />} />
            <Route index element={<Navigate to="/owner/dashboard" replace />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
