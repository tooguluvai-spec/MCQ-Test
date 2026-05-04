
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { InputArea } from './components/CodeInput';
import { QuizOutput } from './components/ReviewOutput';
import { generateQuiz, generateQAHtmlContent, GeneratedQuestion } from './services/geminiService';

export interface Question {
  id: string | number;
  questionText: string;
  options: { id: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface HeaderContent {
  headerLine1: string;
  headerLine2: string;
  headerLine3: string;
}

export interface HeaderStyleOptions {
  fontColor: string;
  backgroundColor: string;
  textAlign: 'left' | 'center' | 'right' | string;
}

const App: React.FC = () => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [rawHtml, setRawHtml] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState('');
  const [isBlurredMode, setIsBlurredMode] = useState(false);

  // Configuration states for generated output
  const [headerConfig, setHeaderConfig] = useState<{
    withHeader: boolean;
    content: HeaderContent | null;
    styles: HeaderStyleOptions | null;
  }>({ withHeader: false, content: null, styles: null });

  const [authConfig, setAuthConfig] = useState<{
    withPassword: boolean;
    password?: string;
    customMessage?: string | null;
  }>({ withPassword: false });

  const [uiConfig, setUiConfig] = useState<{
    languageToggle: boolean;
    soundEffects: boolean;
  }>({ languageToggle: false, soundEffects: false });

  const handleAddQuestion = (q: Omit<Question, 'id'>) => {
    setQuestions(prev => [...prev, { ...q, id: prev.length + 1 }]);
  };

  const handleGenerateQuiz = async (
    topicStr: string, 
    count: number, 
    addHeader: boolean, 
    hContent: HeaderContent, 
    hStyles: HeaderStyleOptions, 
    addPassword: boolean, 
    pwd: string, 
    includeParentheses: boolean, 
    langToggle: boolean, 
    sounds: boolean,
    mix: boolean,
    mixOptions: boolean,
    customPwdMsg: string | null,
    useSearch: boolean,
    chapterName?: string
  ) => {
    setIsGenerating(true);
    setError(null);
    setRawHtml('');
    setIsBlurredMode(false);
    setTopic(chapterName ? `${topicStr} (${chapterName})` : topicStr);
    setHeaderConfig({ withHeader: addHeader, content: hContent, styles: hStyles });
    setAuthConfig({ withPassword: addPassword, password: pwd, customMessage: customPwdMsg });
    setUiConfig({ languageToggle: langToggle, soundEffects: sounds });

    try {
      let result = await generateQuiz(topicStr, count, includeParentheses, useSearch, chapterName);
      
      // Shuffle Questions if requested
      if (mix) {
        result = [...result].sort(() => Math.random() - 0.5);
      }

      // Shuffle Options within each question if requested
      if (mixOptions) {
        result = result.map((q: GeneratedQuestion) => {
          const correctOptionText = q.options.find((o) => o.id === q.correctAnswer)?.text;
          const shuffled = [...q.options].sort(() => Math.random() - 0.5);
          const newOptions = shuffled.map((opt, i) => ({
            id: ['A', 'B', 'C', 'D'][i] as 'A' | 'B' | 'C' | 'D',
            text: opt.text
          }));
          const newCorrectAnswer = newOptions.find(o => o.text === correctOptionText)?.id || 'A';
          return { ...q, options: newOptions, correctAnswer: newCorrectAnswer };
        });
      }

      const mapped = result.map((q: GeneratedQuestion, idx: number) => ({ ...q, id: idx + 1 }));
      setQuestions(mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate quiz.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateQAHtml = async (
    text: string, 
    count: number, 
    addHeader: boolean, 
    hContent: HeaderContent, 
    hStyles: HeaderStyleOptions, 
    addPassword: boolean, 
    pwd: string, 
    includeParentheses: boolean,
    langToggle: boolean,
    customPwdMsg: string | null,
    title: string | null,
    isBlurred: boolean = false,
    chapterName?: string
  ) => {
    setIsGenerating(true);
    setError(null);
    setQuestions([]);
    setIsBlurredMode(isBlurred);
    
    let effectiveTitle = title || (isBlurred ? '2 Mark & 3 Mark Questions' : 'Important Q&A');
    if (chapterName) {
      effectiveTitle = `${effectiveTitle} - ${chapterName}`;
    }
    
    setTopic(effectiveTitle);
    setHeaderConfig({ withHeader: addHeader, content: hContent, styles: hStyles });
    setAuthConfig({ withPassword: addPassword, password: pwd, customMessage: customPwdMsg });
    setUiConfig({ languageToggle: langToggle, soundEffects: false });

    try {
      const html = await generateQAHtmlContent(text, count, includeParentheses);
      setRawHtml(html);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate HTML.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClearAll = () => {
    setQuestions([]);
    setRawHtml('');
    setError(null);
    setIsBlurredMode(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-white font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        <div className="overflow-y-auto pr-2 custom-scrollbar">
          <InputArea 
            onAddQuestion={handleAddQuestion}
            onGenerateQuiz={handleGenerateQuiz}
            onGenerateQAHtml={handleGenerateQAHtml}
            isGenerating={isGenerating}
          />
        </div>
        <div className="overflow-y-auto pr-2 custom-scrollbar">
          <QuizOutput 
            questions={questions}
            rawHtml={rawHtml}
            onClearAll={handleClearAll}
            isGenerating={isGenerating}
            error={error}
            quizTopic={topic}
            withHeader={headerConfig.withHeader}
            headerContent={headerConfig.content}
            headerStyles={headerConfig.styles}
            withPassword={authConfig.withPassword}
            password={authConfig.password}
            customPasswordMessage={authConfig.customMessage}
            languageToggleEnabled={uiConfig.languageToggle}
            withSoundEffects={uiConfig.soundEffects}
            isBlurredMode={isBlurredMode}
          />
        </div>
      </main>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #374151; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #4b5563; }
      `}</style>
    </div>
  );
};

export default App;
