import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

export function getApiError(error) {
  const status = error?.response?.status;
  const message = error?.response?.data?.message;

  if (status === 429) return 'You’ve hit the request limit. Please wait a moment and try again.';
  if (status >= 500) return 'The HOC AI server had a problem. Please try again shortly.';
  if (status) return message || `The request failed (${status}). Please try again.`;
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Please try again.';
  return 'Could not connect to HOC AI. Check your connection and try again.';
}

export default apiClient;
