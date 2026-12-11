import axios from 'axios';
import Auth from './Auth';

const axiosInstance = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = Auth.getToken();
    if (token) config.headers.Authorization = token;
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = (error.config && error.config.url) || '';
      if (url.indexOf('/Users/login') === -1 && url.indexOf('/userdetails') === -1 &&
          url.indexOf('/groups') === -1 && url.indexOf('/invites') === -1 &&
          url.indexOf('/members') === -1 && url.indexOf('/ratings') === -1 &&
          url.indexOf('/courses') === -1 && url.indexOf('/refs') === -1) {
        Auth.deauthenticateUser();
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
