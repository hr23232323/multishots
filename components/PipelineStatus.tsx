'use client';

import type { PromptStatus, ImageStatus, PipelineStage } from '@/lib/types';
import { LLM_DISPLAY_NAMES } from '@/lib/constants';

interface PipelineStatusProps {
  stage: PipelineStage;
  promptStatuses: PromptStatus[];
  imageStatuses: ImageStatus[];
}

export default function PipelineStatus({
  stage,
  promptStatuses,
  imageStatuses,
}: PipelineStatusProps) {
  if (stage === 'idle' || stage === 'complete') {
    return null;
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Prompt Generation Phase */}
      {stage === 'prompts' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 text-center mb-6">
            Generating prompts...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {promptStatuses.map((status) => (
              <SkeletonCard
                key={status.model}
                title={LLM_DISPLAY_NAMES[status.model]}
                status={status.status}
                isPrompt
              />
            ))}
          </div>
        </div>
      )}

      {/* Image Generation Phase */}
      {stage === 'images' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 text-center mb-6">
            Rendering images...
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {imageStatuses.map((status) => (
              <SkeletonCard
                key={status.index}
                title={`Image ${status.index + 1}`}
                status={status.status}
              />
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {stage === 'error' && (
        <div className="text-center py-8">
          <div className="inline-block px-6 py-4 rounded-lg bg-red-50 border border-red-200">
            <p className="text-red-600 font-medium">An error occurred during generation</p>
          </div>
        </div>
      )}
    </div>
  );
}

interface SkeletonCardProps {
  title: string;
  status: 'pending' | 'generating' | 'complete';
  isPrompt?: boolean;
}

function SkeletonCard({ title, status, isPrompt = false }: SkeletonCardProps) {
  return (
    <div className="relative rounded-xl overflow-hidden bg-white shadow-lg border-2 border-gray-100">
      {/* Aspect ratio container */}
      <div className={isPrompt ? 'aspect-[4/3]' : 'aspect-square'}>
        {/* Shimmer effect */}
        {status === 'generating' && (
          <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-shimmer" />
        )}

        {/* Complete state */}
        {status === 'complete' && (
          <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-500 flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-700">{title} ✓</p>
            </div>
          </div>
        )}

        {/* Pending/Generating state */}
        {(status === 'generating' || status === 'pending') && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              </div>
              <p className="text-sm font-medium text-gray-600">
                {status === 'generating' ? `${title} is working...` : title}
              </p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }
        .animate-shimmer {
          background-size: 1000px 100%;
          animation: shimmer 2s infinite linear;
        }
      `}</style>
    </div>
  );
}
