import { supabase } from '../lib/supabase';

const API_BASE = '/api';

export async function fetchWithAuth(url, options = {}) {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || data.error || `HTTP error! status: ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  getHealth: () => fetch('/api/health').then(res => res.json()),
  
  // Profile APIs
  getProfile: () => fetchWithAuth('/profile'),
  updateProfile: (data) => fetchWithAuth('/profile', { method: 'PUT', body: JSON.stringify(data) }),

  // Advisory APIs
  createAdvisory: (advisoryData) => fetchWithAuth('/advisories', { method: 'POST', body: JSON.stringify(advisoryData) }),
  getAdvisories: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append('search', params.search);
    if (params.category) searchParams.append('category', params.category);
    if (params.limit) searchParams.append('limit', params.limit);
    const queryString = searchParams.toString();
    return fetchWithAuth(`/advisories${queryString ? `?${queryString}` : ''}`);
  },
  getAdvisoryById: (id) => fetchWithAuth(`/advisories/${id}`),
  deleteAdvisory: (id) => fetchWithAuth(`/advisories/${id}`, { method: 'DELETE' })
};
