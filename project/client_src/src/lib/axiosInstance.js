import axios from 'axios';
import Auth from './Auth';

const instance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor: attach CURRENT token on EVERY request
instance.interceptors.request.use(function(config) {
  var token = Auth.getToken();
  if (token) {
    config.headers.Authorization = token;
  }
  return config;
});

// Response interceptor: handle 401 globally
// Only redirect on 401 for GET requests or non-profile-save requests
// Allow PATCH/PUT to /userdetails/:id to fail without auto-logout
instance.interceptors.response.use(
  function(response) { return response; },
  function(error) {
    if (error.response && error.response.status === 401) {
      // Don't auto-logout on profile save (PATCH/PUT /userdetails/:id)
      const isProfileSave = error.config && 
        (error.config.method === 'patch' || error.config.method === 'put') &&
        error.config.url && error.config.url.startsWith('/userdetails/');
      
      if (!isProfileSave) {
        Auth.deauthenticateUser();
        window.location.href = '/sign_in';
      }
    }
    return Promise.reject(error);
  }
);

export default instance;
