
import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
      <div className="w-12 h-12 border-4 border-t-indigo-500 border-gray-600 rounded-full animate-spin mb-4"></div>
      <h3 className="text-xl font-semibold text-gray-300">Generating Quiz...</h3>
      <p className="mt-1">Gemini is working its magic. Please wait a moment.</p>
    </div>
  );
};
