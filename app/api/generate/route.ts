import { NextRequest } from 'next/server';
import { generatePrompt, generateImage } from '@/lib/openrouter';
import {
  LLM_MODELS,
  IMAGE_MODELS,
  LLM_DISPLAY_NAMES,
  getLLMOpenRouterId,
  getImageOpenRouterId
} from '@/lib/constants';
import type { LLMModel, ImageModel, SSEEvent } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface GenerateRequest {
  userPrompt: string;
}

function createSSEMessage(event: SSEEvent): string {
  return `event: ${event.event}\ndata: ${JSON.stringify(event.data)}\n\n`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateRequest;
    const { userPrompt } = body;

    if (!userPrompt || typeof userPrompt !== 'string' || userPrompt.trim().length === 0) {
      return new Response(JSON.stringify({ error: 'Invalid user prompt' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Create a ReadableStream for Server-Sent Events
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Step 1: Generate prompts from all 3 LLMs in parallel
          const promptPromises = LLM_MODELS.map(async (modelConfig, index) => {
            try {
              const model = modelConfig.id as LLMModel;
              const enhancedPrompt = await generatePrompt(userPrompt, modelConfig.openrouterId);

              // Stream prompt-complete event
              const event: SSEEvent = {
                event: 'prompt-complete',
                data: {
                  llmModel: model,
                  prompt: enhancedPrompt,
                  index,
                },
              };
              controller.enqueue(encoder.encode(createSSEMessage(event)));

              return { model, prompt: enhancedPrompt, index, success: true };
            } catch (error) {
              console.error(`Error generating prompt with ${model}:`, error);

              // Send error event for this specific model
              const errorEvent: SSEEvent = {
                event: 'error',
                data: {
                  message: `Failed to generate prompt with ${LLM_DISPLAY_NAMES[model]}: ${
                    error instanceof Error ? error.message : 'Unknown error'
                  }`,
                },
              };
              controller.enqueue(encoder.encode(createSSEMessage(errorEvent)));

              return { model, prompt: '', index, success: false };
            }
          });

          const promptResults = await Promise.allSettled(promptPromises);

          // Filter successful prompts
          const successfulPrompts = promptResults
            .filter((result): result is PromiseFulfilledResult<{ model: LLMModel; prompt: string; index: number; success: boolean }> =>
              result.status === 'fulfilled' && result.value.success
            )
            .map(result => result.value);

          if (successfulPrompts.length === 0) {
            throw new Error('All prompt generation attempts failed');
          }

          // Step 2: Generate images from the successful prompts
          const imagePromises = successfulPrompts.map(async ({ model, prompt, index }) => {
            try {
              const imageModelConfig = IMAGE_MODELS[index];
              const imageUrl = await generateImage(prompt, imageModelConfig.openrouterId);

              // Stream image-complete event
              const event: SSEEvent = {
                event: 'image-complete',
                data: {
                  llmModel: model,
                  llmPrompt: prompt,
                  imageModel: imageModelConfig.id as ImageModel,
                  imageUrl,
                  index,
                },
              };
              controller.enqueue(encoder.encode(createSSEMessage(event)));

              return { success: true };
            } catch (error) {
              console.error(`Error generating image for ${model}:`, error);

              // Send error event for this specific image
              const errorEvent: SSEEvent = {
                event: 'error',
                data: {
                  message: `Failed to generate image for ${LLM_DISPLAY_NAMES[model]}: ${
                    error instanceof Error ? error.message : 'Unknown error'
                  }`,
                },
              };
              controller.enqueue(encoder.encode(createSSEMessage(errorEvent)));

              return { success: false };
            }
          });

          const imageResults = await Promise.allSettled(imagePromises);
          const successfulImages = imageResults.filter(
            result => result.status === 'fulfilled' && result.value.success
          ).length;

          // Step 3: Send done event
          const doneEvent: SSEEvent = {
            event: 'done',
            data: {
              totalResults: successfulImages,
            },
          };
          controller.enqueue(encoder.encode(createSSEMessage(doneEvent)));

          controller.close();
        } catch (error) {
          console.error('Pipeline error:', error);

          // Send error event
          const errorEvent: SSEEvent = {
            event: 'error',
            data: {
              message: error instanceof Error ? error.message : 'Unknown error occurred',
            },
          };
          controller.enqueue(encoder.encode(createSSEMessage(errorEvent)));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Request error:', error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Internal server error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
