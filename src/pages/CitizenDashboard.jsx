import React, { useState, useEffect } from 'react';
import { getComplaints, rateComplaint, createComplaint } from '../../../api-service/complaints';
import StatusTimeline from '../components/StatusTimeline';
import MapSelector from '../components/MapSelector';

export default function CitizenDashboard({ onNavigate }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search/Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  // Active selected detail view
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  
  // Rating/Feedback state
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [ratingSubmitting, setRatingSubmitting] = useState(false);

  // Syncing status
  const [syncStatus, setSyncStatus] = useState('');

  const fetchCitizenComplaints = async () => {
    setLoading(true);
    try {
      const data = await getComplaints();
      setComplaints(data || []);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Unable to load complaints. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Offline queue syncing
  const checkAndSyncOfflineQueue = async () => {
    if (!navigator.onLine) return;
    const queue = JSON.parse(localStorage.getItem('offline_complaints_queue') || '[]');
    if (queue.length === 0) return;

    setSyncStatus('Syncing offline drafts...');
    let successCount = 0;

    for (const draft of queue) {
      try {
        await createComplaint(draft);
        successCount++;
      } catch (err) {
        console.error('Error syncing draft:', err);
      }
    }

    localStorage.removeItem('offline_complaints_queue');
    setSyncStatus(`Successfully synchronized ${successCount} offline reports!`);
    fetchCitizenComplaints();
    
    setTimeout(() => {
      setSyncStatus('');
    }, 4000);
  };

  useEffect(() => {
    fetchCitizenComplaints();
    checkAndSyncOfflineQueue();

    window.addEventListener('online', checkAndSyncOfflineQueue);
    return () => window.removeEventListener('online', checkAndSyncOfflineQueue);
  }, []);

  const handleRateSubmit = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setRatingSubmitting(true);
    try {
      await rateComplaint(selectedComplaint._id, rating, feedbackText);
      setComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? { ...c, rating, feedback: feedbackText } : c));
      setSelectedComplaint(prev => ({ ...prev, rating, feedback: feedbackText }));
      setFeedbackText('');
    } catch (err) {
      console.error('Error saving rating:', err);
      alert('Error submitting feedback. Please try again.');
    } finally {
      setRatingSubmitting(false);
    }
  };

  const filteredComplaints = complaints.filter((comp) => {
    const matchesSearch = comp.title.toLowerCase().includes(search.toLowerCase()) || 
                          comp.description.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? comp.status === statusFilter : true;
    const matchesCategory = categoryFilter ? comp.category === categoryFilter : true;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending': 
        return 'bg-tertiary-container text-on-tertiary-container';
      case 'Acknowledged': 
      case 'In Progress':
        return 'bg-secondary text-on-secondary';
      case 'Resolved': 
      case 'Closed':
        return 'bg-primary text-on-primary';
      case 'Rejected': 
        return 'bg-error-container text-on-error-container border border-error/20';
      default: 
        return 'bg-surface-container text-on-surface-variant';
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Roads': return 'add_road';
      case 'Garbage': return 'delete';
      case 'Streetlight': return 'bolt';
      case 'Water': return 'water_drop';
      default: return 'construction';
    }
  };

  return (
    <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg flex flex-col gap-stack-lg font-body-md text-left bg-background min-h-screen">
      
      {/* Sync Banner */}
      {syncStatus && (
        <div className="bg-primary/10 border border-outline-variant text-primary px-4 py-3 rounded-lg flex items-center justify-between text-sm animate-pulse">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
            <span>{syncStatus}</span>
          </div>
        </div>
      )}

      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-stack-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold">Welcome Back</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-stack-sm">Here's an overview of your recent civic engagements.</p>
        </div>
        <button 
          onClick={() => onNavigate('submit-complaint')}
          className="bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-colors rounded-full px-6 py-3 font-label-md text-label-md flex items-center gap-2 shadow-sm hover:shadow-md cursor-pointer border-none"
        >
          <span className="material-symbols-outlined">add</span>
          <span>Report new issue</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter items-start">
        {/* Left Side: Filter and List */}
        <div className="lg:col-span-2 flex flex-col gap-stack-md">
          
          {/* Filter Bar Card */}
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-4 flex flex-col md:flex-row gap-3 shadow-sm">
            <div className="relative flex-grow">
              <span className="material-symbols-outlined absolute left-3 top-3 text-on-surface-variant text-[20px]">search</span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaints by title..."
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-10 pr-4 py-2 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors placeholder:text-on-surface-variant"
              />
            </div>
            
            <div className="w-full md:w-48">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="Roads">Roads & Streets</option>
                <option value="Garbage">Garbage & Sanitation</option>
                <option value="Streetlight">Electricity / Streetlights</option>
                <option value="Water">Water & Utilities</option>
                <option value="Other">Other Category</option>
              </select>
            </div>
            
            <div className="w-full md:w-44">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Complaints List */}
          {loading ? (
            <div className="text-center py-12 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm">
              <span className="material-symbols-outlined animate-spin text-[32px] text-primary mb-2">sync</span>
              <p className="text-on-surface-variant text-sm">Loading complaints...</p>
            </div>
          ) : error ? (
            <div className="bg-error-container text-on-error-container p-6 rounded-lg border border-error/20 text-center shadow-sm">
              <span className="material-symbols-outlined text-[32px] mb-2">warning</span>
              <p className="text-sm">{error}</p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="text-center py-12 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[32px] mb-2">info</span>
              <p className="text-sm font-semibold">No complaints found matching filters</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredComplaints.map((comp) => (
                <div 
                  key={comp._id} 
                  onClick={() => setSelectedComplaint(comp)}
                  className={`bg-surface-container-lowest rounded-lg border p-stack-lg flex justify-between items-center gap-4 cursor-pointer shadow-sm hover:shadow-md transition-shadow group ${
                    selectedComplaint?._id === comp._id ? 'border-primary ring-1 ring-primary' : 'border-outline-variant'
                  }`}
                >
                  <div className="min-w-0 flex-grow text-left">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`font-label-md text-label-md px-3 py-0.5 rounded-full ${getStatusStyle(comp.status)}`}>
                        {comp.status}
                      </span>
                      <span className="text-xs text-on-surface-variant font-medium flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">{getCategoryIcon(comp.category)}</span>
                        {comp.category}
                      </span>
                      <span className="text-xs text-on-surface-variant font-mono">
                        {new Date(comp.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface mb-1 truncate">{comp.title}</h3>
                    <p className="text-body-sm text-body-sm text-on-surface-variant line-clamp-1">{comp.description}</p>
                  </div>
                  
                  {comp.images?.length > 0 ? (
                    <img 
                      src={comp.images[0]} 
                      alt="Evidence thumbnail" 
                      className="w-16 h-16 rounded-lg object-cover border border-outline-variant flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant flex-shrink-0">
                      <span className="material-symbols-outlined text-[24px] opacity-40">image</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Detailed Panel */}
        <div className="lg:col-span-1">
          {selectedComplaint ? (
            <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-lg flex flex-col gap-stack-lg sticky top-20 shadow-sm">
              
              {/* Header Details */}
              <div>
                <div className="flex justify-between items-start gap-2 mb-3">
                  <span className={`font-label-md text-label-md px-3 py-1 rounded-full ${getStatusStyle(selectedComplaint.status)}`}>
                    {selectedComplaint.status}
                  </span>
                  <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">{getCategoryIcon(selectedComplaint.category)}</span>
                    {selectedComplaint.category}
                  </span>
                </div>
                <h2 className="font-headline-sm text-headline-sm text-primary font-bold leading-tight">{selectedComplaint.title}</h2>
                <p className="text-xs text-on-surface-variant font-mono mt-1">ID: #{selectedComplaint._id.substring(selectedComplaint._id.length - 8)}</p>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-label-md text-label-md text-on-surface-variant uppercase mb-2">Issue Description</h4>
                <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant/50 text-body-sm text-on-surface leading-relaxed max-h-40 overflow-y-auto">
                  {selectedComplaint.description}
                </div>
              </div>

              {/* Evidence */}
              {selectedComplaint.images?.length > 0 && (
                <div>
                  <h4 className="font-label-md text-label-md text-on-surface-variant uppercase mb-2">Evidence Attached</h4>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {selectedComplaint.images.map((img, idx) => (
                      <a href={img} target="_blank" rel="noreferrer" key={idx} className="block flex-shrink-0">
                        <img 
                          src={img} 
                          alt="Evidence upload" 
                          className="w-16 h-16 rounded-lg border border-outline-variant object-cover hover:opacity-85 transition"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Map Location */}
              {selectedComplaint.location && (
                <div className="flex flex-col gap-2">
                  <h4 className="font-label-md text-label-md text-on-surface-variant uppercase flex items-center gap-1">
                    <span className="material-symbols-outlined text-secondary text-[16px]">location_on</span>
                    Location Pin
                  </h4>
                  <div className="map-container !h-[160px] relative z-10 border border-outline-variant overflow-hidden rounded-lg">
                    <MapSelector mode="display" location={selectedComplaint.location} />
                  </div>
                  <p className="text-xs text-on-surface-variant italic font-semibold">
                    {selectedComplaint.location.address}
                  </p>
                </div>
              )}

              {/* Citizen Rating & Review */}
              {['Resolved', 'Closed'].includes(selectedComplaint.status) && (
                <div className="border-t border-outline-variant pt-4 flex flex-col gap-3">
                  <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Resolution Review</h4>
                  
                  {selectedComplaint.rating ? (
                    <div className="bg-surface-container p-3 rounded-lg border border-outline-variant">
                      <div className="flex items-center gap-1 text-[#e7a61a] mb-1">
                        {[...Array(5)].map((_, i) => (
                          <span 
                            key={i} 
                            className="material-symbols-outlined text-[16px] fill-icon"
                            style={{ color: i < selectedComplaint.rating ? '#e7a61a' : '#c1c7d0' }}
                          >
                            star
                          </span>
                        ))}
                        <span className="text-xs font-bold ml-1 text-on-surface">{selectedComplaint.rating} / 5</span>
                      </div>
                      <p className="text-xs text-on-surface-variant italic">"{selectedComplaint.feedback || 'No comments left'}"</p>
                    </div>
                  ) : (
                    <form onSubmit={handleRateSubmit} className="flex flex-col gap-3">
                      <div>
                        <span className="text-xs text-on-surface-variant block mb-1">Rate resolution satisfaction:</span>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              type="button"
                              key={star}
                              onClick={() => setRating(star)}
                              className="p-1 hover:scale-110 transition bg-transparent border-none cursor-pointer"
                            >
                              <span 
                                className="material-symbols-outlined text-[24px] fill-icon"
                                style={{ color: star <= rating ? '#e7a61a' : '#c1c7d0' }}
                              >
                                star
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <input
                        type="text"
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Resolution comments (optional)..."
                        className="w-full bg-surface border border-outline-variant rounded px-3 py-2 text-xs focus:outline-none focus:border-primary"
                      />
                      <button 
                        type="submit" 
                        disabled={ratingSubmitting} 
                        className="w-full bg-secondary text-on-secondary hover:bg-[#004f4f] py-2 rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer border-none"
                      >
                        {ratingSubmitting ? 'Submitting...' : 'Submit Feedback'}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* Status Log Timeline */}
              <div className="border-t border-outline-variant pt-4 flex flex-col gap-3">
                <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Status Timeline</h4>
                <div className="max-h-40 overflow-y-auto">
                  <StatusTimeline history={selectedComplaint.statusHistory} />
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-lg border border-dashed border-outline-variant/60 p-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[32px] opacity-40 mb-2">assignment_late</span>
              <p className="text-sm font-semibold">Select a complaint from the list to display details and status updates</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
