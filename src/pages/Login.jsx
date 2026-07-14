import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login({ onNavigate }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message || 'Incorrect credentials. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const autofill = (e, p) => {
    setEmail(e);
    setPassword(p);
  };

  return (
    <div className="bg-surface text-on-surface min-h-[90vh] flex items-center justify-center p-margin-mobile md:p-margin-desktop font-body-md">
      <main className="w-full max-w-md">
        <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant p-stack-lg flex flex-col gap-stack-lg hover:shadow-md transition-shadow duration-300">
          
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-stack-sm text-primary">
              <span className="material-symbols-outlined fill-icon" style={{ fontSize: '32px' }}>account_balance</span>
              <h1 className="font-headline-lg text-headline-lg">CivicConnect</h1>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant">Sign In</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-stack-md">
            {error && (
              <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm border border-error/20">
                {error}
              </div>
            )}
            
            <div className="flex flex-col gap-base text-left">
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-wider" htmlFor="email">Email Address</label>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                id="email" 
                placeholder="citizen@example.com" 
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col gap-base text-left">
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-wider flex justify-between" htmlFor="password">
                Password
                <a className="text-secondary hover:underline normal-case tracking-normal font-body-sm text-body-sm" href="#">Forgot?</a>
              </label>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                id="password" 
                placeholder="••••••••" 
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <button 
              className="w-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors py-3 rounded-lg font-label-md text-label-md uppercase tracking-wider mt-stack-sm flex items-center justify-center gap-2 cursor-pointer border-none" 
              type="submit"
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : 'Sign In'}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </form>

          <div className="text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Don't have an account? <button onClick={() => onNavigate('register')} className="text-secondary font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer">Sign up</button>
            </p>
          </div>

          {/* Demo Redirects */}
          <div className="pt-stack-md border-t border-outline-variant flex flex-col gap-stack-sm">
            <p className="font-label-md text-label-md text-on-surface-variant text-center uppercase">Demo Access</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button 
                onClick={() => autofill('citizen@gmail.com', 'CitizenPassword123')}
                className="px-3 py-1.5 rounded-full border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary transition-colors font-label-md text-label-md flex items-center gap-1 bg-transparent cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">person</span> Citizen
              </button>
              <button 
                onClick={() => autofill('staff@civiccare.org', 'StaffPassword123')}
                className="px-3 py-1.5 rounded-full border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary transition-colors font-label-md text-label-md flex items-center gap-1 bg-transparent cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">local_police</span> Officer
              </button>
              <button 
                onClick={() => autofill('admin@civiccare.org', 'AdminPassword123')}
                className="px-3 py-1.5 rounded-full border border-secondary text-secondary hover:bg-secondary hover:text-on-secondary transition-colors font-label-md text-label-md flex items-center gap-1 bg-transparent cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">admin_panel_settings</span> Admin
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
