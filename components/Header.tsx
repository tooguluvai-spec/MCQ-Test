
import React from 'react';

const CodeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
  </svg>
);

export const Header: React.FC = () => {
  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[#30363d] bg-[#0d1117] sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="p-1.5 bg-indigo-500/10 rounded-lg">
          <CodeIcon className="h-6 w-6 text-indigo-400" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-white">
          AI <span className="text-indigo-400">MCQ Generator</span>
        </h1>
      </div>
      <div className="flex items-center gap-4 text-sm text-gray-400">
        <span className="hidden sm:inline">Odisha's Fast Educational Tool</span>
        <div className="h-4 w-[1px] bg-gray-700"></div>
        <span className="font-mono bg-gray-800 px-2 py-0.5 rounded text-xs border border-gray-700 text-emerald-400">v3 Pro Speed</span>
      </div>
    </header>
  );
};
