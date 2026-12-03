import { generateGeminiReply } from '../config/gemini.js';

const MAX_MESSAGE_LENGTH = 10000;

/**
 * Handles POST /api/ai/chat
 * Validates the user message, calls the Gemini service, and returns JSON.
 */
export async function chatWithGemini(req, res) {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid request body. Expected a JSON object with a "message" field.',
      });
    }

    const { message, history } = req.body;

    if (typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Message is required and cannot be empty.',
      });
    }

    const trimmedMessage = message.trim();

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        error: `Message is too long. Maximum allowed length is ${MAX_MESSAGE_LENGTH} characters.`,
      });
    }

    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid "history" field. Expected an array of conversation turns.',
      });
    }

    const reply = await generateGeminiReply(trimmedMessage, history);

    return res.status(200).json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error('Gemini chat error:', error?.message || error);

    const status = Number(error?.statusCode || error?.status) || 500;
    let cleanMessage = error?.message || 'Unable to process this request.';

    if (typeof cleanMessage === 'string' && cleanMessage.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(cleanMessage);
        if (parsed?.error?.message) {
          cleanMessage = parsed.error.message;
        }
      } catch {
        // Keep original message if not valid JSON
      }
    }

    if (status === 429) {
      return res.status(429).json({
        success: false,
        error: 'AI service rate limit or quota exceeded. Please try again shortly.',
      });
    }

    if (status === 401 || status === 403 || error?.code === 'MISSING_API_KEY') {
      return res.status(status === 401 || status === 403 ? 502 : 500).json({
        success: false,
        error:
          error?.code === 'MISSING_API_KEY'
            ? error.message
            : 'API authentication failed. Please verify the backend GEMINI_API_KEY.',
      });
    }

    if (status >= 400 && status < 500) {
      return res.status(status).json({
        success: false,
        error: cleanMessage,
      });
    }

    return res.status(502).json({
      success: false,
      error: 'Failed to generate a response from Nova AI. Please try again.',
    });
  }
}
