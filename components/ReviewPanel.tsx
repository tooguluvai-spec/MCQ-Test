
import React from 'react';
import type { ReviewResponse, ReviewIssue } from '../services/geminiService';

interface ReviewPanelProps {
  review: ReviewResponse | null;
  isReviewing: boolean;
  error: string | null;
}

export const ReviewPanel: React.FC<ReviewPanelProps> = ({ review, isReviewing, error }) => {
  if (isReviewing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <div className="relative w-20 h-20 mb-6">
          <div className="absolute inset-0 border-4 border-indigo-500/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
        </div>
        <h3 className="text-lg font-semibold text-white mb-2">Architecting Review...</h3>
        <p className="text-gray-400 text-sm max-w-xs">
          Gemini 3 Pro is analyzing your logic, security, and performance. This may take a few seconds.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 h-full flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-red-400">Analysis Error</h3>
        <p className="text-gray-500 mt-2 text-sm font-mono max-w-md bg-red-950/20 p-3 rounded border border-red-500/20">
          {error}
        </p>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center text-gray-500">
        <svg className="w-16 h-16 mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-lg">No Analysis Yet</p>
        <p className="text-sm mt-2">Paste code and click "Analyze" to see feedback.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-6 pb-6 border-b border-[#30363d]">
        <div className="flex-grow">
          <h2 className="text-2xl font-bold text-white mb-2">Review Summary</h2>
          <p className="text-gray-400 text-sm leading-relaxed">{review.summary}</p>
        </div>
        <div className="flex flex-col items-center">
           <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 ${review.overallScore > 80 ? 'border-emerald-500' : review.overallScore > 50 ? 'border-yellow-500' : 'border-red-500'}`}>
              <span className="text-2xl font-bold text-white">{review.overallScore}</span>
           </div>
           <span className="text-[10px] uppercase font-bold text-gray-500 mt-2 tracking-widest">Health Score</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
          Findings <span className="px-2 py-0.5 bg-gray-800 rounded-full text-xs">{review.issues.length}</span>
        </h3>
        {review.issues.length === 0 ? (
          <div className="p-12 bg-emerald-500/5 border border-emerald-500/20 rounded-lg text-center">
             <span className="text-emerald-400 font-bold">Excellent! No issues detected.</span>
          </div>
        ) : (
          <div className="space-y-4">
            {review.issues.map((issue, idx) => (
              <IssueCard key={idx} issue={issue} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const IssueCard: React.FC<{ issue: ReviewIssue }> = ({ issue }) => {
  const severityColors = {
    'Critical': 'bg-red-500/10 border-red-500/30 text-red-400',
    'Warning': 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
    'Best Practice': 'bg-blue-500/10 border-blue-500/30 text-blue-400'
  };

  return (
    <div className={`p-4 rounded-lg border bg-opacity-50 flex flex-col gap-3 transition-all hover:bg-opacity-100 ${severityColors[issue.severity]}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-black/30 rounded border border-white/10">{issue.category}</span>
          <span className="text-xs font-semibold opacity-80">{issue.severity}</span>
        </div>
        <span className="font-mono text-[11px] opacity-60">L{issue.line}</span>
      </div>
      <div>
        <h4 className="font-bold text-sm text-white mb-1">{issue.issue}</h4>
        <div className="text-xs opacity-90 leading-relaxed font-sans italic border-l-2 border-current pl-3 py-1 my-2">
          {issue.suggestion}
        </div>
      </div>
    </div>
  );
};
