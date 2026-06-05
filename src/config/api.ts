/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Safe detection of VITE_API_URL and fallback
export const API_BASE_URL = (() => {
  try {
    if (import.meta.env && import.meta.env.VITE_API_URL) {
      return import.meta.env.VITE_API_URL;
    }
  } catch (e) {
    console.warn("Vite environment variables not available, falling back to default.", e);
  }
  return 'http://127.0.0.1:5000/api';
})();

console.log(`[API Config] Initialized with Base URL: ${API_BASE_URL}`);

interface RequestOptions extends RequestInit {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

/**
 * Enhanced global request wrapper for all fetch actions in SecurePay AI
 * with built-in retry mechanics, intelligent timeouts, and offline error mapping.
 */
export async function apiRequest(endpoint: string, options: RequestOptions = {}) {
  const isSafeMethod = !options.method || options.method.toUpperCase() === 'GET';
  const defaultRetries = isSafeMethod ? 2 : 0;
  const { timeout = 10000, retries = defaultRetries, retryDelay = 1000, headers, ...restOptions } = options;
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : '/' + endpoint}`;

  let lastError: any = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      console.warn(`[API Retry] Attempt ${attempt} of ${retries} for ${url} in ${retryDelay}ms...`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), timeout);

    try {
      console.log(`[API Request] Calling: ${url} (Method: ${options.method || 'GET'}, Attempt: ${attempt})`);
      
      const response = await fetch(url, {
        ...restOptions,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        signal: controller.signal,
      });

      clearTimeout(id);

      console.log(`[API Response] Status for ${url}: ${response.status} ${response.statusText}`);

      // If the response is not ok, we can throw a descriptive error or try parsing the body for error message
      if (!response.ok) {
        let errorMessage = `HTTP Error ${response.status}`;
        try {
          const errData = await response.json();
          if (errData && errData.message) {
            errorMessage = errData.message;
          }
        } catch (e) {
          // Response does not contain valid JSON error body
        }
        throw new Error(errorMessage);
      }

      // Attempt to parse JSON safely
      const text = await response.text();
      try {
        return text ? JSON.parse(text) : {};
      } catch (err) {
        console.error(`[API Error] Invalid JSON response from ${url}:`, text);
        throw new Error("Invalid response format received from server.");
      }

    } catch (error: any) {
      clearTimeout(id);
      lastError = error;

      let details = error.message || "Unknown error";
      if (error.name === 'AbortError') {
        details = `Request timed out after ${timeout}ms`;
        console.error(`[API Connectivity Failure] Attempt ${attempt} Timeout calling ${url}: ${details}`);
      } else if (error.message && error.message.includes('Failed to fetch')) {
        details = "CORS restriction or backend server is offline";
        console.error(`[API Connectivity Failure] Attempt ${attempt} Server offline or CORS issue calling ${url}: ${details}`);
      } else {
        console.error(`[API Connectivity Failure] Attempt ${attempt} Error calling ${url}:`, error);
      }
      
      // If error is not a network failure, timeout or retryable error, we might want to break early
      // but for absolute resilience, we will retry all failures up to the retry limit.
    }
  }

  // If we reach here, all attempts failed
  const userMessage = "SecurePay AI server temporarily unavailable.";
  const enhancedError = new Error(userMessage);
  (enhancedError as any).details = lastError?.message || "All retry attempts failed.";
  (enhancedError as any).originalError = lastError;
  throw enhancedError;
}
