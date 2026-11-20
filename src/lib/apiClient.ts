/**
 * Client-side API Configuration and Service Adapter.
 * Configured via Vite environment variables (VITE_API_BASE_URL).
 * Provides clean fallback behavior when backend is offline.
 */

export const API_CONFIG = {
  baseUrl: (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) || 'http://localhost:5001/api',
  timeoutMs: 8000,
};

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  timestamp: string;
}

export async function fetchApi<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_CONFIG.baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);

    const res = await fetch(url, {
      ...options,
      credentials: 'include', // Automatically send and receive secure HTTP-only session cookies
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    clearTimeout(timeoutId);
    const json = await res.json();
    return json as ApiResponse<T>;
  } catch (err: any) {
    return {
      success: false,
      error: err.name === 'AbortError' ? 'API request timed out' : err.message || 'Network error',
      timestamp: new Date().toISOString(),
    };
  }
}
