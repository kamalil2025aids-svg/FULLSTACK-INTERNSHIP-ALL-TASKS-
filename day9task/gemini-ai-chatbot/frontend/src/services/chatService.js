import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Sends a user prompt and optional conversation history to the Express backend.
 * Returns the Gemini-generated reply string, or throws a user-friendly Error.
 */
export async function sendChatMessage(message, history = []) {
  try {
    const payload = { message };

    if (Array.isArray(history) && history.length > 0) {
      payload.history = history.map((item) => ({
        role: item.role,
        content: item.content,
      }));
    }

    const response = await apiClient.post('/api/ai/chat', payload);
    const data = response?.data;

    if (!data?.success || typeof data?.reply !== 'string') {
      throw new Error(data?.error || 'Unexpected response format from server.');
    }

    return data.reply;
  } catch (error) {
    if (error.response) {
      const serverMessage = error.response.data?.error;
      if (error.response.status === 429) {
        throw new Error(
          serverMessage || 'Rate limit exceeded. Please wait a moment and try again.'
        );
      }
      throw new Error(serverMessage || `Request failed with status ${error.response.status}.`);
    }

    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timed out. Gemini took too long to respond. Please try again.');
    }

    if (error.request) {
      throw new Error(
        `Unable to reach the backend server at ${API_BASE_URL}. Please make sure the backend is running.`
      );
    }

    throw new Error(error.message || 'An unexpected error occurred.');
  }
}
