import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SubmitComplaint from './pages/SubmitComplaint';
import { useAuth } from './context/AuthContext';
import { RefreshCw, ShieldAlert } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');

  // Handle routing redirects on user login/logout
  useEffect(() => {
    if (user) {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('landing');
    }
  }, [user]);

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-darkbg text-lighttext flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-accent" />
        <span className="font-mono text-sm tracking-wider text-slate-400">Restoring active session...</span>
      </div>
    );
  }

  const showGlobalNavbarAndFooter = !user || !['Admin', 'Super Admin'].includes(user?.role) || currentPage !== 'dashboard';

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-body-md">
      {/* Navigation header */}
      {showGlobalNavbarAndFooter && <Navbar onNavigate={handleNavigate} currentPage={currentPage} />}

      {/* Primary view routing */}
      <main className="flex-grow">
        {currentPage === 'landing' && <Landing onNavigate={handleNavigate} />}
        {currentPage === 'login' && <Login onNavigate={handleNavigate} />}
        {currentPage === 'register' && <Register onNavigate={handleNavigate} />}
        
        {currentPage === 'dashboard' && (
          user ? (
            ['Admin', 'Super Admin'].includes(user.role) ? (
              <AdminDashboard />
            ) : (
              <CitizenDashboard onNavigate={handleNavigate} />
            )
          ) : (
            <Landing onNavigate={handleNavigate} />
          )
        )}

        {currentPage === 'submit-complaint' && (
          user && user.role === 'Citizen' ? (
            <SubmitComplaint onNavigate={handleNavigate} />
          ) : (
            <Landing onNavigate={handleNavigate} />
          )
        )}
      </main>

      {/* Simple Premium Footer */}
      {showGlobalNavbarAndFooter && (
        <footer className="border-t border-outline-variant bg-surface-container-low py-6 text-center text-xs text-on-surface-variant mt-auto">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="flex items-center gap-1.5 justify-center">
              <span className="material-symbols-outlined text-primary text-[18px]">shield</span>
              <span className="font-semibold text-primary">CivicConnect Portal</span>
            </div>
            <p>© 2026 Municipal Administration Office. Public Safety & Infrastructure Division.</p>
          </div>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppContent />
  );
}
