
import React, { useState, useRef, useEffect } from 'react';
import type { Question, HeaderContent, HeaderStyleOptions } from '../App';
import { CodeIcon } from './icons/CodeIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { DEFAULT_PASSWORDS } from '../constants.ts';

interface InputAreaProps {
  onAddQuestion: (question: Omit<Question, 'id'>) => void;
  onGenerateQuiz: (topic: string, count: number, addHeader: boolean, headerContent: HeaderContent, headerStyles: HeaderStyleOptions, addPassword: boolean, password: string, includeParentheses: boolean, enableLanguageToggle: boolean, addSoundEffects: boolean, mixQuestions: boolean, mixOptions: boolean, customPwdMsg: string | null, useSearch: boolean, chapterName?: string) => void;
  onGenerateQAHtml: (text: string, count: number, addHeader: boolean, headerContent: HeaderContent, headerStyles: HeaderStyleOptions, addPassword: boolean, password: string, includeParentheses: boolean, enableLanguageToggle: boolean, customPwdMsg: string | null, title: string | null, isBlurred?: boolean, chapterName?: string) => void;
  isGenerating: boolean;
}

const DEFAULT_CUSTOM_MESSAGE = `🔒 ଏହି TEST ଗୁଡିକ Password Protected ଅଟେ। (One-Time Payment)
ଗୋଟେଥର ମାତ୍ର Payment କଲେ, ସେ Password ସମସ୍ତ test ଓ important questions ପାଇଁ valid ହେବ।
📞 Call/WhatsApp/phonepay: 7205368518`;

const HEADER_THEMES = [
  { name: 'Classic Dark', bg: '#1f2937', text: '#FFFFFF' },
  { name: 'Ocean Blue', bg: '#0369a1', text: '#f0f9ff' },
  { name: 'Forest Green', bg: '#166534', text: '#f0fdf4' },
  { name: 'Sunset Orange', bg: '#9a3412', text: '#fff7ed' },
  { name: 'Royal Purple', bg: '#581c87', text: '#faf5ff' },
  { name: 'Premium Gold', bg: '#b45309', text: '#fef3c7' },
  { name: 'Crimson Red', bg: '#991b1b', text: '#fef2f2' },
  { name: 'Midnight', bg: '#000000', text: '#e5e7eb' },
];

export const InputArea: React.FC<InputAreaProps> = (props) => {
  const [activeTab, setActiveTab] = useState<'manual' | 'ai' | 'qa-html' | 'marks-html'>('ai');

  const tabStyle = "flex-1 text-center py-3 px-1.5 font-semibold transition-all duration-200 focus:outline-none text-xs sm:text-sm";
  const activeTabStyle = "text-indigo-400 bg-gray-800 border-b-2 border-indigo-500";
  const inactiveTabStyle = "text-gray-400 hover:bg-gray-700/50";

  return (
    <div className="flex flex-col bg-gray-800 rounded-lg border border-gray-700 shadow-lg overflow-hidden">
      <div className="flex flex-wrap items-center border-b border-gray-700 bg-gray-900/30">
        <button onClick={() => setActiveTab('manual')} className={`${tabStyle} ${activeTab === 'manual' ? activeTabStyle : inactiveTabStyle}`}>
          Manual
        </button>
        <button onClick={() => setActiveTab('ai')} className={`${tabStyle} flex items-center justify-center gap-1.5 ${activeTab === 'ai' ? activeTabStyle : inactiveTabStyle}`}>
          <SparklesIcon className="h-4 w-4"/>
          AI Gen
        </button>
        <button onClick={() => setActiveTab('qa-html')} className={`${tabStyle} flex items-center justify-center gap-1.5 ${activeTab === 'qa-html' ? activeTabStyle : inactiveTabStyle}`}>
          <CodeIcon className="h-4 w-4"/>
          Q&A HTML
        </button>
        <button onClick={() => setActiveTab('marks-html')} className={`${tabStyle} flex items-center justify-center gap-1.5 ${activeTab === 'marks-html' ? activeTabStyle : inactiveTabStyle}`}>
          <span className="text-indigo-400 font-bold">2/3 Mark</span>
        </button>
      </div>
      {activeTab === 'manual' && <QuestionForm {...props} />}
      {activeTab === 'ai' && <AIGeneratorForm {...props} />}
      {activeTab === 'qa-html' && <QAtoHTMLForm {...props} isBlurredMode={false} />}
      {activeTab === 'marks-html' && <QAtoHTMLForm {...props} isBlurredMode={true} />}
    </div>
  );
};

// --- MANUAL QUESTION FORM ---
const initialFormState = {
  questionText: '',
  options: [
    { id: 'A' as const, text: '' },
    { id: 'B' as const, text: '' },
    { id: 'C' as const, text: '' },
    { id: 'D' as const, text: '' },
  ],
  correctAnswer: 'A' as const,
  explanation: '',
};

const QuestionForm: React.FC<Pick<InputAreaProps, 'onAddQuestion'>> = ({ onAddQuestion }) => {
  const [formState, setFormState] = useState(initialFormState);

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };
  
  const handleOptionChange = (index: number, value: string) => {
    setFormState(prev => {
        const newOptions = [...prev.options];
        newOptions[index] = { ...newOptions[index], text: value };
        return { ...prev, options: newOptions };
    });
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormState(prev => ({ ...prev, correctAnswer: e.target.value as 'A' | 'B' | 'C' | 'D' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formState.questionText.trim() && formState.options.every(o => o.text.trim())) {
      onAddQuestion(formState);
      setFormState(initialFormState);
    } else {
        alert("Please fill out all fields before adding the question.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
       <div className="flex items-center p-3 border-b border-gray-700 bg-gray-800/50">
        <CodeIcon className="h-5 w-5 text-gray-400 mr-2" />
        <h2 className="text-lg font-semibold text-gray-200">Create Question Manually</h2>
      </div>
      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        <div>
            <label htmlFor="questionText" className="block text-sm font-medium text-gray-300 mb-1">Question</label>
            <textarea id="questionText" name="questionText" value={formState.questionText} onChange={handleTextChange} rows={3} required className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
        {formState.options.map((option, index) => (
             <div key={option.id}>
                <label htmlFor={`option${option.id}`} className="block text-sm font-medium text-gray-300 mb-1">Option {option.id}</label>
                <input type="text" id={`option${option.id}`} value={option.text} onChange={(e) => handleOptionChange(index, e.target.value)} required className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
        ))}
         <div>
            <label htmlFor="correctAnswer" className="block text-sm font-medium text-gray-300 mb-1">Correct Answer</label>
            <select id="correctAnswer" value={formState.correctAnswer} onChange={handleSelectChange} className="w-full bg-gray-700 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                {formState.options.map(option => <option key={option.id} value={option.id}>Option {option.id}</option>)}
            </select>
        </div>
        <div>
            <label htmlFor="explanation" className="block text-sm font-medium text-gray-300 mb-1">Explanation (optional)</label>
            <textarea id="explanation" name="explanation" value={formState.explanation} onChange={handleTextChange} rows={2} className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>
      </div>
      <div className="p-3 border-t border-gray-700 mt-auto">
        <button type="submit" className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500">
          Add Question
        </button>
      </div>
    </form>
  );
};

import { extractTextFromPDF } from '../services/pdfService';
import { Upload, FileText, X } from 'lucide-react';

// --- AI GENERATOR FORM ---
const AIGeneratorForm: React.FC<Pick<InputAreaProps, 'onGenerateQuiz' | 'isGenerating'>> = ({ onGenerateQuiz, isGenerating }) => {
  const [topic, setTopic] = useState('');
  const [chapterName, setChapterName] = useState('');
  const [count, setCount] = useState(5);
  const [isExtractingPDF, setIsExtractingPDF] = useState(false);
  const [pdfFileName, setPdfFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [addHeader, setAddHeader] = useState(false);
  const [headerLine1, setHeaderLine1] = useState('');
  const [headerLine2, setHeaderLine2] = useState('');
  const [headerLine3, setHeaderLine3] = useState('');
  const [headerStyles, setHeaderStyles] = useState<HeaderStyleOptions>({
    fontColor: '#FFFFFF',
    backgroundColor: '#1f2937',
    textAlign: 'center',
  });
  const [addPassword, setAddPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [addCustomAuthMessage, setAddCustomAuthMessage] = useState(false);
  const [authMessage, setAuthMessage] = useState(DEFAULT_CUSTOM_MESSAGE);
  const [includeParentheses, setIncludeParentheses] = useState(false);
  const [enableLanguageToggle, setEnableLanguageToggle] = useState(false);
  const [addSoundEffects, setAddSoundEffects] = useState(false);
  const [mixQuestions, setMixQuestions] = useState(false);
  const [mixOptions, setMixOptions] = useState(false);
  const [useSearch, setUseSearch] = useState(false);

  const handleStyleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setHeaderStyles(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
       setPdfFileName(file.name);
       setIsExtractingPDF(true);
       try {
         const text = await extractTextFromPDF(file);
         // Keep existing topic if any, add new text
         setTopic(prev => (prev.trim() ? prev + "\n\n" : "") + text);
       } catch (err) {
         console.error("PDF Extraction failed:", err);
         alert("Failed to extract text from PDF. Please try copying the text manually.");
       } finally {
         setIsExtractingPDF(false);
       }
    }
  };

  const removePDF = () => {
    setPdfFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addPassword && !password.trim()) {
      alert("Please enter at least one password when protection is enabled.");
      return;
    }
    if (topic.trim() && count > 0) {
      onGenerateQuiz(
        topic, 
        count, 
        addHeader, 
        { headerLine1, headerLine2, headerLine3 }, 
        headerStyles, 
        addPassword, 
        password, 
        includeParentheses, 
        includeParentheses && enableLanguageToggle, 
        addSoundEffects, 
        mixQuestions,
        mixOptions,
        addCustomAuthMessage ? authMessage : null,
        useSearch,
        chapterName.trim() || undefined
      );
    } else {
      alert("Please provide a topic/text and a valid number of questions.");
    }
  };

  const handlePasswordToggle = () => {
    const isTurningOn = !addPassword;
    setAddPassword(isTurningOn);
    if (isTurningOn) {
        setPassword(DEFAULT_PASSWORDS);
    } else {
        setAddCustomAuthMessage(false);
    }
  };

  const handleIncludeParenthesesToggle = () => {
    const nextValue = !includeParentheses;
    setIncludeParentheses(nextValue);
    if (!nextValue) {
        setEnableLanguageToggle(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
      <div className="flex items-center p-3 border-b border-gray-700 bg-gray-800/50">
        <SparklesIcon className="h-5 w-5 text-indigo-400 mr-2" />
        <h2 className="text-lg font-semibold text-gray-200 text-indigo-400">AI Generator</h2>
      </div>
      <div className="flex-grow p-4 space-y-6 overflow-y-auto">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-indigo-300 mb-2 flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload PDF (Optional)
            </label>
            {!pdfFileName ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-600 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 hover:bg-gray-800 transition-all duration-200"
              >
                <div className="p-3 bg-gray-700 rounded-full mb-2">
                  <Upload className="h-5 w-5 text-indigo-400" />
                </div>
                <span className="text-sm text-gray-400">PDF Upload (Click to Select)</span>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  accept=".pdf" 
                  className="hidden" 
                />
              </div>
            ) : (
              <div className="flex items-center justify-between bg-gray-700 p-3 rounded-xl border border-indigo-500/30">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="h-5 w-5 text-indigo-400 shrink-0" />
                  <span className="text-sm text-gray-200 truncate">{pdfFileName}</span>
                </div>
                <button 
                  type="button" 
                  onClick={removePDF}
                  className="p-1 hover:bg-red-500/20 rounded-full transition-colors"
                >
                  <X className="h-4 w-4 text-red-400" />
                </button>
              </div>
            )}
            {isExtractingPDF && (
               <div className="mt-2 text-xs text-indigo-400 animate-pulse flex items-center gap-2">
                 <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                 Extracting text from PDF...
               </div>
            )}
          </div>

          <div>
            <label htmlFor="chapterName" className="block text-sm font-medium text-indigo-300 mb-1">Chapter Name (Optional)</label>
            <input 
              type="text" 
              id="chapterName" 
              value={chapterName} 
              onChange={(e) => setChapterName(e.target.value)} 
              placeholder="e.g., Chapter 5: Human Heart" 
              className="w-full bg-gray-900 text-gray-200 border border-gray-600 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" 
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="topic" className="block text-sm font-medium text-gray-300 font-bold">Describe Box / Main Text</label>
              <button type="button" onClick={() => setTopic('')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1 rounded-md hover:bg-gray-700 transition-colors">
                  Clear
              </button>
            </div>
            <textarea 
              id="topic" 
              value={topic} 
              onChange={(e) => setTopic(e.target.value)} 
              required 
              placeholder="Paste chapter text or describe the topic here... AI will use this to create MCQs." 
              rows={6} 
              className="w-full bg-gray-900 text-gray-200 border border-gray-600 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none" 
            />
          </div>
        </div>

        <div className="bg-gray-700/30 p-4 rounded-2xl border border-gray-600">
          <label htmlFor="count" className="block text-sm font-medium text-gray-300 mb-2">Select Number of MCQs</label>
          <div className="flex items-center gap-4">
             <input 
              type="range" 
              min="1" 
              max="100" 
              value={count} 
              onChange={(e) => setCount(parseInt(e.target.value))} 
              className="flex-grow accent-indigo-500 h-2 bg-gray-600 rounded-full appearance-none cursor-pointer"
             />
             <span className="bg-indigo-600 px-3 py-1 rounded-full text-sm font-bold min-w-[50px] text-center">
               {count}
             </span>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="use-search-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-indigo-300 font-bold">Question Checker</span>
              <span className="block text-xs text-gray-400">AI will verify questions via Google Search.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="use-search-toggle"
                aria-checked={useSearch}
                onClick={() => setUseSearch(!useSearch)}
                className={`${
                  useSearch ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                      useSearch ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="mix-questions-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Qn Mix</span>
              <span className="block text-xs text-gray-400">Shuffle questions.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="mix-questions-toggle"
                aria-checked={mixQuestions}
                onClick={() => setMixQuestions(!mixQuestions)}
                className={`${
                    mixQuestions ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        mixQuestions ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label htmlFor="mix-options-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Opt Mix</span>
              <span className="block text-xs text-gray-400">Shuffle options (A,B,C,D).</span>
            </label>
            <button
                type="button"
                role="switch"
                id="mix-options-toggle"
                aria-checked={mixOptions}
                onClick={() => setMixOptions(!mixOptions)}
                className={`${
                    mixOptions ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        mixOptions ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="add-header-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Add Styled Header</span>
              <span className="block text-xs text-gray-400">Generates a page with a sticky header.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="add-header-toggle"
                aria-checked={addHeader}
                onClick={() => setAddHeader(!addHeader)}
                className={`${
                    addHeader ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        addHeader ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        {addHeader && (
          <div className="space-y-4 pt-4 border-t border-gray-700/50">
             <h3 className="text-sm font-semibold text-gray-300">Custom Header Content & Styles</h3>
             <div>
               <label htmlFor="headerLine1" className="block text-sm font-medium text-gray-300 mb-1">Line 1</label>
               <input type="text" id="headerLine1" value={headerLine1} onChange={(e) => setHeaderLine1(e.target.value)} placeholder="+2 2ND YEAR" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
             <div>
               <label htmlFor="headerLine2" className="block text-sm font-medium text-gray-300 mb-1">Line 2</label>
               <input type="text" id="headerLine2" value={headerLine2} onChange={(e) => setHeaderLine2(e.target.value)} placeholder="Subject- MIL ODIA" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
             <div>
               <label htmlFor="headerLine3" className="block text-sm font-medium text-gray-300 mb-1">Line 3</label>
               <input type="text" id="headerLine3" value={headerLine3} onChange={(e) => setHeaderLine3(e.target.value)} placeholder="Chapter - Dj song" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="headerFontColor" className="block text-sm font-medium text-gray-300 mb-1">Font Color</label>
                  <input type="color" id="headerFontColor" name="fontColor" value={headerStyles.fontColor} onChange={handleStyleChange} className="w-full h-10 p-1 bg-gray-900/50 border border-gray-600 rounded-md cursor-pointer" />
                </div>
                <div>
                  <label htmlFor="headerBackgroundColor" className="block text-sm font-medium text-gray-300 mb-1">Background Color</label>
                  <input type="color" id="headerBackgroundColor" name="backgroundColor" value={headerStyles.backgroundColor} onChange={handleStyleChange} className="w-full h-10 p-1 bg-gray-900/50 border border-gray-600 rounded-md cursor-pointer" />
                </div>
              </div>
              <div>
                <label htmlFor="headerTextAlign" className="block text-sm font-medium text-gray-300 mb-1">Text Alignment</label>
                <select id="headerTextAlign" name="textAlign" value={headerStyles.textAlign} onChange={handleStyleChange} className="w-full bg-gray-700 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </select>
              </div>
          </div>
        )}
        
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="add-password-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Add Password Protection</span>
              <span className="block text-xs text-gray-400">Requires a password to view the quiz.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="add-password-toggle"
                aria-checked={addPassword}
                onClick={handlePasswordToggle}
                className={`${
                    addPassword ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        addPassword ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>
        
        {addPassword && (
          <div className="space-y-4 pt-4 border-t border-gray-700/50">
             <h3 className="text-sm font-semibold text-gray-300">Set Quiz Passwords</h3>
             <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-300">Passwords (comma-separated)</label>
                    <button type="button" onClick={() => setPassword('')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1 rounded-md hover:bg-gray-700 transition-colors">
                        Clear
                    </button>
                </div>
               <input type="text" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="e.g., 7205,9090,7290" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>

             <div className="flex items-center justify-between mt-4">
               <label htmlFor="custom-auth-msg-toggle" className="cursor-pointer">
                 <span className="block text-sm font-medium text-gray-300">Custom Password Message</span>
                 <span className="block text-xs text-gray-400">Use custom text on the lock screen.</span>
               </label>
               <button
                   type="button"
                   role="switch"
                   id="custom-auth-msg-toggle"
                   aria-checked={addCustomAuthMessage}
                   onClick={() => setAddCustomAuthMessage(!addCustomAuthMessage)}
                   className={`${
                    addCustomAuthMessage ? 'bg-indigo-600' : 'bg-gray-600'
                   } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
               >
                   <span
                       aria-hidden="true"
                       className={`${
                        addCustomAuthMessage ? 'translate-x-5' : 'translate-x-0'
                       } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                   />
               </button>
             </div>
             
             {addCustomAuthMessage && (
               <div>
                  <label htmlFor="authMessage" className="block text-sm font-medium text-gray-300 mb-1">Message Text</label>
                  <textarea 
                    id="authMessage" 
                    value={authMessage} 
                    onChange={(e) => setAuthMessage(e.target.value)} 
                    rows={4} 
                    className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
                  />
               </div>
             )}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="add-sound-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Add Sound Effects</span>
              <span className="block text-xs text-gray-400">Adds voice feedback for answers and score.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="add-sound-toggle"
                aria-checked={addSoundEffects}
                onClick={() => setAddSoundEffects(!addSoundEffects)}
                className={`${
                    addSoundEffects ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        addSoundEffects ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="include-parentheses-toggle" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Include Bilingual Text</span>
              <span className="block text-xs text-gray-400">Keeps parenthetical text (e.g., translations).</span>
            </label>
            <button
                type="button"
                role="switch"
                id="include-parentheses-toggle"
                aria-checked={includeParentheses}
                onClick={handleIncludeParenthesesToggle}
                className={`${
                    includeParentheses ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        includeParentheses ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        {includeParentheses && (
            <div>
                <div className="flex items-center justify-between">
                    <label htmlFor="enable-lang-toggle" className="cursor-pointer">
                        <span className="block text-sm font-medium text-gray-300">Enable Language Toggle Buttons</span>
                        <span className="block text-xs text-gray-400">Adds Odia/English buttons to the quiz.</span>
                    </label>
                    <button
                        type="button"
                        role="switch"
                        id="enable-lang-toggle"
                        aria-checked={enableLanguageToggle}
                        onClick={() => setEnableLanguageToggle(!enableLanguageToggle)}
                        className={`${
                            enableLanguageToggle ? 'bg-indigo-600' : 'bg-gray-600'
                        } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
                    >
                        <span
                            aria-hidden="true"
                            className={`${
                                enableLanguageToggle ? 'translate-x-5' : 'translate-x-0'
                            } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                        />
                    </button>
                </div>
            </div>
        )}

      </div>
      <div className="p-3 border-t border-gray-700 mt-auto">
        <button type="submit" disabled={isGenerating} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed">
          {isGenerating ? (
            <>
             <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Generating...
            </>
          ) : 'Generate Quiz' }
        </button>
      </div>
    </form>
  )
}

// --- Q&A to HTML Form ---
const QAtoHTMLForm: React.FC<Pick<InputAreaProps, 'onGenerateQAHtml' | 'isGenerating'> & { isBlurredMode: boolean }> = ({ onGenerateQAHtml, isGenerating, isBlurredMode }) => {
  const [text, setText] = useState('');
  const [count, setCount] = useState(10);
  const [chapterName, setChapterName] = useState('');
  const [isExtractingPDF, setIsExtractingPDF] = useState(false);
  const [pdfFileName, setPdfFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
       setPdfFileName(file.name);
       setIsExtractingPDF(true);
       try {
         const text = await extractTextFromPDF(file);
         setText(prev => (prev.trim() ? prev + "\n\n" : "") + text);
       } catch (err) {
         console.error("PDF Extraction failed:", err);
         alert("Failed to extract text from PDF. Please try copying the text manually.");
       } finally {
         setIsExtractingPDF(false);
       }
    }
  };

  const removePDF = () => {
    setPdfFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const [addHeader, setAddHeader] = useState(false);
  const [headerLine1, setHeaderLine1] = useState('');
  const [headerLine2, setHeaderLine2] = useState('');
  const [headerLine3, setHeaderLine3] = useState('');
  
  // Custom theme selector state
  const [selectedThemeIndex, setSelectedThemeIndex] = useState<number | 'custom'>(0);
  const [headerStyles, setHeaderStyles] = useState<HeaderStyleOptions>({
    fontColor: HEADER_THEMES[0].text,
    backgroundColor: HEADER_THEMES[0].bg,
    textAlign: 'center',
  });

  const [addPassword, setAddPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [addCustomAuthMessage, setAddCustomAuthMessage] = useState(false);
  const [authMessage, setAuthMessage] = useState(DEFAULT_CUSTOM_MESSAGE);
  const [includeParentheses, setIncludeParentheses] = useState(false);
  const [enableLanguageToggle, setEnableLanguageToggle] = useState(false);
  const [editTitle, setEditTitle] = useState(false);
  const [title, setTitle] = useState(isBlurredMode ? '2 Mark & 3 Mark Questions' : 'Important Q&A');

  const [manualQuestion, setManualQuestion] = useState('');
  const [manualAnswer, setManualAnswer] = useState('');
  const manualQuestionRef = useRef<HTMLTextAreaElement>(null);

  // Sync title when mode changes
  useEffect(() => {
    setTitle(isBlurredMode ? '2 Mark & 3 Mark Questions' : 'Important Q&A');
  }, [isBlurredMode]);

  const handleStyleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setHeaderStyles(prev => ({ ...prev, [name]: value }));
    setSelectedThemeIndex('custom');
  };

  const handleThemeChange = (index: number | 'custom') => {
    setSelectedThemeIndex(index);
    if (index !== 'custom') {
      const theme = HEADER_THEMES[index];
      setHeaderStyles(prev => ({
        ...prev,
        backgroundColor: theme.bg,
        fontColor: theme.text
      }));
    }
  };

  const handleAddManualQA = () => {
    if (manualQuestion.trim() && manualAnswer.trim()) {
      const newQaText = `Q: ${manualQuestion.trim()}\nA: ${manualAnswer.trim()}`;
      setText(prev => (prev.trim() ? prev.trim() + '\n\n' : '') + newQaText);
      setManualQuestion('');
      setManualAnswer('');
      manualQuestionRef.current?.focus();
    } else {
      alert("Please provide both a question and an answer.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addPassword && !password.trim()) {
      alert("Please enter at least one password when protection is enabled.");
      return;
    }
    if (text.trim() && count > 0) {
      onGenerateQAHtml(
        text, 
        count, 
        addHeader, 
        { headerLine1, headerLine2, headerLine3 }, 
        headerStyles, 
        addPassword, 
        password, 
        includeParentheses,
        includeParentheses && enableLanguageToggle,
        addCustomAuthMessage ? authMessage : null,
        editTitle ? title : null,
        isBlurredMode,
        chapterName.trim() || undefined
      );
    } else {
      alert("Please provide the Q&A text and a valid number of questions.");
    }
  };
  
  const handlePasswordToggle = () => {
    const isTurningOn = !addPassword;
    setAddPassword(isTurningOn);
    if (isTurningOn) {
        setPassword(DEFAULT_PASSWORDS);
    } else {
        setAddCustomAuthMessage(false);
    }
  };

  const handleIncludeParenthesesToggle = () => {
    const nextValue = !includeParentheses;
    setIncludeParentheses(nextValue);
    if (!nextValue) {
        setEnableLanguageToggle(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col flex-grow">
      <div className="flex items-center p-3 border-b border-gray-700 bg-gray-800/50">
        <CodeIcon className="h-5 w-5 text-indigo-400 mr-2" />
        <h2 className="text-lg font-semibold text-gray-200 text-indigo-400">
            {isBlurredMode ? '2/3 Mark Master' : 'Q&A HTML Master'}
        </h2>
      </div>
      <div className="flex-grow p-4 space-y-6 overflow-y-auto">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-emerald-400 mb-2 flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload Source PDF (Optional)
            </label>
            {!pdfFileName ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-600 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 hover:bg-gray-800 transition-all duration-200"
              >
                <div className="p-3 bg-gray-700 rounded-full mb-2">
                  <Upload className="h-5 w-5 text-emerald-400" />
                </div>
                <span className="text-sm text-gray-400">Click to upload PDF context</span>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".pdf" className="hidden" />
              </div>
            ) : (
              <div className="flex items-center justify-between bg-gray-700/50 p-3 rounded-xl border border-emerald-500/30">
                <div className="flex items-center gap-2 overflow-hidden">
                  <FileText className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span className="text-sm text-gray-200 truncate">{pdfFileName}</span>
                </div>
                <button type="button" onClick={removePDF} className="p-1 hover:bg-red-500/20 rounded-full transition-colors">
                  <X className="h-4 w-4 text-red-400" />
                </button>
              </div>
            )}
            {isExtractingPDF && (
               <div className="mt-2 text-xs text-emerald-400 animate-pulse flex items-center gap-2">
                 <div className="w-3 h-3 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin"></div>
                 Processing PDF...
               </div>
            )}
          </div>

          <div>
            <label htmlFor="qaChapterName" className="block text-sm font-medium text-emerald-400 mb-1">Subject / Chapter Name</label>
            <input 
              type="text" 
              id="qaChapterName" 
              value={chapterName} 
              onChange={(e) => {
                setChapterName(e.target.value);
                if (!editTitle) setTitle(e.target.value);
              }} 
              placeholder="e.g., Biology Chapter 2" 
              className="w-full bg-gray-900 text-gray-200 border border-gray-600 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all" 
            />
          </div>

          <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20">
            <label htmlFor="qaCount" className="block text-sm font-medium text-emerald-200 mb-2">How many questions to generate?</label>
            <div className="flex items-center gap-4">
               <input type="range" min="1" max="100" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="flex-grow accent-emerald-500 h-2 bg-gray-600 rounded-full appearance-none cursor-pointer" />
               <span className="bg-emerald-600 px-3 py-1 rounded-full text-sm font-bold min-w-[50px] text-center">{count}</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="qa-text" className="block text-sm font-medium text-gray-300 font-bold">Main Text / Context Box</label>
              <button type="button" onClick={() => setText('')} className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold px-2 py-1 rounded-md hover:bg-gray-700 transition-colors">
                  Clear
              </button>
            </div>
            <textarea id="qa-text" value={text} onChange={(e) => setText(e.target.value)} required placeholder="Paste text here or AI will use your PDF/Topic to generate Q&A..." rows={6} className="w-full bg-gray-900 text-gray-200 border border-gray-600 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none" />
          </div>
        </div>
        
        <div className="pt-4 border-t border-gray-700/50 space-y-4">
            <h3 className="text-md font-semibold text-emerald-300">Quick Manual Add</h3>
            <div>
                <label htmlFor="manual-question" className="block text-sm font-medium text-gray-300 mb-1">Question</label>
                <textarea 
                    id="manual-question" 
                    ref={manualQuestionRef}
                    value={manualQuestion} 
                    onChange={(e) => setManualQuestion(e.target.value)} 
                    placeholder="Enter the question here..." 
                    rows={2} 
                    className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                />
            </div>
            <div>
                <label htmlFor="manual-answer" className="block text-sm font-medium text-gray-300 mb-1">Answer</label>
                <textarea 
                    id="manual-answer" 
                    value={manualAnswer} 
                    onChange={(e) => setManualAnswer(e.target.value)} 
                    placeholder="Enter the answer here..." 
                    rows={3} 
                    className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" 
                />
            </div>
            <button 
                type="button" 
                onClick={handleAddManualQA} 
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
            >
                Add Q&A to Text Above
            </button>
        </div>

        <div>
          <label htmlFor="qa-count" className="block text-sm font-medium text-gray-300 mb-1">Number of Questions (1-5000)</label>
          <input type="number" id="qa-count" value={isNaN(count) ? '' : count} onChange={(e) => setCount(e.target.value === '' ? NaN : parseInt(e.target.value, 10))} min="1" max="5000" required className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div>
            <div className="flex items-center justify-between">
            <label htmlFor="edit-title-toggle" className="cursor-pointer">
                <span className="block text-sm font-medium text-gray-300">Edit Page Title</span>
                <span className="block text-xs text-gray-400">Change main title of the page.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="edit-title-toggle"
                aria-checked={editTitle}
                onClick={() => setEditTitle(!editTitle)}
                className={`${
                    editTitle ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        editTitle ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
            </div>
        </div>

        {editTitle && (
            <div>
                <label htmlFor="custom-title" className="block text-sm font-medium text-gray-300 mb-1">Page Title</label>
                <input type="text" id="custom-title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
        )}
        
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="add-header-toggle-qa" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Add Styled Header</span>
              <span className="block text-xs text-gray-400">Adds a sticky header to the page.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="add-header-toggle-qa"
                aria-checked={addHeader}
                onClick={() => setAddHeader(!addHeader)}
                className={`${
                    addHeader ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        addHeader ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        {addHeader && (
          <div className="space-y-4 pt-4 border-t border-gray-700/50 animate-in slide-in-from-top-2 duration-300">
             <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-300">Header Themes & Content</h3>
                <div className="flex gap-1.5">
                    {HEADER_THEMES.slice(0, 4).map((theme, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleThemeChange(i)}
                        title={theme.name}
                        className={`w-5 h-5 rounded-full border border-gray-600 transition-transform ${selectedThemeIndex === i ? 'scale-125 ring-2 ring-indigo-500' : 'hover:scale-110'}`}
                        style={{ backgroundColor: theme.bg }}
                      />
                    ))}
                    <button 
                      type="button" 
                      onClick={() => handleThemeChange('custom')}
                      title="Custom Palette"
                      className={`w-5 h-5 rounded-full border border-gray-600 flex items-center justify-center bg-gradient-to-tr from-indigo-500 to-purple-500 transition-transform ${selectedThemeIndex === 'custom' ? 'scale-125 ring-2 ring-indigo-500' : 'hover:scale-110'}`}
                    >
                      <span className="text-[8px] text-white">🎨</span>
                    </button>
                </div>
             </div>
             
             <div className="grid grid-cols-1 gap-3">
               <div>
                 <label htmlFor="headerLine1-qa" className="block text-xs font-medium text-gray-400 mb-1">Line 1</label>
                 <input type="text" id="headerLine1-qa" value={headerLine1} onChange={(e) => setHeaderLine1(e.target.value)} placeholder="+2 2ND YEAR" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
               </div>
               <div>
                 <label htmlFor="headerLine2-qa" className="block text-xs font-medium text-gray-400 mb-1">Line 2</label>
                 <input type="text" id="headerLine2-qa" value={headerLine2} onChange={(e) => setHeaderLine2(e.target.value)} placeholder="Subject- MIL ODIA" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
               </div>
               <div>
                 <label htmlFor="headerLine3-qa" className="block text-xs font-medium text-gray-400 mb-1">Line 3</label>
                 <input type="text" id="headerLine3-qa" value={headerLine3} onChange={(e) => setHeaderLine3(e.target.value)} placeholder="Chapter - Dj song" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
               </div>
             </div>

             <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-gray-400">Theme Selector</label>
                    <select 
                      value={selectedThemeIndex === 'custom' ? 'custom' : selectedThemeIndex} 
                      onChange={(e) => handleThemeChange(e.target.value === 'custom' ? 'custom' : parseInt(e.target.value, 10))}
                      className="bg-gray-700 text-gray-200 text-xs border border-gray-600 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {HEADER_THEMES.map((t, i) => (
                        <option key={i} value={i}>{t.name}</option>
                      ))}
                      <option value="custom">Custom Palette...</option>
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="headerFontColor-qa" className="block text-[10px] font-medium text-gray-500 mb-1">Font Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" id="headerFontColor-qa" name="fontColor" value={headerStyles.fontColor} onChange={handleStyleChange} className="w-8 h-8 p-0 bg-transparent border-0 rounded cursor-pointer overflow-hidden" />
                      <input type="text" value={headerStyles.fontColor} onChange={(e) => setHeaderStyles(prev => ({...prev, fontColor: e.target.value}))} className="flex-1 bg-gray-900/30 text-gray-400 text-[10px] border border-gray-700 rounded px-1 py-0.5 focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="headerBackgroundColor-qa" className="block text-[10px] font-medium text-gray-500 mb-1">Background Color</label>
                    <div className="flex items-center gap-2">
                      <input type="color" id="headerBackgroundColor-qa" name="backgroundColor" value={headerStyles.backgroundColor} onChange={handleStyleChange} className="w-8 h-8 p-0 bg-transparent border-0 rounded cursor-pointer overflow-hidden" />
                      <input type="text" value={headerStyles.backgroundColor} onChange={(e) => setHeaderStyles(prev => ({...prev, backgroundColor: e.target.value}))} className="flex-1 bg-gray-900/30 text-gray-400 text-[10px] border border-gray-700 rounded px-1 py-0.5 focus:outline-none" />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="headerTextAlign-qa" className="block text-[10px] font-medium text-gray-500 mb-1">Alignment</label>
                  <div className="flex bg-gray-900/50 rounded-md p-0.5 border border-gray-700">
                    {(['left', 'center', 'right'] as const).map(align => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => setHeaderStyles(prev => ({ ...prev, textAlign: align }))}
                        className={`flex-1 py-1 text-[10px] font-bold rounded capitalize transition-all ${headerStyles.textAlign === align ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-300'}`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
             </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="add-password-toggle-qa" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Add Password Protection</span>
              <span className="block text-xs text-gray-400">Requires a password to view the HTML.</span>
            </label>
            <button
                type="button"
                role="switch"
                id="add-password-toggle-qa"
                aria-checked={addPassword}
                onClick={handlePasswordToggle}
                className={`${
                    addPassword ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        addPassword ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>
        
        {addPassword && (
          <div className="space-y-4 pt-4 border-t border-gray-700/50">
             <h3 className="text-sm font-semibold text-gray-300">Set Passwords</h3>
             <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="password-qa" className="block text-sm font-medium text-gray-300">Passwords (comma-separated)</label>
                    <button type="button" onClick={() => setPassword('')} className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold px-2 py-1 rounded-md hover:bg-gray-700 transition-colors">
                        Clear
                    </button>
                </div>
               <input type="text" id="password-qa" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="e.g., 7205,9090,7290" className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
             </div>

             <div className="flex items-center justify-between mt-4">
               <label htmlFor="custom-auth-msg-toggle-qa" className="cursor-pointer">
                 <span className="block text-sm font-medium text-gray-300">Custom Password Message</span>
                 <span className="block text-xs text-gray-400">Use custom text on the lock screen.</span>
               </label>
               <button
                   type="button"
                   role="switch"
                   id="custom-auth-msg-toggle-qa"
                   aria-checked={addCustomAuthMessage}
                   onClick={() => setAddCustomAuthMessage(!addCustomAuthMessage)}
                   className={`${
                    addCustomAuthMessage ? 'bg-indigo-600' : 'bg-gray-600'
                   } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
               >
                   <span
                       aria-hidden="true"
                       className={`${
                        addCustomAuthMessage ? 'translate-x-5' : 'translate-x-0'
                       } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                   />
               </button>
             </div>
             
             {addCustomAuthMessage && (
               <div>
                  <label htmlFor="authMessage-qa" className="block text-sm font-medium text-gray-300 mb-1">Message Text</label>
                  <textarea 
                    id="authMessage-qa" 
                    value={authMessage} 
                    onChange={(e) => setAuthMessage(e.target.value)} 
                    rows={4} 
                    className="w-full bg-gray-900/50 text-gray-200 border border-gray-600 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
                  />
               </div>
             )}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="include-parentheses-toggle-qa" className="cursor-pointer">
              <span className="block text-sm font-medium text-gray-300">Include Bilingual Text</span>
              <span className="block text-xs text-gray-400">Assumes text format: English (Odia).</span>
            </label>
            <button
                type="button"
                role="switch"
                id="include-parentheses-toggle-qa"
                aria-checked={includeParentheses}
                onClick={handleIncludeParenthesesToggle}
                className={`${
                    includeParentheses ? 'bg-indigo-600' : 'bg-gray-600'
                } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
            >
                <span
                    aria-hidden="true"
                    className={`${
                        includeParentheses ? 'translate-x-5' : 'translate-x-0'
                    } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
          </div>
        </div>

        {includeParentheses && (
            <div>
                <div className="flex items-center justify-between">
                    <label htmlFor="enable-lang-toggle-qa" className="cursor-pointer">
                        <span className="block text-sm font-medium text-gray-300">Enable Language Toggle Buttons</span>
                        <span className="block text-xs text-gray-400">Adds Odia/English buttons to the page.</span>
                    </label>
                    <button
                        type="button"
                        role="switch"
                        id="enable-lang-toggle-qa"
                        aria-checked={enableLanguageToggle}
                        onClick={() => setEnableLanguageToggle(!enableLanguageToggle)}
                        className={`${
                            enableLanguageToggle ? 'bg-indigo-600' : 'bg-gray-600'
                        } relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-800`}
                    >
                        <span
                            aria-hidden="true"
                            className={`${
                                enableLanguageToggle ? 'translate-x-5' : 'translate-x-0'
                            } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                        />
                    </button>
                </div>
            </div>
        )}

      </div>
      <div className="p-3 border-t border-gray-700 mt-auto">
        <button type="submit" disabled={isGenerating} className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed">
          {isGenerating ? (
            <>
             <div className="w-5 h-5 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
              Generating...
            </>
          ) : (isBlurredMode ? 'Generate 2/3 Mark HTML' : 'Generate HTML') }
        </button>
      </div>
    </form>
  )
}
