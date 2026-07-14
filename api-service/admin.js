import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true
});

export const getDashboardStats = async () => {
  const response = await API.get('/admin/stats');
  return response.data;
};

export const getDepartments = async () => {
  const response = await API.get('/admin/departments');
  return response.data;
};

export const createDepartment = async (departmentData) => {
  const response = await API.post('/admin/departments', departmentData);
  return response.data;
};

export const getNotifications = async () => {
  const response = await API.get('/admin/notifications');
  return response.data;
};

export const markNotificationRead = async (notificationId) => {
  const response = await API.put(`/admin/notifications/${notificationId}/read`);
  return response.data;
};
