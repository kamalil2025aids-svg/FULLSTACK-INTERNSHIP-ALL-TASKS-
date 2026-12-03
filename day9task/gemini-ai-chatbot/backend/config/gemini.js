import { GoogleGenAI } from '@google/genai';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite-preview',
  'gemini-2.5-flash-lite',
  'gemini-3.1-pro-preview',
  'gemini-2.5-pro',
];

const EXCLUDED_MODEL_PATTERNS =
  /image|tts|audio|embedding|lyria|imagen|veo|computer-use|robotics|deep-research/i;

const SYSTEM_INSTRUCTION =
  'You are Nova AI, a helpful, clear, and concise AI assistant. Format responses cleanly using markdown when appropriate.';

let genAIClient = null;
let cachedWorkingModel = null;

/**
 * Returns a lazily initialized GoogleGenAI client using GEMINI_API_KEY.
 * Throws a clear error if the API key is missing or still set to a placeholder.
 */
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey || apiKey === 'your_actual_api_key' || apiKey === 'your_gemini_api_key_here') {
    const error = new Error(
      'GEMINI_API_KEY is not configured. Please set a valid API key in backend/.env.'
    );
    error.statusCode = 500;
    error.code = 'MISSING_API_KEY';
    throw error;
  }

  if (!genAIClient) {
    genAIClient = new GoogleGenAI({ apiKey });
  }

  return genAIClient;
}

/**
 * Formats optional prior conversation turns plus the current user message
 * into the structure expected by @google/genai.
 */
function buildContents(message, history = []) {
  if (!Array.isArray(history) || history.length === 0) {
    return message;
  }

  const validTurns = history
    .filter(
      (item) =>
        item &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0 &&
        (item.role === 'user' || item.role === 'assistant' || item.role === 'model')
    )
    .slice(-20)
    .map((item) => ({
      role: item.role === 'assistant' ? 'model' : item.role,
      parts: [{ text: item.content.trim() }],
    }));

  if (validTurns.length === 0) {
    return message;
  }

  return [
    ...validTurns,
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];
}

function isModelUnavailableError(error) {
  const status = Number(error?.statusCode || error?.status);
  const msg = String(error?.message || '');

  return (
    status === 404 ||
    /NOT_FOUND|no longer available|not found for API version|not supported for generateContent/i.test(
      msg
    )
  );
}

function extractSuggestedModelsFromError(error, failedModel) {
  const msg = String(error?.message || '');
  const matches = [...msg.matchAll(/models\/([a-zA-Z0-9._-]+)/g)].map((m) => m[1]);
  return matches.filter((name) => name && name !== failedModel);
}

async function discoverLiveChatModels(ai) {
  try {
    const pager = await ai.models.list({ config: { pageSize: 50 } });
    const discovered = [];

    for await (const modelInfo of pager) {
      const rawName = modelInfo?.name || '';
      const id = rawName.replace(/^models\//, '');
      if (!id || !id.startsWith('gemini-')) continue;
      if (EXCLUDED_MODEL_PATTERNS.test(id)) continue;

      const actions = modelInfo?.supportedActions;
      if (Array.isArray(actions) && actions.length > 0 && !actions.includes('generateContent')) {
        continue;
      }

      discovered.push(id);
    }

    // Prefer flash-lite / flash models and newer versions first
    discovered.sort((a, b) => {
      const score = (name) => {
        let s = 0;
        if (name.includes('flash')) s += 20;
        if (name.includes('lite')) s += 10;
        if (!name.includes('preview')) s += 5;
        const ver = name.match(/gemini-(\d+(?:\.\d+)?)/);
        if (ver) s += parseFloat(ver[1]) * 10;
        return s;
      };
      return score(b) - score(a);
    });

    return discovered;
  } catch {
    return [];
  }
}

async function callModel(ai, model, contents) {
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
    },
  });

  const text = response?.text?.trim();
  if (!text) {
    const error = new Error('Nova AI returned an empty response. Please try again.');
    error.statusCode = 502;
    throw error;
  }

  return text;
}

/**
 * Returns the currently active model name (resolved dynamically if fallback occurred).
 */
export function getActiveModelName() {
  return cachedWorkingModel || process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

/**
 * Sends a prompt (and optional conversation history) to Google Gemini
 * and automatically recovers if a configured model is deprecated or unavailable (404).
 */
export async function generateGeminiReply(message, history = []) {
  const ai = getGeminiClient();
  const contents = buildContents(message, history);
  const primaryModel = getActiveModelName();

  try {
    const text = await callModel(ai, primaryModel, contents);
    cachedWorkingModel = primaryModel;
    return text;
  } catch (primaryError) {
    if (!isModelUnavailableError(primaryError)) {
      throw primaryError;
    }

    console.warn(
      `Model "${primaryModel}" is unavailable (${primaryError?.message}). Discovering a supported replacement model...`
    );
    cachedWorkingModel = null;

    const tried = new Set([primaryModel]);
    const suggested = extractSuggestedModelsFromError(primaryError, primaryModel);
    const liveModels = await discoverLiveChatModels(ai);
    const candidates = [...new Set([...suggested, ...liveModels, ...FALLBACK_MODELS])].filter(
      (model) => model && !tried.has(model)
    );

    let lastError = primaryError;

    for (const candidate of candidates) {
      tried.add(candidate);
      try {
        const text = await callModel(ai, candidate, contents);
        cachedWorkingModel = candidate;
        console.info(`Switched active Gemini model to "${candidate}".`);
        return text;
      } catch (candidateError) {
        lastError = candidateError;
        if (!isModelUnavailableError(candidateError)) {
          throw candidateError;
        }
      }
    }

    throw lastError;
  }
}
