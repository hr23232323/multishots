'use client';

import { useGeneratePipeline } from '@/hooks/useGeneratePipeline';
import HeroInput from '@/components/HeroInput';
import PipelineStatus from '@/components/PipelineStatus';
import MasonryGallery from '@/components/MasonryGallery';

export default function Home() {
  const {
    stage,
    promptStatuses,
    imageStatuses,
    results,
    error,
    isGenerating,
    generate,
    reset,
  } = useGeneratePipeline();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="pt-16 pb-8 text-center">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
          Multishots
        </h1>
        <p className="text-gray-600 text-lg">
          Visualize how AI models see your ideas
        </p>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4">
        {/* Hero Input - Always visible at top */}
        <div className="py-8">
          <HeroInput onSubmit={generate} disabled={isGenerating} />
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <svg
                  className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div className="flex-1">
                  <p className="text-red-800 font-medium">Error</p>
                  <p className="text-red-600 text-sm mt-1">{error}</p>
                </div>
                <button
                  onClick={reset}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pipeline Status - Shows during generation */}
        <PipelineStatus
          stage={stage}
          promptStatuses={promptStatuses}
          imageStatuses={imageStatuses}
        />

        {/* Results Gallery */}
        {results.length > 0 && (
          <div className="mt-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                Your Results
              </h2>
              <button
                onClick={reset}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Generate New Images
              </button>
            </div>
            <MasonryGallery results={results} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-8 text-center text-sm text-gray-500">
        <p>
          Powered by OpenRouter &middot; Built with Next.js
        </p>
      </footer>
    </div>
  );
}
