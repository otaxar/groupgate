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
// Only redirect on 401 for authentication endpoints or when token is truly invalid
// Don't auto-logout on 401 for model endpoints (PATCH/PUT/POST/DELETE) as these may be
// ACL/ownership errors, not token invalidation
instance.interceptors.response.use(
  function(response) { return response; },
  function(error) {
    if (error.response && error.response.status === 401) {
      const url = error.config && error.config.url;
      const method = error.config && error.config.method;
      
      // Skip auto-logout for model endpoints (they return 401/403 for ACL failures)
      const isModelEndpoint = url && (
        url.startsWith('/userdetails') ||
        url.startsWith('/groups') ||
        url.startsWith('/courses') ||
        url.startsWith('/ratings') ||
        url.startsWith('/refs') ||
        url.startsWith('/members') ||
        url.startsWith('/invites')
      );
      
      // Also skip for non-GET requests (mutations) as they may be ACL denials
      const isMutation = method && ['patch', 'put', 'post', 'delete'].includes(method.toLowerCase());
      
      // Only auto-logout for:
      // - GET requests to non-model endpoints (like /api/users/me)
      // - Explicit token validation failures on /Users/login or /Users/:id
      const isAuthEndpoint = url && (
        url === '/users/login' || 
        url.startsWith('/users/') && !url.includes('/userdetails')
      );
      
      if (!isModelEndpoint && !isMutation && !isAuthEndpoint) {
        console.warn('401 on non-model endpoint, logging out:', url);
        Auth.deauthenticateUser();
        window.location.href = '/sign_in';
      } else {
        console.warn('401 on model endpoint (ACL/ownership), not logging out:', method, url);
      }
    }
    return Promise.reject(error);
  }
);

export default instance;