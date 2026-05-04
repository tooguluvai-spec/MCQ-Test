
import React from 'react';

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language: string;
  setLanguage: (lang: string) => void;
  onReview: () => void;
  onClear: () => void;
  isReviewing: boolean;
}

const LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'go', label: 'Go' },
  { value: 'cpp', label: 'C++' },
  { value: 'java', label: 'Java' },
  { value: 'rust', label: 'Rust' },
];

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, setCode, language, setLanguage, onReview, onClear, isReviewing }) => {
  return (
    <div className="flex flex-col h-full bg-[#0d1117]">
      <div className="h-12 flex items-center justify-between px-4 bg-[#161b22] border-b border-[#30363d]">
        <div className="flex items-center gap-4">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent text-sm font-medium text-gray-300 focus:outline-none cursor-pointer hover:text-white transition-colors"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.value} value={lang.value} className="bg-[#0d1117]">{lang.label}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onClear}
            className="px-3 py-1 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
          >
            Clear
          </button>
          <button 
            onClick={onReview}
            disabled={isReviewing || !code.trim()}
            className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold rounded-md transition-all shadow-sm"
          >
            {isReviewing ? (
              <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : null}
            {isReviewing ? 'Analyzing...' : 'Analyze Code'}
          </button>
        </div>
      </div>
      <div className="flex-grow relative font-mono text-sm">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="// Paste your code here for review..."
          spellCheck={false}
          className="w-full h-full p-6 bg-transparent text-[#c9d1d9] resize-none focus:outline-none leading-relaxed placeholder:text-gray-600"
        />
      </div>
    </div>
  );
};
