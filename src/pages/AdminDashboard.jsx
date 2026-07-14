import React, { useState, useEffect } from 'react';
import { getComplaints, updateComplaintStatus, assignComplaint } from '../../../api-service/complaints';
import { getDashboardStats, getDepartments, createDepartment } from '../../../api-service/admin';
import StatusTimeline from '../components/StatusTimeline';
import MapSelector from '../components/MapSelector';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  
  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({ counters: {}, categoryStats: [], averageResolutionTimeHours: 0, staff: [] });
  const [departments, setDepartments] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'reports', 'users'

  // Search & Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Selected details
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  // Status adjustment & assignment
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [statusSubmitting, setStatusSubmitting] = useState(false);
  const [assigneeId, setAssigneeId] = useState('');
  const [assignSubmitting, setAssignSubmitting] = useState(false);

  // Super Admin Department modal
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptCats, setNewDeptCats] = useState([]);
  const [deptSubmitting, setDeptSubmitting] = useState(false);

  // User Provisioning form state
  const [provFirstName, setProvFirstName] = useState('');
  const [provLastName, setProvLastName] = useState('');
  const [provEmail, setProvEmail] = useState('');
  const [provPassword, setProvPassword] = useState('');
  const [provRole, setProvRole] = useState('officer');
  const [provDept, setProvDept] = useState('');
  const [provSubmitting, setProvSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const [complaintsData, statsData, deptsData] = await Promise.all([
        getComplaints(),
        getDashboardStats(),
        getDepartments()
      ]);
      setComplaints(complaintsData || []);
      setStats(statsData || { counters: {}, categoryStats: [], averageResolutionTimeHours: 0, staff: [] });
      setDepartments(deptsData || []);
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
      setError('Unable to fetch admin statistics or complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStatusChange = async (e) => {
    e.preventDefault();
    if (!selectedComplaint || !newStatus) return;
    setStatusSubmitting(true);
    try {
      await updateComplaintStatus(selectedComplaint._id, newStatus, statusNote);
      setComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? { ...c, status: newStatus } : c));
      setSelectedComplaint(prev => ({ ...prev, status: newStatus }));
      setStatusNote('');
      const updatedStats = await getDashboardStats();
      setStats(updatedStats);
    } catch (err) {
      console.error('Error updating complaint status:', err);
      alert(err.response?.data?.message || 'Error updating status');
    } finally {
      setStatusSubmitting(false);
    }
  };

  const handleAssignChange = async (e) => {
    e.preventDefault();
    if (!selectedComplaint || !assigneeId) return;
    setAssignSubmitting(true);
    try {
      const result = await assignComplaint(selectedComplaint._id, assigneeId);
      const updatedComplaint = result.complaint;
      
      setComplaints(prev => prev.map(c => c._id === selectedComplaint._id ? { 
        ...c, 
        assignedTo: stats.staff.find(s => s._id === assigneeId), 
        status: updatedComplaint.status 
      } : c));
      
      setSelectedComplaint(prev => ({ 
        ...prev, 
        assignedTo: stats.staff.find(s => s._id === assigneeId), 
        status: updatedComplaint.status 
      }));
      
      const updatedStats = await getDashboardStats();
      setStats(updatedStats);
    } catch (err) {
      console.error('Error assigning staff:', err);
      alert('Error assigning complaint');
    } finally {
      setAssignSubmitting(false);
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!newDeptName) return;
    setDeptSubmitting(true);
    try {
      await createDepartment({ name: newDeptName, categories: newDeptCats });
      const updatedDepts = await getDepartments();
      setDepartments(updatedDepts);
      setShowDeptModal(false);
      setNewDeptName('');
      setNewDeptCats([]);
    } catch (err) {
      console.error('Error creating department:', err);
      alert(err.response?.data?.message || 'Error creating department');
    } finally {
      setDeptSubmitting(false);
    }
  };

  const handleProvisionUser = async (e) => {
    e.preventDefault();
    setProvSubmitting(true);
    // Mimic provisioning submit as per JS
    setTimeout(async () => {
      alert(`User ${provFirstName} ${provLastName} provisioned successfully.`);
      setProvFirstName('');
      setProvLastName('');
      setProvEmail('');
      setProvPassword('');
      setProvRole('officer');
      setProvDept('');
      setProvSubmitting(false);
      // Reload stats/staff
      const updatedStats = await getDashboardStats();
      setStats(updatedStats);
    }, 1500);
  };

  const toggleDeptCategory = (cat) => {
    if (newDeptCats.includes(cat)) {
      setNewDeptCats(prev => prev.filter(c => c !== cat));
    } else {
      setNewDeptCats(prev => [...prev, cat]);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Pending': return 'bg-tertiary-container text-on-tertiary-container';
      case 'Acknowledged': 
      case 'In Progress':
        return 'bg-secondary text-on-secondary';
      case 'Resolved': 
      case 'Closed':
        return 'bg-primary text-on-primary';
      case 'Rejected': return 'bg-error-container text-on-error-container border border-error/20';
      default: return 'bg-surface-container text-on-surface-variant';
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

  const filteredComplaints = complaints.filter((comp) => {
    const matchesSearch = comp.title.toLowerCase().includes(search.toLowerCase()) || 
                          comp.description.toLowerCase().includes(search.toLowerCase()) ||
                          (comp.submittedBy?.name || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter ? comp.status === statusFilter : true;
    const matchesCategory = categoryFilter ? comp.category === categoryFilter : true;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="bg-background text-on-background font-body-md text-body-md flex h-screen overflow-hidden antialiased">
      
      {/* Fixed Left Sidebar */}
      <nav className="w-64 bg-primary text-white flex flex-col h-full py-stack-lg shadow-lg shrink-0 z-50">
        <div className="px-gutter mb-stack-lg flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full mb-stack-sm overflow-hidden border-2 border-white/20">
            <img 
              alt="Officer Profile" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA_1Gh0G2HfUOKqS-X_Lg9pY2w4VUHKtEey8Y2MpOCU7PgSbaYZyvVq-VQTuKrxfvkPZyq9NkLDscSlwNuW3nSu4Gs1TQ7_2rh02Z8eMKviYDu-_IsMjv6g0L-viae9lu6TaYj2iaSMmgvGoBnDlyrZObn2NWrqGsEyUNNov6XPws6p-k3T-y54djztmSvBR2ymAzuZcTYc8-e3zIVwVScPn48j_tbLwO8yTTocMjCg9zZYBzRYWEU"
            />
          </div>
          <h1 className="font-headline-sm text-headline-sm font-extrabold text-white">CivicConnect</h1>
          <p className="font-label-md text-label-md text-primary-fixed-dim uppercase tracking-wider">Staff Portal</p>
        </div>

        <div className="flex-grow overflow-y-auto">
          <ul className="flex flex-col space-y-1">
            <li>
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left border-none bg-transparent ${
                  activeTab === 'dashboard' ? 'bg-secondary text-white border-l-4 border-secondary-fixed font-bold' : 'text-on-primary/70 hover:bg-primary-container/20 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined">dashboard</span>
                <span className="font-label-md text-label-md">Dashboard</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left border-none bg-transparent ${
                  activeTab === 'reports' ? 'bg-secondary text-white border-l-4 border-secondary-fixed font-bold' : 'text-on-primary/70 hover:bg-primary-container/20 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined">assignment</span>
                <span className="font-label-md text-label-md">Reports</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-3 px-4 py-3 cursor-pointer text-left border-none bg-transparent ${
                  activeTab === 'users' ? 'bg-secondary text-white border-l-4 border-secondary-fixed font-bold' : 'text-on-primary/70 hover:bg-primary-container/20 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined">group</span>
                <span className="font-label-md text-label-md">Users</span>
              </button>
            </li>
          </ul>
        </div>

        {/* Dispatch & Logout */}
        <div className="px-4 mt-auto flex flex-col gap-2">
          <button className="w-full bg-error text-on-error font-label-md text-label-md py-3 px-4 rounded-full flex justify-center items-center gap-2 hover:bg-error/95 transition-colors shadow-sm cursor-pointer border-none">
            <span className="material-symbols-outlined">emergency</span>
            <span>Emergency Dispatch</span>
          </button>
          <button 
            onClick={logout}
            className="w-full bg-transparent border border-white/20 text-white font-label-md text-label-md py-2.5 px-4 rounded-full flex justify-center items-center gap-2 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow p-margin-desktop overflow-y-auto h-full flex flex-col gap-gutter text-left">
        
        {activeTab === 'dashboard' && (
          <>
            {/* Dashboard Header */}
            <header className="flex justify-between items-center mb-stack-sm">
              <div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">Dashboard Overview</h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">Real-time metrics and system management.</p>
              </div>
              <div className="flex gap-2">
                {user.role === 'Super Admin' && (
                  <button 
                    onClick={() => setShowDeptModal(true)} 
                    className="px-4 py-2 bg-secondary text-on-secondary rounded-full font-label-md text-label-md hover:bg-[#004f4f] transition-colors border-none cursor-pointer flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">add</span>
                    <span>Manage Departments</span>
                  </button>
                )}
                <button 
                  onClick={fetchDashboardData} 
                  className="px-4 py-2 border border-outline-variant text-primary rounded-full font-label-md text-label-md hover:bg-surface-container-low transition-colors cursor-pointer bg-transparent"
                >
                  <span className="material-symbols-outlined text-sm mr-1">sync</span>
                  Reload
                </button>
              </div>
            </header>

            {/* Stats Counters Row */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter">
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-stack-md">
                  <div className="w-12 h-12 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                    <span className="material-symbols-outlined">assignment</span>
                  </div>
                  <span className="text-secondary font-label-md text-label-md bg-secondary-fixed/20 px-2.5 py-0.5 rounded-full font-semibold">Active</span>
                </div>
                <div>
                  <h3 className="font-headline-xl text-headline-xl text-on-surface font-bold">
                    {loading ? '...' : complaints.length}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Total Reports</p>
                </div>
              </div>
              
              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-stack-md">
                  <div className="w-12 h-12 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-container">
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                  <span className="text-secondary font-label-md text-label-md bg-secondary-fixed/20 px-2.5 py-0.5 rounded-full font-semibold">Resolved</span>
                </div>
                <div>
                  <h3 className="font-headline-xl text-headline-xl text-on-surface font-bold">
                    {loading ? '...' : (stats.counters?.Resolved || 0) + (stats.counters?.Closed || 0)}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Reports Solved</p>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-stack-md">
                  <div className="w-12 h-12 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-container">
                    <span className="material-symbols-outlined">local_police</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md bg-surface-variant px-2.5 py-0.5 rounded-full font-semibold">On Shift</span>
                </div>
                <div>
                  <h3 className="font-headline-xl text-headline-xl text-on-surface font-bold">
                    {loading ? '...' : stats.staff?.length || 0}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Active Staff Officers</p>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-md shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-stack-md">
                  <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface">
                    <span className="material-symbols-outlined">schedule</span>
                  </div>
                  <span className="text-on-surface-variant font-label-md text-label-md bg-surface-variant px-2.5 py-0.5 rounded-full font-semibold">Pending</span>
                </div>
                <div>
                  <h3 className="font-headline-xl text-headline-xl text-on-surface font-bold">
                    {loading ? '...' : stats.counters?.Pending || 0}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Pending Review</p>
                </div>
              </div>
            </section>

            {/* Bento Grid: Charts & Users */}
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter flex-grow min-h-0">
              
              {/* Bar Chart of categories */}
              <div className="lg:col-span-2 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm flex flex-col overflow-hidden">
                <div className="px-stack-md py-stack-sm border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Reports by Department</h3>
                </div>
                <div className="flex-grow p-stack-md flex items-end gap-4 relative min-h-[300px]">
                  {/* Y lines */}
                  <div className="absolute inset-0 p-stack-md flex flex-col justify-between pointer-events-none z-0">
                    <div className="w-full border-t border-surface-variant flex-grow"></div>
                    <div className="w-full border-t border-surface-variant flex-grow"></div>
                    <div className="w-full border-t border-surface-variant flex-grow"></div>
                    <div className="w-full border-t border-outline-variant"></div>
                  </div>
                  
                  {/* Category Bars */}
                  {stats.categoryStats?.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-on-surface-variant z-10">No report category data available.</div>
                  ) : (
                    stats.categoryStats.map((item, idx) => {
                      const maxCount = Math.max(...stats.categoryStats.map(s => s.count), 1);
                      const heightPercent = Math.max(10, Math.min(90, (item.count / maxCount) * 100));
                      const barColors = ['bg-primary', 'bg-secondary', 'bg-primary-container', 'bg-surface-tint', 'bg-outline'];
                      return (
                        <div key={idx} className="relative z-10 flex-1 flex flex-col items-center justify-end h-full group">
                          <div className={`w-12 md:w-16 rounded-t-sm transition-all duration-300 group-hover:opacity-85 ${barColors[idx % barColors.length]}`} style={{ height: `${heightPercent}%` }}></div>
                          <span className="font-label-md text-label-md text-on-surface-variant mt-stack-sm uppercase tracking-wider">{item._id}</span>
                          <div className="absolute bottom-[90%] mb-2 opacity-0 group-hover:opacity-100 transition-opacity bg-inverse-surface text-inverse-on-surface font-label-md text-label-md px-2 py-1 rounded shadow-sm">
                            {item.count} reports
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Staff table */}
              <div className="lg:col-span-1 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm flex flex-col overflow-hidden">
                <div className="px-stack-md py-stack-sm border-b border-outline-variant flex justify-between items-center bg-surface-container-low">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Recent Users</h3>
                </div>
                
                <div className="flex-grow overflow-y-auto max-h-[350px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface font-label-md text-label-md text-on-surface-variant border-b border-surface-variant sticky top-0 z-20">
                      <tr>
                        <th className="py-3 px-4 font-semibold uppercase tracking-wider">User</th>
                        <th className="py-3 px-4 font-semibold uppercase tracking-wider">Role</th>
                      </tr>
                    </thead>
                    <tbody className="font-body-sm text-body-sm text-on-surface divide-y divide-surface-variant">
                      {stats.staff?.map((staffMember) => (
                        <tr key={staffMember._id} className="hover:bg-surface-container-low transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-label-md font-bold">
                                {staffMember.name.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-on-surface leading-tight">{staffMember.name}</p>
                                <p className="text-on-surface-variant text-[11px] font-mono">{staffMember.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-label-md text-[10px] uppercase font-bold">
                              {staffMember.role}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="p-3 border-t border-surface-variant bg-surface text-center">
                  <button 
                    onClick={() => setActiveTab('users')}
                    className="text-primary font-label-md text-label-md hover:underline w-full py-1 cursor-pointer border-none bg-transparent font-bold"
                  >
                    View All Users
                  </button>
                </div>
              </div>

            </section>
          </>
        )}

        {activeTab === 'reports' && (
          <>
            {/* Reports Tab Layout */}
            <header className="flex justify-between items-center mb-stack-sm">
              <div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">Reports Management</h2>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">Review filings and trigger operational statuses.</p>
              </div>
              <button 
                onClick={fetchDashboardData} 
                className="px-4 py-2 border border-outline-variant text-primary rounded-full font-label-md text-label-md hover:bg-surface-container-low transition-colors cursor-pointer bg-transparent"
              >
                <span className="material-symbols-outlined text-sm mr-1">sync</span>
                Reload
              </button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              
              {/* Filter and List Column */}
              <div className="lg:col-span-2 flex flex-col gap-stack-md">
                
                {/* Search / Filter Card */}
                <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-4 flex flex-col md:flex-row gap-3 shadow-sm">
                  <div className="relative flex-grow">
                    <span className="material-symbols-outlined absolute left-3 top-3 text-on-surface-variant text-[20px]">search</span>
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search reports by title, contents or citizen name..."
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

                {/* Complaint Listings */}
                {loading ? (
                  <div className="text-center py-12 bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm">
                    <span className="material-symbols-outlined animate-spin text-[32px] text-primary mb-2">sync</span>
                    <p className="text-on-surface-variant text-sm">Refreshing filings...</p>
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
                        onClick={() => {
                          setSelectedComplaint(comp);
                          setNewStatus(comp.status);
                          setAssigneeId(comp.assignedTo?._id || '');
                        }}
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
                          <div className="flex items-center gap-4 text-xs text-on-surface-variant mt-2 font-semibold">
                            <span>Reporter: <span className="text-on-surface font-bold">{comp.submittedBy?.name || 'Anonymous'}</span></span>
                            {comp.assignedTo && (
                              <span className="flex items-center gap-1 text-primary">
                                <span className="material-symbols-outlined text-[14px] fill-icon">badge</span>
                                Assigned: {comp.assignedTo.name}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">chevron_right</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Detail Operations Panel Column */}
              <div className="lg:col-span-1">
                {selectedComplaint ? (
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-stack-lg flex flex-col gap-stack-lg sticky top-20 shadow-sm">
                    
                    {/* Header */}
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
                      <div className="text-xs text-on-surface-variant mt-1.5 space-y-0.5 font-mono">
                        <p>Citizen: {selectedComplaint.submittedBy?.name || 'Anonymous'} ({selectedComplaint.submittedBy?.phone || 'No Phone'})</p>
                        <p>ID: #{selectedComplaint._id.substring(selectedComplaint._id.length - 8)}</p>
                      </div>
                    </div>

                    {/* Status workflow controller */}
                    <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
                      <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Update pipeline status</h4>
                      <form onSubmit={handleStatusChange} className="flex flex-col gap-3">
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Acknowledged">Acknowledged</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                        <input
                          type="text"
                          required
                          value={statusNote}
                          onChange={(e) => setStatusNote(e.target.value)}
                          placeholder="Note (e.g. Dispatched electrical crew)..."
                          className="w-full bg-surface border border-outline-variant rounded px-3 py-2 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        />
                        <button 
                          type="submit" 
                          disabled={statusSubmitting}
                          className="w-full bg-primary text-on-primary py-2 rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer border-none"
                        >
                          {statusSubmitting ? 'Updating status...' : 'Update Status'}
                        </button>
                      </form>
                    </div>

                    {/* Assign staff */}
                    <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
                      <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Assign staff officer</h4>
                      <form onSubmit={handleAssignChange} className="flex flex-col gap-3">
                        <select
                          value={assigneeId}
                          onChange={(e) => setAssigneeId(e.target.value)}
                          className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary cursor-pointer"
                        >
                          <option value="">Unassigned</option>
                          {stats.staff?.map((s) => (
                            <option key={s._id} value={s._id}>{s.name} ({s.role})</option>
                          ))}
                        </select>
                        <button 
                          type="submit" 
                          disabled={assignSubmitting || !assigneeId}
                          className="w-full bg-secondary text-on-secondary hover:bg-[#004f4f] py-2 rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer border-none"
                        >
                          {assignSubmitting ? 'Assigning staff...' : 'Assign Staff'}
                        </button>
                      </form>
                    </div>

                    {/* Description */}
                    <div>
                      <h4 className="font-label-md text-label-md text-on-surface-variant uppercase mb-2">Description</h4>
                      <div className="bg-surface-container-low p-3 rounded-lg border border-outline-variant text-body-sm text-on-surface leading-relaxed max-h-40 overflow-y-auto">
                        {selectedComplaint.description}
                      </div>
                    </div>

                    {/* Photos */}
                    {selectedComplaint.images?.length > 0 && (
                      <div>
                        <h4 className="font-label-md text-label-md text-on-surface-variant uppercase mb-2">Evidence Attached</h4>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                          {selectedComplaint.images.map((img, idx) => (
                            <a href={img} target="_blank" rel="noreferrer" key={idx} className="block flex-shrink-0">
                              <img 
                                src={img} 
                                alt="Evidence" 
                                className="w-16 h-16 rounded-lg border border-outline-variant object-cover hover:opacity-85 transition"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Map GPS coordinates */}
                    {selectedComplaint.location && (
                      <div className="flex flex-col gap-2">
                        <h4 className="font-label-md text-label-md text-on-surface-variant uppercase flex items-center gap-1">
                          <span className="material-symbols-outlined text-secondary text-[16px]">location_on</span>
                          GPS Location
                        </h4>
                        <div className="map-container !h-[150px] relative z-10 border border-outline-variant overflow-hidden rounded-lg">
                          <MapSelector mode="display" location={selectedComplaint.location} />
                        </div>
                        <p className="text-[11px] text-on-surface-variant italic font-semibold leading-tight">
                          {selectedComplaint.location.address}
                        </p>
                      </div>
                    )}

                    {/* Reviews */}
                    {selectedComplaint.rating && (
                      <div className="border-t border-outline-variant pt-4 bg-primary/5 p-3 rounded-lg border border-outline-variant">
                        <h4 className="font-label-md text-label-md text-primary uppercase mb-1 flex items-center gap-1 font-bold">
                          <span className="material-symbols-outlined text-[16px]">shield_check</span>
                          Citizen Satisfaction Review
                        </h4>
                        <div className="flex items-center gap-1 text-[#e7a61a] mb-1">
                          {[...Array(5)].map((_, i) => (
                            <span 
                              key={i} 
                              className="material-symbols-outlined text-[14px] fill-icon"
                              style={{ color: i < selectedComplaint.rating ? '#e7a61a' : '#c1c7d0' }}
                            >
                              star
                            </span>
                          ))}
                          <span className="text-xs font-bold text-on-surface ml-1">{selectedComplaint.rating}/5 Stars</span>
                        </div>
                        <p className="text-xs text-on-surface-variant italic">"{selectedComplaint.feedback || 'No comments left'}"</p>
                      </div>
                    )}

                    {/* Status Log Timeline */}
                    <div className="border-t border-outline-variant pt-4 flex flex-col gap-3">
                      <h4 className="font-label-md text-label-md text-on-surface-variant uppercase">Operational Timeline</h4>
                      <div className="max-h-40 overflow-y-auto">
                        <StatusTimeline history={selectedComplaint.statusHistory} />
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="bg-surface-container-lowest rounded-lg border border-dashed border-outline-variant/60 p-12 text-center text-on-surface-variant">
                    <span className="material-symbols-outlined text-[32px] opacity-40 mb-2">assignment_late</span>
                    <p className="text-sm font-semibold">Select a complaint from the list to display details and trigger operations</p>
                  </div>
                )}
              </div>

            </div>
          </>
        )}

        {activeTab === 'users' && (
          <>
            {/* Users Tab - Provisions & Management */}
            <header className="flex justify-between items-center mb-stack-sm shrink-0">
              <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">User Management</h2>
            </header>

            <div className="flex-1 flex justify-center items-start overflow-y-auto mt-2">
              <div className="w-full max-w-2xl bg-surface-container-lowest rounded-lg border border-outline-variant shadow-sm p-stack-lg relative overflow-hidden text-left">
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-secondary-container rounded-bl-full opacity-10 pointer-events-none"></div>
                
                <div className="mb-8 relative z-10">
                  <h3 className="font-headline-md text-headline-md text-primary font-bold">Add New User</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-2">Provision a new account for civic staff or administrators. Ensure role assignments are accurate for access control.</p>
                </div>
                
                <form onSubmit={handleProvisionUser} className="space-y-6 relative z-10" id="addUserForm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="firstName">First Name</label>
                      <input 
                        className="w-full bg-surface-bright border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                        id="firstName" 
                        placeholder="Jane" 
                        required 
                        type="text"
                        value={provFirstName}
                        onChange={(e) => setProvFirstName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="lastName">Last Name</label>
                      <input 
                        className="w-full bg-surface-bright border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                        id="lastName" 
                        placeholder="Doe" 
                        required 
                        type="text"
                        value={provLastName}
                        onChange={(e) => setProvLastName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="email">Email Address</label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-[18px]">mail</span>
                        <input 
                          className="w-full bg-surface-bright border border-outline-variant rounded pl-10 pr-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                          id="email" 
                          placeholder="officer@city.gov" 
                          required 
                          type="email"
                          value={provEmail}
                          onChange={(e) => setProvEmail(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="password">Temporary Password</label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-[18px]">key</span>
                        <input 
                          className="w-full bg-surface-bright border border-outline-variant rounded pl-10 pr-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors" 
                          id="password" 
                          placeholder="••••••••" 
                          required 
                          type="password"
                          value={provPassword}
                          onChange={(e) => setProvPassword(e.target.value)}
                        />
                      </div>
                      <p className="font-body-sm text-body-sm text-outline mt-1 text-xs">User will be prompted to reset upon login.</p>
                    </div>
                  </div>

                  <div className="w-full h-px bg-outline-variant/50 my-8"></div>

                  <div className="bg-surface-container-low p-stack-md rounded-lg border border-outline-variant/50">
                    <h4 className="font-headline-sm text-headline-sm text-primary mb-4 flex items-center gap-2 font-bold">
                      <span className="material-symbols-outlined text-[20px]">badge</span>
                      Access & Roles
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="role">System Role</label>
                        <select 
                          className="w-full bg-surface-bright border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors cursor-pointer" 
                          id="role"
                          value={provRole}
                          onChange={(e) => setProvRole(e.target.value)}
                        >
                          <option value="citizen">Citizen</option>
                          <option value="officer">Head Officer</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </div>
                      
                      {provRole === 'officer' && (
                        <div>
                          <label className="block font-label-md text-label-md text-on-surface mb-2" htmlFor="department">Assign Department</label>
                          <select 
                            className="w-full bg-surface-bright border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors cursor-pointer" 
                            id="department"
                            value={provDept}
                            onChange={(e) => setProvDept(e.target.value)}
                            required
                          >
                            <option value="">Select department...</option>
                            <option value="public_works">Public Works</option>
                            <option value="parks">Parks & Recreation</option>
                            <option value="transportation">Transportation</option>
                            <option value="sanitation">Sanitation</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-6 flex justify-end gap-4 border-t border-outline-variant/50">
                    <button 
                      onClick={() => setActiveTab('dashboard')}
                      className="px-6 py-2 rounded-lg font-label-md text-label-md text-primary border border-outline-variant hover:bg-surface-container transition-colors cursor-pointer bg-transparent" 
                      type="button"
                    >
                      Cancel
                    </button>
                    <button 
                      className="px-6 py-2 rounded-lg font-label-md text-label-md bg-primary-container text-white hover:bg-primary transition-colors shadow-md hover:shadow-lg flex items-center gap-2 cursor-pointer border-none" 
                      type="submit"
                      disabled={provSubmitting}
                    >
                      <span className="material-symbols-outlined text-sm">person_add</span>
                      <span>{provSubmitting ? 'Processing...' : 'Create User'}</span>
                    </button>
                  </div>
                </form>

              </div>
            </div>
          </>
        )}

      </main>

      {/* Super Admin Department Modal */}
      {showDeptModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="flex justify-between items-center mb-4 border-b border-outline-variant pb-3 text-left">
              <h3 className="text-lg font-bold text-primary">Create Operational Department</h3>
              <button 
                onClick={() => setShowDeptModal(false)}
                className="text-on-surface-variant hover:text-primary text-sm cursor-pointer border-none bg-transparent"
              >
                Close
              </button>
            </div>
            
            <form onSubmit={handleCreateDept} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1">Department Name</label>
                <input
                  type="text"
                  required
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded px-3 py-2 text-xs focus:outline-none focus:border-primary"
                  placeholder="e.g. Sewage & Drainage Division"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Responsible Issue Categories</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {['Roads', 'Garbage', 'Streetlight', 'Water', 'Drainage', 'Other'].map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      onClick={() => toggleDeptCategory(cat)}
                      className={`p-2 rounded text-left border transition cursor-pointer ${
                        newDeptCats.includes(cat) 
                          ? 'border-primary bg-primary/5 text-primary font-semibold' 
                          : 'border-outline-variant bg-white text-on-surface-variant'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={deptSubmitting}
                className="w-full bg-primary text-on-primary py-2 rounded-lg font-label-md text-label-md uppercase tracking-wider cursor-pointer border-none"
              >
                {deptSubmitting ? 'Creating Department...' : 'Create Department'}
              </button>
            </form>

            <div className="mt-6 border-t border-outline-variant pt-4 text-left">
              <h4 className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-3">Existing Municipal Departments</h4>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {departments.map((d) => (
                  <div key={d._id} className="p-3 bg-surface-container border border-outline-variant rounded-lg text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary">{d.name}</span>
                    </div>
                    <p className="text-on-surface-variant">Handles: {d.categories?.join(', ')}</p>
                    <p className="text-[10px] text-on-surface-variant font-mono">Assigned Staff Count: {d.staff?.length || 0}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
