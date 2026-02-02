// Backend API URL configuration
// For Docker/production: use 'backend' service name
// For local development: use localhost
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export const API = {
  LOGIN: `${BACKEND_URL}/auth/login`,
};

export default BACKEND_URL;
