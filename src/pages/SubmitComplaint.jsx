import React, { useState, useEffect } from 'react';
import MapSelector from '../components/MapSelector';
import { createComplaint } from '../../../api-service/complaints';
import { useAuth } from '../context/AuthContext';
import { Geolocation } from '@capacitor/geolocation';

export default function SubmitComplaint({ onNavigate }) {
  const { user } = useAuth();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Roads');
  const [images, setImages] = useState([]); // Base64 compressed images
  
  const [location, setLocation] = useState({ lat: 12.9716, lng: 77.5946 }); // Default center
  const [address, setAddress] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Monitor connectivity
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Capture GPS Location
  const handleGPSCapture = async () => {
    setGpsLoading(true);
    setError('');
    const isCapacitor = window.Capacitor && window.Capacitor.isNativePlatform();
    
    try {
      let coords;
      if (isCapacitor) {
        const position = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 10000
        });
        coords = position.coords;
      } else {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000
          });
        });
        coords = position.coords;
      }
      
      const newLoc = { lat: coords.latitude, lng: coords.longitude };
      setLocation(newLoc);
      
      // Reverse-geocoding (OpenStreetMap API)
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLoc.lat}&lon=${newLoc.lng}`);
        const data = await response.json();
        if (data && data.display_name) {
          setAddress(data.display_name);
        } else {
          setAddress(`GPS: ${newLoc.lat.toFixed(5)}, ${newLoc.lng.toFixed(5)}`);
        }
      } catch (geocodeErr) {
        setAddress(`GPS: ${newLoc.lat.toFixed(5)}, ${newLoc.lng.toFixed(5)}`);
      }
    } catch (err) {
      console.error('GPS Geolocation Error:', err);
      setError('Unable to capture GPS location. Please drop a pin manually on the map.');
    } finally {
      setGpsLoading(false);
    }
  };

  useEffect(() => {
    handleGPSCapture();
  }, []);

  // Client-side image compression
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.src = reader.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const max_size = 800; // max size in px
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > max_size) {
              height *= max_size / width;
              width = max_size;
            }
          } else {
            if (height > max_size) {
              width *= max_size / height;
              height = max_size;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setImages((prev) => [...prev, compressedBase64]);
        };
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLocationChange = (newCoords) => {
    setLocation(newCoords);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    const complaintData = {
      title,
      description,
      category,
      images,
      location: {
        lat: location.lat,
        lng: location.lng,
        address: address || `Latitude: ${location.lat}, Longitude: ${location.lng}`
      }
    };

    if (isOffline) {
      try {
        const queue = JSON.parse(localStorage.getItem('offline_complaints_queue') || '[]');
        queue.push(complaintData);
        localStorage.setItem('offline_complaints_queue', JSON.stringify(queue));
        setMessage('You are offline! Complaint saved locally and will automatically sync when connection returns.');
        
        setTitle('');
        setDescription('');
        setImages([]);
      } catch (err) {
        setError('Error saving complaint draft locally.');
      } finally {
        setSubmitting(false);
      }
    } else {
      try {
        const response = await createComplaint(complaintData);
        setMessage(
          `Complaint submitted successfully! ${
            response.duplicateDetected 
              ? `Note: A potential duplicate was detected nearby: "${response.duplicateDetected.title}"` 
              : ''
          }`
        );
        
        setTitle('');
        setDescription('');
        setImages([]);
        
        setTimeout(() => {
          onNavigate('dashboard');
        }, 2000);
      } catch (err) {
        console.error('Submission error:', err);
        setError(err.response?.data?.message || 'Server error submitting complaint.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg md:py-12 bg-background min-h-screen text-left font-body-md">
      <div className="max-w-3xl mx-auto flex flex-col gap-stack-lg">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-center md:text-left">
          <div>
            <h1 className="font-headline-xl text-headline-lg-mobile md:text-headline-xl text-primary font-bold mb-2">Submit a New Report</h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">Help us keep our community safe and functioning by reporting local issues.</p>
          </div>
          <button 
            type="button"
            onClick={() => onNavigate('dashboard')} 
            className="px-4 py-2 font-label-md text-label-md text-primary bg-transparent border border-outline rounded-full hover:bg-surface-container-low transition-colors duration-200 cursor-pointer"
          >
            Cancel
          </button>
        </div>

        {/* Connectivity or Notification Alerts */}
        {isOffline && (
          <div className="bg-tertiary-container border border-outline-variant text-on-tertiary-container p-4 rounded-lg flex items-center gap-3 text-sm">
            <span className="material-symbols-outlined">wifi_off</span>
            <div>
              <span className="font-semibold">Offline Mode Active.</span> Any complaints filed now will be cached locally on your device and synchronized automatically when your network connection returns.
            </div>
          </div>
        )}

        {message && (
          <div className="bg-primary/10 border border-outline-variant text-primary p-4 rounded-lg flex items-center gap-3 text-sm font-semibold">
            <span className="material-symbols-outlined">check_circle</span>
            <div>{message}</div>
          </div>
        )}

        {error && (
          <div className="bg-error-container text-on-error-container border border-error/20 p-4 rounded-lg flex items-center gap-3 text-sm">
            <span className="material-symbols-outlined">error</span>
            <div>{error}</div>
          </div>
        )}

        {/* Form Container */}
        <div className="bg-surface-container-lowest rounded-lg shadow-sm border border-outline-variant/30 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-margin-mobile md:p-stack-lg flex flex-col gap-stack-lg">
            
            {/* Section 1: Details */}
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2 border-b border-surface-variant pb-2 font-bold">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>edit_document</span>
                Issue Details
              </h2>
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase mb-2" htmlFor="report-title">Title</label>
                <input 
                  className="w-full bg-surface border border-outline-variant rounded-md px-4 py-3 font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline" 
                  id="report-title" 
                  placeholder="Brief summary of the issue (e.g., Pothole on Main St)" 
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block font-label-md text-label-md text-on-surface-variant uppercase mb-2" htmlFor="report-desc">Description</label>
                <textarea 
                  className="w-full bg-surface border border-outline-variant rounded-md px-4 py-3 font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline resize-y" 
                  id="report-desc" 
                  placeholder="Provide more details to help our teams locate and resolve the issue quickly..." 
                  rows="4"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            {/* Section 2: Categories */}
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2 border-b border-surface-variant pb-2 font-bold">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>category</span>
                Category
              </h2>
              <label className="block font-label-md text-label-md text-on-surface-variant uppercase mb-1">Select the relevant department</label>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { id: 'Roads', label: 'Roads & Streets', icon: 'add_road' },
                  { id: 'Water', label: 'Water & Utilities', icon: 'water_drop' },
                  { id: 'Streetlight', label: 'Electricity', icon: 'bolt' },
                  { id: 'Garbage', label: 'Sanitation', icon: 'delete' }
                ].map((item) => (
                  <label key={item.id} className="cursor-pointer relative">
                    <input 
                      type="radio" 
                      name="category" 
                      value={item.id} 
                      checked={category === item.id}
                      onChange={() => setCategory(item.id)}
                      className="peer sr-only" 
                    />
                    <div className="h-full flex flex-col items-center justify-center p-4 rounded-md border-2 border-outline-variant bg-surface-container-lowest peer-checked:border-primary peer-checked:bg-primary/5 hover:border-primary/50 transition-all text-center gap-2">
                      <span className="material-symbols-outlined text-primary text-3xl">{item.icon}</span>
                      <span className="font-label-md text-label-md text-on-surface font-semibold">{item.label}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Section 3: Location */}
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2 border-b border-surface-variant pb-2 font-bold">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>location_on</span>
                Location
              </h2>
              
              <div className="relative w-full h-64 rounded-md border border-outline-variant overflow-hidden group">
                {/* Map frame */}
                <div className="absolute inset-0 z-10 w-full h-full">
                  <MapSelector 
                    mode="interactive" 
                    location={location} 
                    onLocationChange={handleLocationChange} 
                  />
                </div>
              </div>
              
              <div className="flex justify-between items-center gap-2 mt-2">
                <span className="text-xs text-on-surface-variant font-medium">Capture coordinates automatically:</span>
                <button
                  type="button"
                  onClick={handleGPSCapture}
                  disabled={gpsLoading}
                  className="text-xs text-secondary font-semibold flex items-center gap-1 hover:underline cursor-pointer border-none bg-transparent"
                >
                  <span className={`material-symbols-outlined text-[16px] ${gpsLoading ? 'animate-spin' : ''}`}>my_location</span>
                  {gpsLoading ? 'Locating...' : 'Recenter GPS'}
                </button>
              </div>

              <input 
                className="w-full bg-surface border border-outline-variant rounded-md px-4 py-3 font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-outline mt-2" 
                placeholder="Or enter landmark / street details manually..." 
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {/* Section 4: Upload */}
            <div className="flex flex-col gap-4">
              <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-2 border-b border-surface-variant pb-2 font-bold">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 0" }}>photo_camera</span>
                Evidence
              </h2>
              
              <label className="w-full border-2 border-dashed border-outline-variant rounded-md p-stack-lg text-center bg-surface hover:bg-surface-container-low hover:border-primary transition-all cursor-pointer group flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-outline-variant group-hover:text-primary mb-2 transition-colors">cloud_upload</span>
                <p className="font-body-md text-body-md text-on-surface mb-1 font-semibold">Drag and drop a photo here, or click to browse</p>
                <p className="font-label-md text-label-md text-on-surface-variant uppercase">JPG, PNG up to 10MB</p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {/* Photo Preview Gallery */}
              {images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1 mt-2">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-outline-variant flex-shrink-0">
                      <img src={img} alt="Evidence preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1 right-1 bg-error text-on-error rounded-full w-5 h-5 text-xs flex items-center justify-center font-bold border-none cursor-pointer hover:bg-error/90"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-stack-md border-t border-surface-variant mt-4">
              <button 
                className="w-full bg-primary text-on-primary py-4 rounded-md font-label-md text-label-md uppercase tracking-wide hover:bg-primary-container active:scale-[0.99] transition-all flex justify-center items-center gap-2 shadow-sm border-none cursor-pointer" 
                type="submit"
                disabled={submitting}
              >
                <span>{submitting ? 'Submitting...' : isOffline ? 'Save Complaint Draft Offline' : 'Submit Report'}</span>
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 0" }}>send</span>
              </button>
            </div>
            
          </form>
        </div>
      </div>
    </div>
  );
}
