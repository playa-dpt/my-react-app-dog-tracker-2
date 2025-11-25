import React, { useState } from 'react';
import { ImageSize } from '../types';

interface SessionCreatorProps {
  onGenerate: (topic: string, size: ImageSize) => void;
  isGenerating: boolean;
}

export const SessionCreator: React.FC<SessionCreatorProps> = ({ onGenerate, isGenerating }) => {
  const [topic, setTopic] = useState('');
  const [size, setSize] = useState<ImageSize>(ImageSize.SIZE_1K);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onGenerate(topic, size);
    }
  };

  const suggestions = [
    "Morning Anxiety Relief",
    "Deep Sleep Forest",
    "Focus and Clarity",
    "Gratitude by the Ocean",
    "Letting Go of Stress"
  ];

  return (
    <div className="max-w-2xl mx-auto w-full px-6 py-12 animate-fade-in">
      <div className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mb-4 tracking-tight">
          ZenGen AI
        </h1>
        <p className="text-lg text-stone-500">
          Design your perfect moment of peace. <br/>Powered by Gemini.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow-xl p-8 border border-stone-100">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Topic Input */}
          <div>
            <label className="block text-sm font-semibold text-stone-600 mb-2 uppercase tracking-wide">
              I want to meditate on...
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Finding inner peace in a chaotic world..."
              className="w-full text-xl p-4 rounded-xl bg-stone-50 border-2 border-transparent focus:border-emerald-400 focus:bg-white focus:ring-0 transition-all placeholder-stone-300 text-stone-800 outline-none"
              disabled={isGenerating}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTopic(s)}
                  className="text-xs bg-stone-100 hover:bg-stone-200 text-stone-600 px-3 py-1.5 rounded-full transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Quality Selector */}
          <div>
             <label className="block text-sm font-semibold text-stone-600 mb-3 uppercase tracking-wide">
              Visual Quality (Gemini 3 Pro)
            </label>
            <div className="grid grid-cols-3 gap-4">
              {(Object.values(ImageSize) as ImageSize[]).map((imgSize) => (
                <button
                  key={imgSize}
                  type="button"
                  onClick={() => setSize(imgSize)}
                  className={`
                    py-3 px-4 rounded-xl border-2 font-medium text-sm transition-all
                    ${size === imgSize 
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                      : 'border-stone-100 bg-stone-50 text-stone-400 hover:border-stone-200'}
                  `}
                >
                  {imgSize}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-stone-400">
              Higher resolutions (2K/4K) require more processing time.
            </p>
          </div>

          {/* Action Button */}
          <button
            type="submit"
            disabled={!topic.trim() || isGenerating}
            className={`
              w-full py-4 rounded-xl text-white font-bold text-lg tracking-wide shadow-lg
              transition-all transform
              ${!topic.trim() || isGenerating 
                ? 'bg-stone-300 cursor-not-allowed' 
                : 'bg-emerald-500 hover:bg-emerald-600 hover:shadow-emerald-200 hover:-translate-y-0.5 active:translate-y-0'}
            `}
          >
            {isGenerating ? (
              <span className="flex items-center justify-center gap-3">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Crafting Session...
              </span>
            ) : (
              "Generate Session"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};