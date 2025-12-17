'use client';

import { useState, FormEvent } from 'react';

interface HeroInputProps {
  onSubmit: (prompt: string) => void;
  disabled?: boolean;
}

export default function HeroInput({ onSubmit, disabled = false }: HeroInputProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSubmit(input);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4">
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your vision... (e.g., 'A cyberpunk detective')"
            disabled={disabled}
            className="w-full px-6 py-5 text-lg rounded-2xl border-2 border-gray-200
                     focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10
                     disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed
                     transition-all duration-200
                     shadow-sm hover:shadow-md focus:shadow-lg"
          />
          <button
            type="submit"
            disabled={disabled || !input.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2
                     px-6 py-3 rounded-xl
                     bg-gradient-to-r from-blue-600 to-purple-600
                     text-white font-medium
                     hover:from-blue-700 hover:to-purple-700
                     focus:outline-none focus:ring-4 focus:ring-blue-500/20
                     disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed
                     transition-all duration-200
                     shadow-sm hover:shadow-md"
          >
            Generate
          </button>
        </div>
        <p className="mt-3 text-sm text-gray-500 text-center">
          One concept. Three AI perspectives. Three unique images.
        </p>
      </form>
    </div>
  );
}
