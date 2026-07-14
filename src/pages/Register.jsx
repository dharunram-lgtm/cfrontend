import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Register({ onNavigate }) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, phone, password);
      onNavigate('dashboard');
    } catch (err) {
      setError(err.message || 'Error registration. Check your fields.');
    } finally {
      setSubmitting(false);
    }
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
            <p className="font-body-md text-body-md text-on-surface-variant">Create Citizen Account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-stack-md">
            {error && (
              <div className="bg-error-container text-on-error-container p-3 rounded-lg text-sm border border-error/20">
                {error}
              </div>
            )}
            
            <div className="flex flex-col gap-base text-left">
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-wider" htmlFor="name">Full Name</label>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                id="name" 
                placeholder="Jane Doe" 
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            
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
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-wider" htmlFor="phone">Phone Number</label>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                id="phone" 
                placeholder="+1 (555) 019-2834" 
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            
            <div className="flex flex-col gap-base text-left">
              <label className="font-label-md text-label-md text-on-surface uppercase tracking-wider" htmlFor="password">Password</label>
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
              {submitting ? 'Creating account...' : 'Register'}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </form>

          <div className="text-center">
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Already have an account? <button onClick={() => onNavigate('login')} className="text-secondary font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer">Sign in</button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
