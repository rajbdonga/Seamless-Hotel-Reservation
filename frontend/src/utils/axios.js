import axios from 'axios';

// Create axios instance with base configuration for Django session authentication
const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Essential for session cookies
});

// Request interceptor to add CSRF token for form protection (not authentication)
api.interceptors.request.use(
  async (config) => {
    // Add CSRF token to POST, PUT, DELETE requests for form protection
    // Skip CSRF token for logout endpoint since it's CSRF exempt
    if (['post', 'put', 'delete', 'patch'].includes(config.method?.toLowerCase()) && 
        !config.url?.includes('/auth/logout/')) {
      // Get CSRF token from cookie
      const csrfToken = getCookie('csrftoken');
      if (csrfToken) {
        config.headers['X-CSRFToken'] = csrfToken;
      } else {
        // If no CSRF token in cookie, fetch it from the server using the same api instance
        try {
          const response = await api.get('/auth/csrf-token/');
          config.headers['X-CSRFToken'] = response.data.csrfToken;
        } catch (error) {
          // Silently fail if CSRF token cannot be fetched
        }
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle session authentication errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // Handle 401 errors by clearing session
    if (error.response?.status === 401) {
      // Don't handle 401 for check-auth endpoint
      if (!error.config.url?.includes('/auth/check-auth/')) {
        clearSessionCookies();
      }
    }
    
    return Promise.reject(error);
  }
);

// Helper function to get cookie value
function getCookie(name) {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
}

// Helper function to clear session cookies
function clearSessionCookies() {
  document.cookie = 'sessionid=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  document.cookie = 'csrftoken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
}

export default api;
