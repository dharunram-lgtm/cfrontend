import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true
});

export const getComplaints = async () => {
  const response = await API.get('/complaints');
  return response.data;
};

export const createComplaint = async (complaintData) => {
  const response = await API.post('/complaints', complaintData);
  return response.data;
};

export const rateComplaint = async (complaintId, rating, feedbackText) => {
  const response = await API.post(`/complaints/${complaintId}/rate`, { rating, feedbackText });
  return response.data;
};

export const updateComplaintStatus = async (complaintId, status, statusNote) => {
  const response = await API.put(`/complaints/${complaintId}/status`, { status, statusNote });
  return response.data;
};

export const assignComplaint = async (complaintId, assigneeId) => {
  const response = await API.put(`/complaints/${complaintId}/assign`, { assigneeId });
  return response.data;
};
