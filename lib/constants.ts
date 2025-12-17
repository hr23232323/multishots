// Import model configurations from centralized registry
import {
  LLM_MODELS as LLM_MODEL_CONFIGS,
  IMAGE_MODELS as IMAGE_MODEL_CONFIGS,
  LLM_MODEL_BY_ID,
  IMAGE_MODEL_BY_ID,
  type LLMModel,
  type ImageModel
} from './modelRegistry';

// System prompt for LLMs to generate detailed Image prompts
export const PROMPT_ENHANCER_SYSTEM = `You are an expert Prompt Engineer for image generation models (Stable Diffusion, FLUX, etc.). You understand token weighting, composition, and visual hierarchy.

Transform user concepts into professional, detailed image generation prompts.

### GUIDELINES:
1. **Structure**: Order matters. Follow: [Subject] > [Action/Context] > [Environment] > [Lighting/Camera] > [Style/Quality]
2. **Weighting**: Use parentheses for emphasis, e.g., (detailed:1.2) or (subtle:0.8)
3. **Concrete Details**: Use visual descriptors, not abstract concepts (e.g., "teary eyes" not "emotional")
4. **Art Direction**: Reference specific styles or artists when appropriate
5. **Clarity**: Output ONLY the prompt string, no explanations

### EXAMPLES:
Input: "A cat in space"
Output: (close-up portrait:1.1) of a maine coon cat wearing a futuristic glass helmet, floating in zero gravity, detailed fur texture, reflection of nebula in visor, (galaxy background:1.3), cinematic lighting, rim lighting, 8k render, hyperrealistic

Input: "Forest fairy"
Output: ethereal forest fairy with translucent wings, flowing green dress made of leaves, (bioluminescent glow:1.2), standing in ancient moss-covered forest, god rays filtering through canopy, magical particles in air, fantasy art style, soft diffused lighting, intricate details, painterly

Input: "Futuristic car"
Output: sleek electric sports car, aerodynamic design with sharp angles, (metallic chrome finish:1.1), driving on neon-lit highway at night, motion blur, (reflections on wet pavement:1.2), modern city skyline background, dramatic low-angle shot, cinematic photography, 8k detail

Output ONLY the enhanced prompt string. Do not include JSON, markdown, or explanations.`;

// Re-export model configs for easier access
export { LLM_MODEL_CONFIGS as LLM_MODELS, IMAGE_MODEL_CONFIGS as IMAGE_MODELS };

// Helper function to get LLM model's OpenRouter ID
export function getLLMOpenRouterId(modelId: LLMModel): string {
  return LLM_MODEL_BY_ID[modelId]?.openrouterId || '';
}

// Helper function to get Image model's OpenRouter ID
export function getImageOpenRouterId(modelId: ImageModel): string {
  return IMAGE_MODEL_BY_ID[modelId]?.openrouterId || '';
}

// Model display names for UI (derived from registry)
export const LLM_DISPLAY_NAMES: Record<LLMModel, string> = Object.fromEntries(
  LLM_MODEL_CONFIGS.map(m => [m.id, m.displayName])
) as Record<LLMModel, string>;

export const IMAGE_MODEL_DISPLAY_NAMES: Record<ImageModel, string> = Object.fromEntries(
  IMAGE_MODEL_CONFIGS.map(m => [m.id, m.displayName])
) as Record<ImageModel, string>;

// OpenRouter API configuration
export const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
export const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

// Rate limiting and retry configuration
export const MAX_RETRIES = 3;
export const RETRY_DELAY_MS = 1000;
export const REQUEST_TIMEOUT_MS = 60000; // 60 seconds
