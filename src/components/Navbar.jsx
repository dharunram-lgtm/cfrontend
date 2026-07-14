import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getNotifications, markNotificationRead } from '../../../api-service/admin';

export default function Navbar({ onNavigate, currentPage }) {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  const fetchNotifs = async () => {
    if (!user) return;
    try {
      const data = await getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="bg-surface-container-lowest text-primary shadow-sm w-full top-0 sticky z-50 border-b border-outline-variant">
      <div className="flex justify-between items-center px-margin-mobile md:px-margin-desktop w-full max-w-container-max mx-auto h-16">
        
        {/* Left Section: Logo & Links */}
        <div className="flex items-center gap-8">
          <div 
            onClick={() => onNavigate(user ? 'dashboard' : 'landing')} 
            className="font-headline-sm text-headline-sm font-bold text-primary cursor-pointer select-none"
          >
            CivicConnect
          </div>
          
          {user && (
            <nav className="hidden md:flex gap-6 h-full items-center">
              <button 
                onClick={() => onNavigate('dashboard')} 
                className={`font-label-md text-label-md uppercase tracking-wider flex items-center h-full pt-1 cursor-pointer border-none bg-transparent ${
                  currentPage === 'dashboard' ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                My Reports
              </button>
              {user.role === 'Citizen' && (
                <button 
                  onClick={() => onNavigate('submit-complaint')} 
                  className={`font-label-md text-label-md uppercase tracking-wider flex items-center h-full pt-1 cursor-pointer border-none bg-transparent ${
                    currentPage === 'submit-complaint' ? 'text-primary border-b-2 border-primary pb-1 font-bold' : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  New Report
                </button>
              )}
            </nav>
          )}
        </div>

        {/* Right Section: Notification, User & Auth Buttons */}
        {user ? (
          <div className="flex items-center gap-4">
            {/* Mobile quick links */}
            <div className="flex md:hidden gap-2">
              <button 
                onClick={() => onNavigate('dashboard')}
                className={`p-2 rounded-full hover:bg-surface-container-low text-on-surface-variant ${currentPage === 'dashboard' ? 'text-primary bg-surface-container-low' : ''}`}
                title="My Reports"
              >
                <span className="material-symbols-outlined text-[20px]">assignment</span>
              </button>
              {user.role === 'Citizen' && (
                <button 
                  onClick={() => onNavigate('submit-complaint')}
                  className={`p-2 rounded-full hover:bg-surface-container-low text-on-surface-variant ${currentPage === 'submit-complaint' ? 'text-primary bg-surface-container-low' : ''}`}
                  title="New Report"
                >
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                </button>
              )}
            </div>

            {/* Notification Menu */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-variant cursor-pointer border-none bg-transparent relative"
                aria-label="Notifications"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 0" }}>notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-outline-variant rounded-lg shadow-xl py-2 z-50 text-on-surface">
                  <div className="px-4 py-2 border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                    <span className="font-bold text-sm text-primary">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-xs text-secondary font-semibold">{unreadCount} unread</span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-on-surface-variant">
                        No notifications found
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif._id} 
                          onClick={() => {
                            if (!notif.read) handleMarkRead(notif._id);
                          }}
                          className={`px-4 py-3 hover:bg-surface-container cursor-pointer border-b border-outline-variant last:border-0 flex gap-2 transition ${
                            !notif.read ? 'bg-surface-container-low font-medium' : ''
                          }`}
                        >
                          <div className="mt-1">
                            <span className={`block w-2.5 h-2.5 rounded-full ${!notif.read ? 'bg-secondary' : 'bg-transparent'}`} />
                          </div>
                          <div>
                            <p className="text-xs text-on-surface">{notif.message}</p>
                            <span className="text-[10px] text-on-surface-variant block mt-1">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & Logout dropdown/link */}
            <div className="flex items-center gap-3 border-l border-outline-variant pl-4">
              <div className="hidden lg:block text-right">
                <p className="text-sm font-semibold text-primary truncate max-w-[120px]">{user.name}</p>
                <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block font-bold">{user.role}</span>
              </div>
              <img 
                alt="User profile" 
                className="w-8 h-8 rounded-full object-cover border border-outline-variant cursor-pointer" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB4xcUQLtxFuuh_HswCnkgbAbhsiWKkVJyn5y2Fsouh3hib9bVJpdlOvT8Xe4tIkPf9sFemfs35dd_ihrPg8643XiTj4F6VrPXi6uPDpb2u3mkz_wQvFs2_DSqk7pIwrYRWGFJ0yQPdreno59DF8LTyHQu6JAYVCqrFDVXVu_ifsU7LBug8Sk8kU9oilDL3rFQb4HLkRWZMRmP7NVI97fZlhXdlXOBlhEYU7aiKBduLQsNOswBXICE"
              />
              <button 
                onClick={logout}
                className="text-on-surface-variant hover:text-error transition-colors p-2 rounded-full hover:bg-surface-variant cursor-pointer border-none bg-transparent"
                title="Log Out"
              >
                <span className="material-symbols-outlined text-[20px]">logout</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-stack-sm">
            <button 
              onClick={() => onNavigate('login')} 
              className="px-4 py-2 font-label-md text-label-md text-primary bg-transparent border border-outline rounded-full hover:bg-surface-container-low transition-colors duration-200 cursor-pointer"
            >
              Login
            </button>
            <button 
              onClick={() => onNavigate('login')} 
              className="px-4 py-2 font-label-md text-label-md text-on-primary bg-primary-container rounded-full hover:bg-primary transition-colors duration-200 border-none cursor-pointer"
            >
              Report Issue
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
