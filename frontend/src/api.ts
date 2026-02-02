// Frontend API service with detailed logging and error handling
import { API } from './config';

interface FetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
}

class APIService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    console.log('[API] Initialized with baseURL:', baseURL);
    this.loadToken();
  }

  private loadToken() {
    this.token = localStorage.getItem('token');
    if (this.token) {
      console.log('[API] Token loaded from localStorage');
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      console.log('[API] Token set:', token.substring(0, 20) + '...');
    } else {
      console.log('[API] Token cleared');
    }
  }

  async request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const method = options.method || 'GET';
    const timeout = options.timeout || 30000; // 30 seconds
    const maxRetries = options.retries ?? 1;
    
    console.log(`[API] ${method} ${url}`);
    console.log('[API] Timeout:', timeout, 'ms');
    
    // Build headers with Authorization
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add Authorization header if token exists
    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
      console.log('[API] Authorization header added');
    } else {
      console.log('[API] ⚠️ No token available for protected endpoint');
    }

    console.log('[API] Request headers:', headers);
    if (options.body) {
      console.log('[API] Request body:', options.body);
    }

    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      if (attempt > 1) {
        console.log(`[API] Retry attempt ${attempt}/${maxRetries}...`);
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        console.log(`[API] Timeout (${timeout}ms) - aborting request`);
        controller.abort();
      }, timeout);

      try {
        const response = await fetch(url, {
          method,
          headers,
          body: options.body ? JSON.stringify(options.body) : undefined,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        console.log(`[API] Response status: ${response.status} ${response.statusText}`);
        console.log('[API] Response headers:', Object.fromEntries(response.headers.entries()));

        const data = await response.json();
        console.log('[API] Response body:', data);

        if (!response.ok) {
          throw new Error(data?.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        return data as T;
      } catch (error: any) {
        clearTimeout(timeoutId);
        lastError = error;
        
        console.error(`[API] Attempt ${attempt} failed:`, {
          name: error?.name,
          message: error?.message,
          cause: error?.cause,
          code: error?.code,
        });

        if (attempt < maxRetries) {
          console.log(`[API] Waiting 1s before retry...`);
          await new Promise(r => setTimeout(r, 1000));
          continue;
        }

        // Format error message
        if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
          throw new Error(
            `Network error: Cannot reach ${url}\n` +
            `Possible causes:\n` +
            `1. Backend is not running\n` +
            `2. Backend crashed or failed to start\n` +
            `3. IP address is incorrect (currently: 192.168.60.129)\n` +
            `4. Firewall blocking port 3000\n\n` +
            `Check: docker compose ps && docker compose logs backend`
          );
        }

        if (error?.name === 'AbortError') {
          throw new Error(
            `Request timeout after ${timeout}ms to ${url}\n` +
            `Backend is likely down or not responding.\n` +
            `Check: docker compose logs backend`
          );
        }

        throw error;
      }
    }

    throw lastError || new Error('Unknown error');
  }

  async post<T>(endpoint: string, body: any, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      headers,
      body,
      timeout: 30000,
    });
  }

  async get<T>(endpoint: string, headers?: Record<string, string>): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'GET',
      headers,
      timeout: 30000,
    });
  }
}

// Detect backend URL from environment variable
function getBackendURL(): string {
  // Use environment variable
  if (import.meta.env.VITE_BACKEND_URL) {
    console.log('[API] Using VITE_BACKEND_URL from environment');
    return import.meta.env.VITE_BACKEND_URL;
  }

  // Default to IP-based access
  const defaultURL = 'http://192.168.60.129:3000';
  console.log('[API] Using default backend URL:', defaultURL);
  return defaultURL;
}

const backendURL = getBackendURL();
export const apiClient = new APIService(backendURL);

export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post<{ accessToken: string }>('/auth/login', { email, password }),
};
