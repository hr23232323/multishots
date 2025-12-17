import {
  OPENROUTER_API_KEY,
  OPENROUTER_BASE_URL,
  MAX_RETRIES,
  RETRY_DELAY_MS,
  REQUEST_TIMEOUT_MS,
  PROMPT_ENHANCER_SYSTEM,
} from './constants';

interface OpenRouterChatRequest {
  model: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
}

interface OpenRouterChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

interface OpenRouterImageRequest {
  model: string;
  messages: Array<{
    role: 'user';
    content: string;
  }>;
  modalities: string[];
}

interface OpenRouterImageResponse {
  choices: Array<{
    message: {
      role: string;
      content: string;
      images?: Array<{
        type: string;
        image_url: {
          url: string;
        };
      }>;
    };
  }>;
}

class OpenRouterError extends Error {
  constructor(
    message: string,
    public status?: number,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'OpenRouterError';
  }
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeout: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new OpenRouterError('Request timeout', undefined, true);
    }
    throw error;
  }
}

async function makeOpenRouterRequest<T>(
  endpoint: string,
  body: unknown,
  retries: number = MAX_RETRIES
): Promise<T> {
  if (!OPENROUTER_API_KEY) {
    throw new OpenRouterError('OPENROUTER_API_KEY is not set');
  }

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(
        `${OPENROUTER_BASE_URL}/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'https://multishots.app',
            'X-Title': 'Multishots',
          },
          body: JSON.stringify(body),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage =
          errorData.error?.message || `HTTP ${response.status}: ${response.statusText}`;

        // Determine if error is retryable
        const retryable = response.status === 429 || response.status >= 500;

        throw new OpenRouterError(errorMessage, response.status, retryable);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      lastError = error as Error;

      // If not retryable or last attempt, throw immediately
      if (
        !(error instanceof OpenRouterError && error.retryable) ||
        attempt === retries
      ) {
        throw error;
      }

      // Exponential backoff
      const delay = RETRY_DELAY_MS * Math.pow(2, attempt);
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Generate an enhanced image generation prompt using an LLM
 * @param userInput - The user's simple concept/idea
 * @param modelId - The OpenRouter model ID to use
 * @returns The enhanced, detailed prompt
 */
export async function generatePrompt(
  userInput: string,
  modelId: string
): Promise<string> {
  const requestBody: OpenRouterChatRequest = {
    model: modelId,
    messages: [
      {
        role: 'system',
        content: PROMPT_ENHANCER_SYSTEM,
      },
      {
        role: 'user',
        content: `Enhance this concept: "${userInput}"`,
      },
    ],
  };

  const response = await makeOpenRouterRequest<OpenRouterChatResponse>(
    'chat/completions',
    requestBody
  );

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new OpenRouterError('No content in LLM response');
  }

  // Clean up any potential markdown or formatting
  let cleaned = content.trim();

  // Remove markdown code blocks if present
  cleaned = cleaned.replace(/^```[\w]*\n?/gm, '').replace(/\n?```$/gm, '');

  // Remove "Output:" prefix if LLM added it
  cleaned = cleaned.replace(/^Output:\s*/i, '');

  return cleaned.trim();
}

/**
 * Generate an image using an image generation model
 * @param prompt - The detailed prompt for image generation
 * @param modelId - The OpenRouter image model ID to use
 * @returns The URL of the generated image (base64 data URL)
 */
export async function generateImage(
  prompt: string,
  modelId: string
): Promise<string> {
  const requestBody: OpenRouterImageRequest = {
    model: modelId,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    modalities: ['image', 'text'],
  };

  const response = await makeOpenRouterRequest<OpenRouterImageResponse>(
    'chat/completions',
    requestBody
  );

  const images = response.choices[0]?.message?.images;
  const imageUrl = images?.[0]?.image_url?.url;

  if (!imageUrl) {
    throw new OpenRouterError('No image URL in response');
  }

  return imageUrl;
}
