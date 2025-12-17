'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { GenerationResult } from '@/lib/types';
import { LLM_DISPLAY_NAMES, IMAGE_MODEL_DISPLAY_NAMES } from '@/lib/constants';

interface ImageCardProps {
  result: GenerationResult;
}

export default function ImageCard({ result }: ImageCardProps) {
  const [copied, setCopied] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(result.llmPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="group relative rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100">
        {!imageError ? (
          // Use img tag for base64 data URLs, Next.js Image for regular URLs
          result.imageUrl.startsWith('data:') ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={result.imageUrl}
              alt={result.llmPrompt.slice(0, 100)}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <Image
              src={result.imageUrl}
              alt={result.llmPrompt.slice(0, 100)}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImageError(true)}
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            <p className="text-sm">Image failed to load</p>
          </div>
        )}

        {/* Overlay on hover */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent
                     opacity-0 group-hover:opacity-100 transition-opacity duration-300
                     flex flex-col justify-end p-4"
        >
          {/* Model badges at top */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-medium">
              {LLM_DISPLAY_NAMES[result.llmModel]}
            </span>
            <span className="px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-medium">
              {IMAGE_MODEL_DISPLAY_NAMES[result.imageModel]}
            </span>
          </div>

          {/* Prompt text at bottom */}
          <div className="space-y-3">
            <p className="text-white text-sm line-clamp-4">{result.llmPrompt}</p>

            {/* Copy button */}
            <button
              onClick={handleCopyPrompt}
              className="w-full px-4 py-2 rounded-lg bg-white/20 backdrop-blur-sm
                       text-white text-sm font-medium
                       hover:bg-white/30 transition-colors duration-200
                       border border-white/30"
            >
              {copied ? '✓ Copied!' : 'Copy Prompt'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
