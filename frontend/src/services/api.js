const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getToken = () => localStorage.getItem('token');

const request = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
};

export const registerUser = (userData) =>
  request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });

export const loginUser = (credentials) =>
  request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

export const getProfile = () => request('/auth/profile');

export const applyLeave = (leaveData) =>
  request('/leaves', {
    method: 'POST',
    body: JSON.stringify(leaveData),
  });

export const getMyLeaves = () => request('/leaves/my');

export const getAllLeaves = (queryParams = '') =>
  request(`/leaves${queryParams}`);

export const updateLeaveStatus = (id, statusData) =>
  request(`/leaves/${id}`, {
    method: 'PUT',
    body: JSON.stringify(statusData),
  });