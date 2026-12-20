import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/admin" element={
        <Suspense fallback={<div className="min-h-screen bg-[#0A0A0C]" />}>
          <AdminDashboard />
        </Suspense>
      } />
    </Routes>
  );
}
