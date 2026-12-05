import axios from 'axios';
import Auth from './Auth';

const instance = axios.create({
  baseURL: 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor: attach CURRENT token on EVERY request
instance.interceptors.request.use(config => {
  const token = Auth.getToken();
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Response interceptor: handle 401 globally
instance.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      Auth.deauthenticateUser();
      window.location.href = '/sign_in'; // Hard redirect to clear state
    }
    return Promise.reject(error);
  }
);

export default instance;