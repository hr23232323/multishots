// Core type definitions for Multishots

// Import model types from centralized registry
export type { LLMModel, ImageModel } from './modelRegistry';

export interface PromptCompleteEvent {
  event: 'prompt-complete';
  data: {
    llmModel: LLMModel;
    prompt: string;
    index: number;
  };
}

export interface ImageCompleteEvent {
  event: 'image-complete';
  data: {
    llmModel: LLMModel;
    llmPrompt: string;
    imageModel: ImageModel;
    imageUrl: string;
    index: number;
  };
}

export interface ErrorEvent {
  event: 'error';
  data: {
    message: string;
  };
}

export interface DoneEvent {
  event: 'done';
  data: {
    totalResults: number;
  };
}

export type SSEEvent = PromptCompleteEvent | ImageCompleteEvent | ErrorEvent | DoneEvent;

export interface GenerationResult {
  llmModel: LLMModel;
  llmPrompt: string;
  imageModel: ImageModel;
  imageUrl: string;
  index: number;
}

export interface PromptStatus {
  model: LLMModel;
  status: 'pending' | 'generating' | 'complete';
  prompt?: string;
}

export interface ImageStatus {
  index: number;
  status: 'pending' | 'generating' | 'complete';
  result?: GenerationResult;
}

export type PipelineStage = 'idle' | 'prompts' | 'images' | 'complete' | 'error';
