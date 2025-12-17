'use client';

import { useState, useCallback, useRef } from 'react';
import { LLM_MODELS } from '@/lib/constants';
import type {
  GenerationResult,
  PromptStatus,
  ImageStatus,
  PipelineStage,
  LLMModel,
} from '@/lib/types';

interface UsePipelineResult {
  stage: PipelineStage;
  promptStatuses: PromptStatus[];
  imageStatuses: ImageStatus[];
  results: GenerationResult[];
  error: string | null;
  isGenerating: boolean;
  generate: (userPrompt: string) => void;
  reset: () => void;
}

// Generate initial prompt statuses from registry
const INITIAL_PROMPT_STATUSES: PromptStatus[] = LLM_MODELS.map(model => ({
  model: model.id as LLMModel,
  status: 'pending' as const,
}));

// Generate initial image statuses from registry (one per model)
const INITIAL_IMAGE_STATUSES: ImageStatus[] = LLM_MODELS.map((_, index) => ({
  index,
  status: 'pending' as const,
}));

export function useGeneratePipeline(): UsePipelineResult {
  const [stage, setStage] = useState<PipelineStage>('idle');
  const [promptStatuses, setPromptStatuses] = useState<PromptStatus[]>(INITIAL_PROMPT_STATUSES);
  const [imageStatuses, setImageStatuses] = useState<ImageStatus[]>(INITIAL_IMAGE_STATUSES);
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const eventSourceRef = useRef<EventSource | null>(null);
  const isGenerating = stage === 'prompts' || stage === 'images';

  const reset = useCallback(() => {
    // Close any existing EventSource
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    setStage('idle');
    setPromptStatuses(INITIAL_PROMPT_STATUSES);
    setImageStatuses(INITIAL_IMAGE_STATUSES);
    setResults([]);
    setError(null);
  }, []);

  const generate = useCallback((userPrompt: string) => {
    if (!userPrompt.trim()) {
      setError('Please enter a prompt');
      return;
    }

    // Reset state
    reset();

    // Set stage to prompts
    setStage('prompts');
    setPromptStatuses((prev) =>
      prev.map((p) => ({ ...p, status: 'generating' }))
    );

    // Create EventSource for SSE
    // Note: EventSource doesn't support POST, so we'll use fetch with streams
    const generateWithSSE = async () => {
      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userPrompt }),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) {
          throw new Error('No response body');
        }

        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim() || line.startsWith(':')) continue;

            if (line.startsWith('event:')) {
              const eventType = line.slice(6).trim();
              continue;
            }

            if (line.startsWith('data:')) {
              const data = JSON.parse(line.slice(5).trim());

              // Handle different event types
              if (data.llmModel && data.prompt && data.index !== undefined) {
                // prompt-complete event
                setPromptStatuses((prev) =>
                  prev.map((p) =>
                    p.model === data.llmModel
                      ? { ...p, status: 'complete', prompt: data.prompt }
                      : p
                  )
                );

                // Check if all prompts are complete, transition to images stage
                setPromptStatuses((prev) => {
                  const allComplete = prev.every((p) => p.status === 'complete');
                  if (allComplete) {
                    setStage('images');
                    setImageStatuses((imgs) =>
                      imgs.map((img) => ({ ...img, status: 'generating' }))
                    );
                  }
                  return prev;
                });
              } else if (data.imageUrl && data.llmModel) {
                // image-complete event
                const result: GenerationResult = {
                  llmModel: data.llmModel,
                  llmPrompt: data.llmPrompt,
                  imageModel: data.imageModel,
                  imageUrl: data.imageUrl,
                  index: data.index,
                };

                setImageStatuses((prev) =>
                  prev.map((img) =>
                    img.index === data.index
                      ? { ...img, status: 'complete', result }
                      : img
                  )
                );

                setResults((prev) => [...prev, result].sort((a, b) => a.index - b.index));
              } else if (data.totalResults !== undefined) {
                // done event
                setStage('complete');
              } else if (data.message) {
                // error event
                setError(data.message);
                setStage('error');
              }
            }
          }
        }
      } catch (err) {
        console.error('Generation error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setStage('error');
      }
    };

    generateWithSSE();
  }, [reset]);

  return {
    stage,
    promptStatuses,
    imageStatuses,
    results,
    error,
    isGenerating,
    generate,
    reset,
  };
}
