// Model Registry - Single Source of Truth for all AI models
// Change models in ONE place - everything else updates automatically

export interface LLMModelConfig {
  id: string;           // Internal identifier
  openrouterId: string; // OpenRouter API model ID
  displayName: string;  // UI display name
  description?: string; // Optional description
}

export interface ImageModelConfig {
  id: string;           // Internal identifier
  openrouterId: string; // OpenRouter API model ID
  displayName: string;  // UI display name
  tier: 'free' | 'paid'; // Cost tier
  description?: string; // Optional description
}

// LLM Models Registry - Text generation models for prompt enhancement
export const LLM_MODELS: LLMModelConfig[] = [
  {
    id: 'gpt-oss',
    openrouterId: 'openai/gpt-oss-20b:free',
    displayName: 'GPT OSS',
    description: 'Open source GPT model'
  },
  {
    id: 'gemma',
    openrouterId: 'google/gemma-3-27b-it:free',
    displayName: 'Google Gemma',
    description: 'Google\'s efficient instruction-tuned model'
  },
  {
    id: 'llama',
    openrouterId: 'meta-llama/llama-3.3-70b-instruct:free',
    displayName: 'Llama 3.3',
    description: 'Meta\'s powerful open model'
  }
];

// Image Models Registry - DIVERSE models for visual variety
export const IMAGE_MODELS: ImageModelConfig[] = [
  {
    id: 'gemini-flash',
    openrouterId: 'google/gemini-2.5-flash-image-preview',
    displayName: 'Gemini 2.5 Flash',
    tier: 'paid',
    description: 'Fast, affordable image generation (~$0.001/image)'
  },
  {
    id: 'flux-flex',
    openrouterId: 'black-forest-labs/flux.2-flex',
    displayName: 'FLUX 2 Flex',
    tier: 'paid',
    description: 'Balanced quality and speed (~$0.002/image)'
  },
  {
    id: 'flux-pro',
    openrouterId: 'black-forest-labs/flux.2-pro',
    displayName: 'FLUX 2 Pro',
    tier: 'paid',
    description: 'Premium quality with exceptional detail (~$0.04/image)'
  }
];

// Derived helper maps for O(1) lookup by ID
export const LLM_MODEL_BY_ID = Object.fromEntries(
  LLM_MODELS.map(m => [m.id, m])
) as Record<string, LLMModelConfig>;

export const IMAGE_MODEL_BY_ID = Object.fromEntries(
  IMAGE_MODELS.map(m => [m.id, m])
) as Record<string, ImageModelConfig>;

// Type definitions derived from registry data
export type LLMModel = typeof LLM_MODELS[number]['id'];
export type ImageModel = typeof IMAGE_MODELS[number]['id'];
