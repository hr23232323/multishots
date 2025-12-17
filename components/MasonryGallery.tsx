'use client';

import Masonry from 'react-masonry-css';
import ImageCard from './ImageCard';
import type { GenerationResult } from '@/lib/types';

interface MasonryGalleryProps {
  results: GenerationResult[];
}

export default function MasonryGallery({ results }: MasonryGalleryProps) {
  if (results.length === 0) {
    return null;
  }

  const breakpointColumns = {
    default: 3,
    1100: 2,
    700: 1,
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      <Masonry
        breakpointCols={breakpointColumns}
        className="flex -ml-6 w-auto"
        columnClassName="pl-6 bg-clip-padding"
      >
        {results.map((result) => (
          <div
            key={result.index}
            className="mb-6 animate-fadeIn"
            style={{
              animation: `fadeIn 0.5s ease-in-out ${result.index * 0.1}s backwards`,
            }}
          >
            <ImageCard result={result} />
          </div>
        ))}
      </Masonry>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
