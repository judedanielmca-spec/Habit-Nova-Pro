/**
 * API Service for Full-Stack Habit Tracker
 * Handles all REST requests to backend endpoints with structured error handling.
 */

const API_BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const res = await fetch(url, config);
    const result = await res.json().catch(() => null);

    if (!res.ok) {
      const errorMessage = (result && (result.error || result.message)) || `Request failed with status ${res.status}`;
      const error = new Error(errorMessage);
      error.status = res.status;
      error.details = result;
      throw error;
    }

    return result;
  } catch (error) {
    if (error.status) {
      throw error;
    }
    // Network / connection error
    const netError = new Error('Network error: Unable to connect to server. Please check your connection.');
    netError.isNetworkError = true;
    throw netError;
  }
}

export const api = {
  // Habits
  getHabits: (date) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/habits${query}`);
  },

  getHabit: (id) => request(`/habits/${id}`),

  getDashboardSummary: (date) => {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/habits/summary${query}`);
  },

  createHabit: (habitData) => request('/habits', {
    method: 'POST',
    body: JSON.stringify(habitData)
  }),

  updateHabit: (id, habitData) => request(`/habits/${id}`, {
    method: 'PUT',
    body: JSON.stringify(habitData)
  }),

  deleteHabit: (id) => request(`/habits/${id}`, {
    method: 'DELETE'
  }),

  // Completions
  getCompletions: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/completions${query ? `?${query}` : ''}`);
  },

  recordCompletion: (data) => request('/completions', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  toggleCompletion: (habitId, completionDate, notes = '') => request('/completions/toggle', {
    method: 'POST',
    body: JSON.stringify({ habitId, completionDate, notes })
  }),

  updateCompletion: (id, data) => request(`/completions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  deleteCompletion: (id) => request(`/completions/${id}`, {
    method: 'DELETE'
  }),

  getCalendarOverview: (year, month) => {
    const query = new URLSearchParams({ year, month }).toString();
    return request(`/completions/calendar?${query}`);
  }
};

export default api;
