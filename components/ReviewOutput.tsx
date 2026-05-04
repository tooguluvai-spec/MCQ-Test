
// Add React to imports to fix namespace errors
import React, { useMemo, useState } from 'react';
import type { Question, HeaderContent, HeaderStyleOptions } from '../App';
import { SparklesIcon } from './icons/SparklesIcon';
import { Loader } from './Loader';

interface QuizOutputProps {
  questions: Question[];
  rawHtml: string;
  onClearAll: () => void;
  isGenerating: boolean;
  error: string | null;
  quizTopic: string;
  withHeader: boolean;
  headerContent: HeaderContent | null;
  headerStyles: HeaderStyleOptions | null;
  withPassword?: boolean;
  password?: string;
  customPasswordMessage?: string | null;
  languageToggleEnabled?: boolean;
  withSoundEffects?: boolean;
  isBlurredMode?: boolean;
}

const CopyIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75" />
  </svg>
);

const TrashIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.201-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
  </svg>
);

const WelcomeMessage: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-8">
        <SparklesIcon className="h-16 w-16 mb-4 text-indigo-500" />
        <h3 className="text-2xl font-bold text-gray-300">Generated HTML Output</h3>
        <p className="mt-2 max-w-sm">
            Your generated quiz or Q&A HTML will appear here. Use the form on the left to get started.
        </p>
    </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center h-full text-center text-red-300 p-8">
        <div className="w-16 h-16 mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-full h-full text-red-500">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
        </div>
        <h3 className="text-2xl font-bold text-red-400">Generation Failed</h3>
        <p className="mt-2 max-w-md bg-red-900/40 p-2 rounded-md font-mono text-xs">
            {message}
        </p>
    </div>
);

const escapeHTML = (str: string) => str ? str.replace(/</g, "&lt;").replace(/>/g, "&gt;") : '';

const getPasswordProtectionSnippets = (password?: string, customMessage?: string) => {
    const passwords = (password || '')
      .split(',')
      .map(p => p.trim())
      .filter(Boolean);

    if (passwords.length === 0) {
      return { html: '', css: '', js: '' };
    }

    const passwordsArrayString = JSON.stringify(passwords);

    const messageContent = customMessage 
        ? customMessage.replace(/\n/g, '<br/>') 
        : 'Please enter the password to continue.';

    const html = `
  <div id="password-overlay">
      <div id="password-box">
          <h2>Password Protected</h2>
          <p>${messageContent}</p>
          <input type="password" id="password-input" placeholder="Password" autofocus>
          <button id="password-submit">Submit</button>
          <p id="password-error" style="display: none; color: #f02849;">Incorrect Password</p>
      </div>
  </div>`;

    const css = `
      #password-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0, 0, 0, 0.8); display: flex; justify-content: center; align-items: center; z-index: 9999; backdrop-filter: blur(5px); }
      #password-box { background-color: #fff; padding: 30px; border-radius: 8px; text-align: center; box-shadow: 0 5px 15px rgba(0,0,0,0.3); width: 90%; max-width: 350px; }
      #password-box h2 { margin-top: 0; color: #333; }
      #password-box p { color: #666; }
      #password-input { width: 100%; padding: 12px; margin: 15px 0; border: 1px solid #ccc; border-radius: 5px; box-sizing: border-box; font-size: 1em; }
      #password-submit { width: 100%; padding: 12px; border: none; background-color: #1877f2; color: white; border-radius: 6px; cursor: pointer; font-size: 1.1em; font-weight: bold; }
      #password-submit:hover { background-color: #166fe5; }`;

    const js = `
          const correctPasswords = ${passwordsArrayString};
          const passwordOverlay = document.getElementById('password-overlay');
          const passwordInput = document.getElementById('password-input');
          const passwordSubmit = document.getElementById('password-submit');
          const passwordError = document.getElementById('password-error');
          
          const checkPassword = () => {
              if (correctPasswords.includes(passwordInput.value.trim())) {
                  passwordOverlay.style.display = 'none';
              } else {
                  passwordError.style.display = 'block';
                  passwordInput.value = '';
                  passwordInput.focus();
              }
          };
          
          if (passwordSubmit) {
              passwordSubmit.addEventListener('click', checkPassword);
          }
          if (passwordInput) {
              passwordInput.addEventListener('keypress', (e) => {
                  passwordError.style.display = 'none';
                  if (e.key === 'Enter') {
                      e.preventDefault();
                      checkPassword();
                  }
              });
          }
          `;
    return { html, css, js };
};

const getFullScreenSnippets = () => {
    const html = `
    <button id="fullscreen-toggle-btn" title="Toggle Full Screen" aria-label="Toggle Full Screen">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
        </svg>
    </button>`;

    const css = `
        #fullscreen-toggle-btn {
            position: fixed;
            top: 15px;
            right: 15px;
            z-index: 9999;
            background-color: white;
            border: 1px solid #ccc;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            transition: all 0.2s;
            opacity: 0.8;
        }
        #fullscreen-toggle-btn:hover {
            opacity: 1;
            transform: scale(1.1);
            background-color: #f8f9fa;
        }
        #fullscreen-toggle-btn svg {
            width: 20px;
            height: 20px;
            color: #333;
        }
        @media print {
            #fullscreen-toggle-btn { display: none; }
        }
    `;

    const js = `
        const fsBtn = document.getElementById('fullscreen-toggle-btn');
        if (fsBtn) {
            fsBtn.addEventListener('click', () => {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(err => {
                        console.error('Error enabling full-screen mode:', err.message);
                    });
                } else {
                    if (document.exitFullscreen) {
                        document.exitFullscreen();
                    }
                }
            });
        }
    `;
    return { html, css, js };
};

const getDarkModeSnippets = () => {
    const html = `
    <button id="dark-mode-toggle-btn" title="Toggle Dark Mode" aria-label="Toggle Dark Mode">
        <svg id="sun-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" style="display: none;">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M3 12h2.25m.386-6.364l1.591 1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M12 7.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9z" />
        </svg>
        <svg id="moon-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
        </svg>
    </button>`;

    const css = `
        #dark-mode-toggle-btn {
            position: fixed;
            top: 70px;
            right: 15px;
            z-index: 9999;
            background-color: white;
            border: 1px solid #ccc;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            transition: all 0.2s;
            opacity: 0.8;
        }
        #dark-mode-toggle-btn:hover {
            opacity: 1;
            transform: scale(1.1);
            background-color: #f8f9fa;
        }
        #dark-mode-toggle-btn svg {
            width: 20px;
            height: 20px;
            color: #333;
        }
        body.dark-mode {
            background-color: #0d1117 !important;
            color: #c9d1d9 !important;
        }
        body.dark-mode .quiz-container,
        body.dark-mode .answer,
        body.dark-mode .quiz-question-container {
            background-color: #161b22 !important;
            color: #c9d1d9 !important;
            border-color: #30363d !important;
        }
        body.dark-mode .question {
            color: #58a6ff !important;
        }
        body.dark-mode .option {
            border-color: #30363d !important;
            color: #c9d1d9 !important;
        }
        body.dark-mode .option:hover {
            background-color: #21262d !important;
        }
        body.dark-mode .explanation {
            background-color: #0d1117 !important;
            border-color: #30363d !important;
            color: #8b949e !important;
        }
        body.dark-mode h1, body.dark-mode h2, body.dark-mode .title-text-1, body.dark-mode .title-text-2 {
            color: #f0f6fc !important;
        }
        body.dark-mode .header-container {
            background-color: rgba(13, 17, 23, 0.85) !important;
        }
        body.dark-mode .option.selected.correct,
        body.dark-mode .option.correct-answer {
            background-color: #062a1c !important;
            border-color: #2ea043 !important;
            color: #aff5b4 !important;
        }
        body.dark-mode .option.selected.incorrect {
            background-color: #321111 !important;
            border-color: #f85149 !important;
            color: #ffd7d5 !important;
        }
        body.dark-mode .lang-btn {
            background-color: #161b22;
            border-color: #30363d;
            color: #c9d1d9;
        }
        body.dark-mode .lang-btn.active {
            background-color: #e0b400;
            color: black;
            border-color: #e0b400;
        }
        body.dark-mode #fullscreen-toggle-btn {
            background-color: #30363d;
            border-color: #444;
        }
        body.dark-mode #fullscreen-toggle-btn svg {
            color: #f0f6fc;
        }
        @media print {
            #dark-mode-toggle-btn { display: none; }
        }
    `;

    const js = `
        const darkBtn = document.getElementById('dark-mode-toggle-btn');
        const sunIcon = document.getElementById('sun-icon');
        const moonIcon = document.getElementById('moon-icon');
        
        if (darkBtn) {
            darkBtn.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                const isDark = document.body.classList.contains('dark-mode');
                if (isDark) {
                    sunIcon.style.display = 'block';
                    moonIcon.style.display = 'none';
                    darkBtn.style.backgroundColor = '#30363d';
                    darkBtn.style.borderColor = '#444';
                    sunIcon.style.color = '#f0f6fc';
                } else {
                    sunIcon.style.display = 'none';
                    moonIcon.style.display = 'block';
                    darkBtn.style.backgroundColor = 'white';
                    darkBtn.style.borderColor = '#ccc';
                    moonIcon.style.color = '#333';
                }
            });
        }
    `;
    return { html, css, js };
};

const generateQAHtmlPage = (rawContent: string, withPassword?: boolean, password?: string, withHeader?: boolean, headerContent?: HeaderContent | null, headerStyles?: HeaderStyleOptions | null, languageToggleEnabled?: boolean, customPasswordMessage?: string | null, customTitle?: string | null, isBlurredMode?: boolean): string => {
    const { html: passwordHTML, css: passwordCSS, js: passwordJS } = getPasswordProtectionSnippets(withPassword ? password : undefined, customPasswordMessage || undefined);
    const { html: fullScreenBtnHTML, css: fullScreenCSS, js: fullScreenJS } = getFullScreenSnippets();
    const { html: darkModeHTML, css: darkModeCSS, js: darkModeJS } = getDarkModeSnippets();
    
    const hasCustomHeader = withHeader && headerContent && (headerContent.headerLine1 || headerContent.headerLine2 || headerContent.headerLine3);
  
    let headerHTML = '';
    if (hasCustomHeader) {
      const headerLines = [headerContent.headerLine1, headerContent.headerLine2, headerContent.headerLine3]
        .filter(line => line)
        .map(line => `<span>${escapeHTML(line)}</span>`)
        .join('\n            ');
      
      headerHTML = `
    <div class="header-container">
        <div class="black-rounded-header">
            <div class="header-content">
                ${headerLines}
            </div>
            <button id="remove-header-btn" title="Remove Header">&times;</button>
        </div>
    </div>`;
    }

    const headerStyleCSS = (hasCustomHeader && headerStyles) ? `
        .black-rounded-header { 
            background-color: ${headerStyles.backgroundColor} !important; 
            color: ${headerStyles.fontColor} !important; 
        }
        .header-content { 
            text-align: ${headerStyles.textAlign} !important; 
        }` : '';

    const langToggleHTML = languageToggleEnabled ? `
    <div class="lang-toggle-container">
        <button id="lang-odia" class="lang-btn active">ଓଡ଼ିଆ</button>
        <button id="lang-english" class="lang-btn">English</button>
    </div>` : '';

    const langToggleCSS = languageToggleEnabled ? `
        .lang-toggle-container { display: flex; justify-content: center; gap: 10px; margin: 15px auto; max-width: 800px; }
        .lang-btn { background-color: white; border: 2px solid #e0b400; padding: 8px 18px; font-size: 1em; font-weight: bold; cursor: pointer; border-radius: 8px; transition: all 0.2s; }
        .lang-btn.active { background-color: #e0b400; color: black; }
        .lang-btn:not(.active):hover { background-color: #f5f5f5; }` : '';

    const blurStyles = isBlurredMode ? `
        .answer {
            filter: blur(5px);
            transition: filter 0.3s ease, background 0.3s ease;
            cursor: pointer;
            position: relative;
        }
        .answer:hover {
            background: #e8f5e9;
        }
        .answer.revealed {
            filter: blur(0);
            cursor: default;
        }
        .answer::after {
            content: 'Click to see answer';
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.6);
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            pointer-events: none;
            transition: opacity 0.2s;
            opacity: 1;
        }
        .answer.revealed::after {
            opacity: 0;
        }
    ` : '';

    const qaStyles = `
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;800&family=Poppins:wght@400;600;800&display=swap');
        
        :root {
            --bg: #0f0c29;
            --card: #1a1745;
            --accent1: #f7971e;
            --accent2: #ff6fd8;
            --accent3: #3ec9fb;
            --text: #f0eeff;
            --muted: #a09cc0;
        }

        body { 
            font-family: 'Poppins', sans-serif; 
            background: var(--bg);
            margin: 0; 
            padding: 20px;
            color: var(--text);
            line-height: 1.6;
            min-height: 100vh;
        }

        .main-container {
            max-width: 700px;
            margin: 40px auto;
            padding: 0 10px;
        }

        h2 {
            font-size: clamp(24px, 6vw, 36px);
            font-weight: 800;
            text-align: center;
            margin-bottom: 50px;
            background: linear-gradient(to right, var(--accent3), var(--accent2));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 20px;
        }

        .qa-item {
            margin-bottom: 30px;
            padding: 30px;
            background: var(--card);
            border-radius: 24px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.4);
            border: 1px solid rgba(255,255,255,0.05);
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            animation: slideUp 0.6s ease-out backwards;
        }

        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } }

        .qa-item:hover {
            transform: translateY(-8px);
            border-color: rgba(62, 201, 251, 0.3);
            box-shadow: 0 30px 60px rgba(0,0,0,0.5);
        }

        .question {
            font-weight: 700;
            color: #fff;
            font-size: 1.3rem;
            margin-bottom: 20px;
            display: flex;
            gap: 15px;
        }

        .question-prefix {
            background: linear-gradient(135deg, var(--accent1), var(--accent2));
            color: #fff;
            width: 40px;
            height: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            font-weight: 800;
            font-size: 1.1rem;
            flex-shrink: 0;
            box-shadow: 0 5px 15px rgba(247, 151, 30, 0.3);
        }

        .answer {
            color: var(--muted);
            font-size: 1.1rem;
            padding-left: 55px;
            position: relative;
            white-space: pre-wrap;
        }

        .answer::before {
            content: '';
            position: absolute;
            left: 20px;
            top: 0;
            bottom: 0;
            width: 2px;
            background: linear-gradient(to bottom, var(--accent3), transparent);
        }

        .header-container { 
            position: sticky; 
            top: 20px; 
            z-index: 1000; 
            display: flex; 
            justify-content: center; 
            margin-bottom: 40px; 
        }

        .black-rounded-header { 
            display: flex; 
            align-items: center; 
            background: rgba(31, 41, 55, 0.85);
            backdrop-filter: blur(15px);
            color: white; 
            border-radius: 20px; 
            padding: 10px 10px 10px 25px; 
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4); 
            border: 1px solid rgba(255, 255, 255, 0.1);
            max-width: 90%;
        }

        .header-content { text-align: center; flex: 1; padding: 0 20px; font-weight: 700; font-size: 1rem; }

        #remove-header-btn {
            width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.1); border: none;
            color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s;
        }

        #remove-header-btn:hover { background: #ef4444; transform: rotate(90deg); }

        @media (max-width: 640px) {
            body { padding: 15px; }
            .qa-item { padding: 25px 20px; border-radius: 20px; }
            .question { font-size: 1.15rem; }
            .answer { padding-left: 20px; font-size: 1rem; }
            .answer::before { left: 0; }
        }
    `;
    
    const bookIconSVG = `<svg class="title-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
    </svg>`;

    const displayTitle = customTitle || (isBlurredMode ? "2 Mark & 3 Mark Questions" : "Important Questions and Answers");
    
    const pageTitleHTML = `<h2>
      ${bookIconSVG}
      <span>${escapeHTML(displayTitle)}</span>
    </h2>`;

    const wrappedContent = `
    <div class="main-container">
        ${pageTitleHTML}
        ${rawContent.replace(/<div class="question">/g, '<div class="qa-item"><div class="question"><span class="question-prefix">Q.</span><span>').replace(/<\/div>\s*<div class="answer">/g, '</span></div><div class="answer">').replace(/<\/div>(?!\s*<div class="answer">)/g, '</div></div>')}
    </div>`;
    
    const headerJS = hasCustomHeader ? `
      const headerContainer = document.querySelector('.header-container');
      const removeHeaderBtn = document.getElementById('remove-header-btn');
      if (removeHeaderBtn && headerContainer) {
          removeHeaderBtn.addEventListener('click', () => {
              headerContainer.style.opacity = '0';
              setTimeout(() => headerContainer.style.display = 'none', 300);
          });
      }` : '';
    
    const blurJS = isBlurredMode ? `
        const answers = document.querySelectorAll('.answer');
        answers.forEach(ans => {
            ans.addEventListener('click', function() {
                this.classList.add('revealed');
            });
        });
    ` : '';

    const langToggleJS = languageToggleEnabled ? `
            const langOdiaBtn = document.getElementById('lang-odia');
            const langEnglishBtn = document.getElementById('lang-english');
            if (langOdiaBtn && langEnglishBtn) {
              const elements = document.querySelectorAll('.question, .answer');
              const originalTexts = new Map();

              elements.forEach(el => {
                originalTexts.set(el, el.innerHTML);
              });

              const switchLanguage = (lang) => {
                if (lang === 'odia') {
                  langOdiaBtn.classList.add('active');
                  langEnglishBtn.classList.remove('active');
                } else {
                  langEnglishBtn.classList.add('active');
                  langOdiaBtn.classList.remove('active');
                }

                elements.forEach(el => {
                  const originalHtml = originalTexts.get(el);
                  const isAnswer = el.classList.contains('answer');
                  const prefix = isAnswer ? '<b>Answer:</b> ' : 'Q. ';
                  
                  // Remove prefix for matching
                  let textContent = originalHtml;
                  if (textContent.startsWith(prefix)) {
                      textContent = textContent.substring(prefix.length);
                  }

                  const bilingualMatch = textContent.match(/(.*)\\s*\\(([^\\(]*[\\u0B00-\\u0B7F]+[^\\)]*)\\)\\s*$/s);

                  let newText;
                  if (bilingualMatch) {
                      const englishPart = bilingualMatch[1].trim();
                      const odiaPart = bilingualMatch[2].trim();
                      newText = lang === 'odia' ? odiaPart : englishPart;
                  } else {
                      newText = textContent;
                  }
                  
                  // Re-add prefix carefully
                  if (isAnswer) {
                      el.innerHTML = '<b>Answer:</b> ' + (newText || textContent);
                  } else {
                      // Question handling - preserve "Q." if it was there
                      el.innerHTML = (newText || textContent);
                  }
                });
              };

              langOdiaBtn.addEventListener('click', () => switchLanguage('odia'));
              langEnglishBtn.addEventListener('click', () => switchLanguage('english'));
              switchLanguage('odia');
            }` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHTML(displayTitle)}</title>
    <style>
        ${qaStyles}
        ${passwordCSS}
        ${langToggleCSS}
        ${headerStyleCSS}
        ${fullScreenCSS}
        ${darkModeCSS}
    </style>
</head>
<body>
    ${passwordHTML}
    ${fullScreenBtnHTML}
    ${darkModeHTML}
    ${headerHTML}
    ${langToggleHTML}
    ${wrappedContent}
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            ${passwordJS}
            ${headerJS}
            ${langToggleJS}
            ${blurJS}
            ${fullScreenJS}
            ${darkModeJS}
        });
    <\/script>
</body>
</html>`;
};


const getLanguageToggleSnippets = (enabled?: boolean) => {
  if (!enabled) return { html: '', css: '', js: '' };
  return {
    html: `
    <div class="lang-toggle-container">
        <button id="lang-odia" class="lang-btn active">ଓଡ଼ିଆ</button>
        <button id="lang-english" class="lang-btn">English</button>
    </div>`,
    css: `
        .lang-toggle-container { display: flex; justify-content: center; gap: 10px; margin: 15px auto; max-width: 800px; }
        .lang-btn { background-color: white; border: 2px solid #e0b400; padding: 8px 18px; font-size: 1em; font-weight: bold; cursor: pointer; border-radius: 8px; transition: all 0.2s; }
        .lang-btn.active { background-color: #e0b400; color: black; }
        .lang-btn:not(.active):hover { background-color: #f5f5f5; }`,
    js: `
            const langOdiaBtn = document.getElementById('lang-odia');
            const langEnglishBtn = document.getElementById('lang-english');
            if (langOdiaBtn && langEnglishBtn) {
              const elements = document.querySelectorAll('.question, .option-text, .explanation, .qa-item .question, .answer');
              const originalTexts = new Map();

              const getParts = (text) => {
                const match = text.match(/^(.*)\s*\((.*)\)\s*$/);
                return match ? { english: match[1].trim(), odia: match[2].trim() } : null;
              };

              elements.forEach(el => {
                const parts = getParts(el.innerText);
                if (parts) {
                  originalTexts.set(el, parts);
                  el.innerText = parts.odia; // Default to Odia
                }
              });

              langOdiaBtn.addEventListener('click', () => {
                langOdiaBtn.classList.add('active');
                langEnglishBtn.classList.remove('active');
                elements.forEach(el => {
                  const parts = originalTexts.get(el);
                  if (parts) el.innerText = parts.odia;
                });
              });

              langEnglishBtn.addEventListener('click', () => {
                langEnglishBtn.classList.add('active');
                langOdiaBtn.classList.remove('active');
                elements.forEach(el => {
                  const parts = originalTexts.get(el);
                  if (parts) el.innerText = parts.english;
                });
              });
            }`
  };
};

const generateDefaultQuizHTML = (questions: Question[], withPassword?: boolean, password?: string, languageToggleEnabled?: boolean, withSoundEffects?: boolean, customPasswordMessage?: string | null) => {
  const { html: passwordHTML, css: passwordCSS, js: passwordJS } = getPasswordProtectionSnippets(withPassword ? password : undefined, customPasswordMessage || undefined);
  const { html: fullScreenBtnHTML, css: fullScreenCSS, js: fullScreenJS } = getFullScreenSnippets();
  const { html: darkModeHTML, css: darkModeCSS, js: darkModeJS } = getDarkModeSnippets();
  const { html: langToggleHTML, css: langToggleCSS, js: langToggleJS } = getLanguageToggleSnippets(languageToggleEnabled);

  const questionsData = JSON.stringify(questions);

  return `<!DOCTYPE html>
<html lang="or">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Interactive Quiz</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Oriya:wght@400;700&family=Poppins:wght@400;600;800&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #0f0c29;
    --card: #1a1745;
    --accent1: #f7971e;
    --accent2: #ff6fd8;
    --accent3: #3ec9fb;
    --correct: #00e676;
    --wrong: #ff1744;
    --text: #f0eeff;
    --muted: #a09cc0;
  }

  * { margin:0; padding:0; box-sizing:border-box; }

  body {
    font-family: 'Poppins', 'Noto Sans Oriya', sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
  }

  .quiz-wrapper {
    width: 100%;
    max-width: 650px;
    margin: 0 auto;
    padding: 20px;
    flex: 1;
  }

  /* Scoreboard & Progress */
  .scoreboard {
    background: rgba(255,255,255,0.05);
    border-radius: 24px;
    padding: 20px;
    display: flex;
    justify-content: space-around;
    margin: 20px 0;
    border: 1px solid rgba(255,255,255,0.1);
    backdrop-filter: blur(15px);
  }

  .score-item { text-align: center; }
  .score-val { display: block; font-size: 1.8rem; font-weight: 800; }
  .score-label { font-size: 0.75rem; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; }
  .val-total { color: var(--accent3); }
  .val-correct { color: var(--correct); }
  .val-wrong { color: var(--wrong); }

  .progress-container {
    height: 8px;
    background: rgba(255,255,255,0.1);
    border-radius: 20px;
    margin-bottom: 30px;
    overflow: hidden;
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.2);
  }
  .progress-bar {
    height: 100%;
    width: 0%;
    background: linear-gradient(90deg, var(--accent3), var(--accent2));
    transition: width 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }

  /* Question Card */
  .question-card {
    background: var(--card);
    border-radius: 28px;
    padding: 40px 30px 30px;
    box-shadow: 0 25px 60px rgba(0,0,0,0.5);
    position: relative;
    margin-bottom: 40px;
    border: 1px solid rgba(255,255,255,0.08);
    animation: slideIn 0.6s cubic-bezier(0.23, 1, 0.32, 1) forwards;
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(30px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .q-num {
    position: absolute;
    top: -18px;
    left: 30px;
    background: linear-gradient(135deg, var(--accent1), var(--accent2));
    padding: 6px 24px;
    border-radius: 50px;
    font-weight: 800;
    font-size: 0.95rem;
    box-shadow: 0 8px 20px rgba(247, 151, 30, 0.4);
    color: #fff;
  }

  .question-text {
    font-size: 1.4rem;
    line-height: 1.6;
    margin-bottom: 30px;
    font-weight: 700;
    color: #fff;
  }

  .options-grid {
    display: grid;
    gap: 15px;
  }

  .option-btn {
    background: rgba(255,255,255,0.04);
    border: 2px solid rgba(255,255,255,0.1);
    padding: 18px 22px;
    border-radius: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    text-align: left;
    color: #cbd5e1;
    font-family: inherit;
    font-size: 1.1rem;
    width: 100%;
    outline: none;
  }

  .option-btn:hover:not(.disabled) {
    background: rgba(255,255,255,0.1);
    border-color: var(--accent3);
    transform: translateX(10px);
    color: #fff;
  }

  .opt-label {
    width: 36px;
    height: 36px;
    background: rgba(255,255,255,0.1);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 18px;
    font-weight: 800;
    flex-shrink: 0;
    transition: all 0.3s;
    color: #fff;
  }

  .option-btn.correct {
    background: rgba(0, 230, 118, 0.15);
    border-color: var(--correct);
    color: var(--correct);
    box-shadow: 0 0 20px rgba(0, 230, 118, 0.2);
  }
  .option-btn.correct .opt-label { background: var(--correct); color: #000; }

  .option-btn.wrong {
    background: rgba(255, 23, 68, 0.15);
    border-color: var(--wrong);
    color: var(--wrong);
    box-shadow: 0 0 20px rgba(255, 23, 68, 0.2);
  }
  .option-btn.wrong .opt-label { background: var(--wrong); color: #fff; }

  .result-tag {
    margin-top: 25px;
    padding: 16px;
    border-radius: 16px;
    font-weight: 700;
    display: none;
    animation: fadeIn 0.4s ease;
    text-align: center;
  }
  .result-tag.show { display: block; }
  .tag-correct { background: rgba(0, 230, 118, 0.1); border: 1px solid var(--correct); color: var(--correct); }
  .tag-wrong { background: rgba(255, 23, 68, 0.1); border: 1px solid var(--wrong); color: var(--wrong); }

  .explanation {
    margin-top: 20px;
    font-size: 1rem;
    color: var(--muted);
    line-height: 1.6;
    padding: 20px;
    background: rgba(0,0,0,0.2);
    border-radius: 16px;
    border-left: 4px solid var(--accent3);
  }

  #final-screen {
    display: none;
    text-align: center;
    padding: 40px 0;
    animation: zoomIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
  }

  @keyframes zoomIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }

  .trophy { font-size: 6rem; margin-bottom: 25px; display: block; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.3)); }
  .final-score-val { font-size: 5rem; font-weight: 900; background: linear-gradient(to right, var(--accent1), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 15px; }
  .stars { color: #ffd700; font-size: 2rem; margin-bottom: 30px; letter-spacing: 5px; }
  
  .retry-btn {
    background: linear-gradient(135deg, var(--accent3), #2196f3);
    color: #fff;
    border: none;
    padding: 18px 50px;
    border-radius: 100px;
    font-weight: 800;
    font-size: 1.2rem;
    cursor: pointer;
    box-shadow: 0 15px 30px rgba(33, 150, 243, 0.4);
    transition: all 0.4s;
    margin-top: 20px;
  }

  .controls { position: fixed; bottom: 30px; right: 30px; display: flex; flex-direction: column; gap: 15px; z-index: 1000; }
  .control-btn {
    width: 50px; height: 50px; border-radius: 15px; background: rgba(26, 23, 69, 0.9); border: 1px solid rgba(255,255,255,0.2); color: #fff;
    display: flex; align-items: center; justify-content: center; cursor: pointer; backdrop-filter: blur(10px); transition: all 0.3s;
  }

  ${passwordCSS}
  ${langToggleCSS}
  ${darkModeCSS}

  @media (max-width: 600px) {
    .quiz-wrapper { padding: 15px; }
    .question-card { padding: 35px 20px 25px; border-radius: 24px; }
    .question-text { font-size: 1.2rem; }
  }
</style>
</head>
<body>
  ${passwordHTML}
  ${darkModeHTML}
  <div class="quiz-wrapper">
    <div class="scoreboard" id="main-scoreboard">
      <div class="score-item">
        <span class="score-val val-total" id="total-q-display">0</span>
        <span class="score-label">Questions</span>
      </div>
      <div class="score-item">
        <span class="score-val val-correct" id="correct-q-display">0</span>
        <span class="score-label">Correct</span>
      </div>
      <div class="score-item">
        <span class="score-val val-wrong" id="wrong-q-display">0</span>
        <span class="score-label">Wrong</span>
      </div>
    </div>

    <div class="progress-container">
      <div class="progress-bar" id="progress"></div>
    </div>

    ${languageToggleEnabled ? langToggleHTML : ''}

    <div id="quiz-container"></div>

    <div id="final-screen">
      <span class="trophy">&#127942;</span>
      <div class="final-score-val" id="final-score-pct">0%</div>
      <div class="stars" id="final-stars"></div>
      <p id="final-msg" style="font-size: 1.2rem; color: var(--muted); margin-bottom: 30px"></p>
      <button class="retry-btn" onclick="location.reload()">Restart Quiz</button>
    </div>
  </div>

  <div class="controls">
    <button class="control-btn" id="fullscreen-btn" title="Toggle Fullscreen">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
    </button>
    ${fullScreenBtnHTML}
  </div>

  <script>
    const questions = ${questionsData};
    let correctCount = 0;
    let wrongCount = 0;
    let answeredCount = 0;
    const totalQuestions = questions.length;

    function speak(text) {
        if (!${!!withSoundEffects}) return;
        const msg = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(msg);
    }

    function initQuiz() {
      document.getElementById('total-q-display').textContent = totalQuestions;
      const quizContainer = document.getElementById('quiz-container');

      questions.forEach((q, idx) => {
        const card = document.createElement('div');
        card.className = 'question-card';
        card.style.animationDelay = (idx * 0.1) + 's';
        
        let optionsHtml = '';
        q.options.forEach(opt => {
          optionsHtml += \`
            <button class="option-btn" onclick="handleSelect(this, '\${opt.id}', '\${q.correctAnswer}', \${idx})">
              <span class="opt-label">\${opt.id}</span>
              <span class="opt-text">\${opt.text}</span>
            </button>\`;
        });

        card.innerHTML = \`
          <div class="q-num">Question \${idx + 1} / \${totalQuestions}</div>
          <div class="question-text">\${q.questionText}</div>
          <div class="options-grid">\${optionsHtml}</div>
          <div class="result-tag" id="result-\${idx}"></div>
          <div class="explanation" id="expl-\${idx}" style="display:none">
            <strong>Insight:</strong> \${q.explanation}
          </div>
        \`;
        quizContainer.appendChild(card);
      });

      ${langToggleJS}
      ${passwordJS}
      ${fullScreenJS}
      ${darkModeJS}
      document.getElementById('fullscreen-btn').addEventListener('click', () => {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen();
        else document.exitFullscreen();
      });
    }

    window.handleSelect = function(btn, selected, correct, idx) {
      const card = btn.closest('.question-card');
      if (card.classList.contains('answered')) return;
      card.classList.add('answered');
      
      const isCorrect = selected === correct;
      const resultTag = document.getElementById('result-' + idx);
      const expl = document.getElementById('expl-' + idx);
      
      if (isCorrect) {
        correctCount++;
        btn.classList.add('correct');
        resultTag.textContent = '✨ Correct Answer!';
        resultTag.className = 'result-tag show tag-correct';
        speak('correct');
      } else {
        wrongCount++;
        btn.classList.add('wrong');
        resultTag.textContent = '❌ Incorrect';
        resultTag.className = 'result-tag show tag-wrong';
        card.querySelectorAll('.option-btn').forEach(b => {
          if (b.querySelector('.opt-label').textContent === correct) b.classList.add('correct');
        });
        speak('wrong');
      }
      expl.style.display = 'block';
      answeredCount++;
      document.getElementById('correct-q-display').textContent = correctCount;
      document.getElementById('wrong-q-display').textContent = wrongCount;
      document.getElementById('progress').style.width = (answeredCount / totalQuestions * 100) + '%';

      if (answeredCount === totalQuestions) {
        setTimeout(() => {
          document.getElementById('quiz-container').style.display = 'none';
          document.getElementById('main-scoreboard').style.display = 'none';
          const finalScorePct = Math.round((correctCount / totalQuestions) * 100);
          document.getElementById('final-score-pct').textContent = finalScorePct + '%';
          let stars = '⭐';
          if(finalScorePct >= 90) stars = '⭐⭐⭐⭐⭐';
          else if(finalScorePct >= 70) stars = '⭐⭐⭐⭐';
          else if(finalScorePct >= 50) stars = '⭐⭐⭐';
          document.getElementById('final-stars').textContent = stars;
          document.getElementById('final-screen').style.display = 'block';
        }, 1000);
      }
    };
    initQuiz();
  <\/script>
</body>
</html>`;
};

const generateStyledQuizHTML = (questions: Question[], topic: string, headerContent: HeaderContent | null, headerStyles: HeaderStyleOptions | null, withPassword?: boolean, password?: string, languageToggleEnabled?: boolean, withSoundEffects?: boolean, customPasswordMessage?: string | null) => {
  const { html: passwordHTML, css: passwordCSS, js: passwordJS } = getPasswordProtectionSnippets(withPassword ? password : undefined, customPasswordMessage || undefined);
  const { html: fullScreenBtnHTML, css: fullScreenCSS, js: fullScreenJS } = getFullScreenSnippets();
  const { html: darkModeHTML, css: darkModeCSS, js: darkModeJS } = getDarkModeSnippets();
  const { html: langToggleHTML, css: langToggleCSS, js: langToggleJS } = getLanguageToggleSnippets(languageToggleEnabled);

  const questionsHTML = questions.map(q => `
    <!-- Question ${q.id} -->
    <div class="question-card" style="animation-delay: ${q.id * 0.1}s">
      <div class="q-num">Question ${q.id} / ${questions.length}</div>
      <p class="question-text" id="question-${q.id}">${escapeHTML(q.questionText)}</p>
      <div class="options-container" data-question-id="${q.id}">
        ${q.options.map(opt => `<button class="option-btn" data-correct="${opt.id === q.correctAnswer}">
            <span class="opt-label">${opt.id}</span>
            <span class="opt-text">${escapeHTML(opt.text)}</span>
        </button>`).join('\n        ')}
      </div>
      <div class="explanation" id="explanation-${q.id}" style="display: none;">
        <div class="explanation-tag">Insight</div>
        <div class="explanation-text">${escapeHTML(q.explanation)}</div>
      </div>
    </div>
  `).join('');

  const hasCustomHeader = headerContent && (headerContent.headerLine1 || headerContent.headerLine2 || headerContent.headerLine3);
  
  const headerLines = hasCustomHeader 
    ? [headerContent.headerLine1, headerContent.headerLine2, headerContent.headerLine3]
    : ['Quiz Master', `Topic: ${topic}`];

  const headerLinesHTML = headerLines
    .filter(line => line)
    .map(line => `<span>${escapeHTML(line)}</span>`)
    .join('\n                ');
    
  const headerContainerHTML = `
    <div class="header-container">
        <div class="black-rounded-header">
            <div class="header-content">
                ${headerLinesHTML}
            </div>
            <button id="remove-header-btn" title="Remove Header">&times;</button>
        </div>
    </div>`;

  const pageTitle = hasCustomHeader ? (headerContent.headerLine2 || headerContent.headerLine1 || topic) : topic;

  const headerJS = `
      const headerContainer = document.querySelector('.header-container');
      const removeHeaderBtn = document.getElementById('remove-header-btn');
      if (removeHeaderBtn && headerContainer) {
          removeHeaderBtn.addEventListener('click', () => {
              headerContainer.style.display = 'none';
          });
      }`;
  
  const headerStyleCSS = headerStyles ? `
        .black-rounded-header { 
            background-color: ${headerStyles.backgroundColor} !important; 
            color: ${headerStyles.fontColor} !important; 
        }
        .header-content { 
            text-align: ${headerStyles.textAlign} !important; 
        }` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHTML(pageTitle)} Quiz</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&family=Outfit:wght@600;800&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg: #0f0c29;
            --card: #1a1745;
            --accent1: #f7971e;
            --accent2: #ff6fd8;
            --accent3: #3ec9fb;
            --correct: #00e676;
            --wrong: #ff1744;
            --text: #f0eeff;
            --muted: #a09cc0;
        }

        body { 
            font-family: 'Poppins', sans-serif; 
            background: var(--bg);
            color: var(--text); 
            margin: 0; 
            padding: 0; 
            display: flex; 
            flex-direction: column; 
            min-height: 100vh;
        }

        .header-container { position: sticky; top: 0; z-index: 1000; padding: 20px 0; display: flex; justify-content: center; background: transparent; }
        
        .black-rounded-header { 
            display: flex; 
            align-items: center; 
            background: rgba(31, 41, 55, 0.9); 
            backdrop-filter: blur(15px); 
            color: white; 
            border-radius: 20px; 
            padding: 12px 12px 12px 25px; 
            font-size: 1.1em; 
            max-width: 90%; 
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5); 
            font-weight: 700; 
            border: 1px solid rgba(255,255,255,0.1); 
        }

        .header-content { flex: 1; text-align: center; padding-right: 20px; }
        .header-content span { display: block; opacity: 0.9; }

        #remove-header-btn { 
            background: rgba(255,255,255,0.1); border: none; color: white; font-size: 20px; cursor: pointer; 
            width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.3s; 
        }
        #remove-header-btn:hover { background: #ef4444; transform: rotate(90deg); }

        .quiz-content-wrapper { flex: 1; padding: 40px 20px; }
        
        .quiz-container { 
            max-width: 700px; 
            margin: 0 auto; 
        }

        h1 { 
            text-align: center; 
            background: linear-gradient(to right, var(--accent3), var(--accent2));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            font-size: clamp(30px, 8vw, 42px);
            font-weight: 800;
            margin-bottom: 50px;
        }

        .question-card { 
            background: var(--card);
            border-radius: 28px;
            padding: 40px 30px 30px;
            box-shadow: 0 25px 50px rgba(0,0,0,0.4);
            position: relative;
            margin-bottom: 40px;
            border: 1px solid rgba(255,255,255,0.05);
            animation: slideIn 0.6s ease-out backwards;
        }
        
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } }

        .q-num {
            position: absolute; top: -15px; left: 30px;
            background: linear-gradient(135deg, var(--accent1), var(--accent2));
            padding: 5px 20px; border-radius: 50px; font-weight: 800; font-size: 0.9rem;
            box-shadow: 0 5px 15px rgba(247, 151, 30, 0.4);
        }

        .question-text { 
            font-size: 1.35rem; font-weight: 700; margin-bottom: 30px; color: #fff; line-height: 1.5;
        }

        .option-btn { 
            padding: 18px 22px; 
            margin: 10px 0; 
            border: 2px solid rgba(255,255,255,0.1); 
            border-radius: 16px; 
            cursor: pointer; 
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
            background: rgba(255,255,255,0.03); 
            font-weight: 600; 
            font-size: 1.1rem; 
            color: var(--text);
            display: flex;
            align-items: center;
            width: 100%;
            text-align: left;
        }

        .option-btn:hover:not(:disabled) { border-color: var(--accent3); transform: translateX(10px); background: rgba(255,255,255,0.08); }
        .option-btn.selected.correct { background: rgba(0, 230, 118, 0.15); border-color: var(--correct); color: var(--correct); font-weight: 700; }
        .option-btn.selected.incorrect { background: rgba(255, 23, 68, 0.15); border-color: var(--wrong); color: var(--wrong); }
        .option-btn.correct-answer { background: rgba(0, 230, 118, 0.1); border-color: var(--correct); box-shadow: 0 0 20px rgba(0, 230, 118, 0.2); }

        .opt-label {
            width: 36px; height: 36px; background: rgba(255,255,255,0.1); border-radius: 12px;
            display: flex; align-items: center; justify-content: center; margin-right: 18px; font-weight: 800; flex-shrink: 0;
        }

        .explanation { 
            margin-top: 25px; padding: 20px; background: rgba(0,0,0,0.2); border-radius: 15px; border-left: 4px solid var(--accent3); color: var(--muted);
        }

        .explanation-tag {
            display: inline-block;
            background: var(--accent3);
            color: #000;
            padding: 3px 10px;
            border-radius: 6px;
            font-size: 0.75rem;
            font-weight: 800;
            margin-bottom: 10px;
            text-transform: uppercase;
        }

        #submit-btn { 
            display: block; width: 100%; padding: 20px; font-size: 1.3rem; font-weight: 800; color: #fff; 
            background: linear-gradient(to right, var(--accent3), #2196f3); border: none; border-radius: 20px; cursor: pointer; 
            margin-top: 40px; transition: all 0.3s; box-shadow: 0 10px 20px rgba(33, 150, 243, 0.3);
        }

        #submit-btn:hover { transform: translateY(-3px); box-shadow: 0 15px 30px rgba(33, 150, 243, 0.4); }
        #submit-btn:disabled { background: #475569; cursor: not-allowed; opacity: 0.7; transform: none; box-shadow: none; }

        #results-container { 
            margin-top: 50px; padding: 40px; background: var(--card); border-radius: 30px; text-align: center; border: 1px solid rgba(255,255,255,0.1); 
        }

        .results-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 20px; margin: 25px 0; }
        .stat-card { background: rgba(255,255,255,0.03); padding: 25px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.05); }
        .stat-card .val { display: block; font-size: 2.2em; font-weight: 900; color: var(--accent3); }
        .stat-card .lab { font-size: 0.8em; color: var(--muted); font-weight: 700; text-transform: uppercase; }

        ${passwordCSS}
        ${langToggleCSS}
        ${headerStyleCSS}
        ${fullScreenCSS}
        ${darkModeCSS}

        @media (max-width: 640px) {
            .quiz-content-wrapper { padding: 20px 15px; }
            .question-card { padding: 35px 20px 25px; border-radius: 24px; }
            .question-text { font-size: 1.15rem; }
            .option-btn { padding: 15px; font-size: 1rem; }
        }
    </style>
</head>
<body>
    ${passwordHTML}
    ${fullScreenBtnHTML}
    ${darkModeHTML}
    ${headerContainerHTML}
    ${langToggleHTML}
    <div class="quiz-content-wrapper">
      <div class="quiz-container">
          <h1>${escapeHTML(pageTitle)} Quiz</h1>
          ${questionsHTML}
          <button id="submit-btn" class="active">Check Results</button>
          <div id="results-container" style="display:none;">
              <h3 style="font-size: 1.8rem; font-weight: 800; margin-bottom: 20px;">Quiz Summary</h3>
              <div class="results-grid">
                  <div class="stat-card"><span class="val" id="correct-count">0</span><span class="lab">Correct</span></div>
                  <div class="stat-card"><span class="val" id="incorrect-count">0</span><span class="lab">Incorrect</span></div>
                  <div class="stat-card"><span class="val" id="total-count">${questions.length}</span><span class="lab">Total</span></div>
              </div>
              <p style="font-size: 1.8rem; font-weight: 900; color: var(--correct);">Final Score: <strong id="score-percentage">0</strong>%</p>
          </div>
      </div>
    </div>
    <script>
      document.addEventListener('DOMContentLoaded', () => {
          ${passwordJS}
          ${headerJS}
          ${fullScreenJS}
          ${darkModeJS}
          ${langToggleJS}

            ${withSoundEffects ? `
            const speak = (text) => {
                if (!('speechSynthesis' in window)) return;
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = 'en-US';
                window.speechSynthesis.speak(utterance);
            };
            ` : ''}

          const optionsContainers = document.querySelectorAll('.options-container');
          const submitBtn = document.getElementById('submit-btn');
          
          optionsContainers.forEach(container => {
              container.addEventListener('click', (event) => {
                  const clickedOption = event.target.closest('.option-btn');
                  if (!clickedOption) return;

                  if (container.dataset.answered) {
                      return;
                  }
                  container.dataset.answered = 'true';

                  const isCorrect = clickedOption.getAttribute('data-correct') === 'true';
                  const questionId = container.getAttribute('data-question-id');
                  const explanation = document.getElementById('explanation-' + questionId);

                  clickedOption.classList.add('selected');
                  if (isCorrect) {
                      clickedOption.classList.add('correct');
                      ${withSoundEffects ? "speak('correct');" : ""}
                  } else {
                      clickedOption.classList.add('incorrect');
                      const correctOption = container.querySelector('[data-correct="true"]');
                      if (correctOption) {
                          correctOption.classList.add('correct-answer');
                      }
                      ${withSoundEffects ? "speak('wrong');" : ""}
                  }

                  if (explanation) {
                      explanation.style.display = 'block';
                  }
              });
          });

          submitBtn.addEventListener('click', () => {
              const cards = document.querySelectorAll('.question-card');
              let correctCount = 0;
              let answeredCount = 0;

              cards.forEach(card => {
                  const container = card.querySelector('.options-container');
                   if (container && container.dataset.answered) {
                      answeredCount++;
                      const selectedCorrectOption = card.querySelector('.option-btn.selected.correct');
                      if (selectedCorrectOption) {
                          correctCount++;
                      }
                  }
              });

              if (answeredCount < cards.length) {
                  alert('Please answer all questions before submitting.');
                  return;
              }

              const incorrectCount = answeredCount - correctCount;
              const totalQuestions = cards.length;
              const percentage = totalQuestions > 0 ? ((correctCount / totalQuestions) * 100).toFixed(0) : 0;
              
              ${withSoundEffects ? `
              if (parseInt(percentage, 10) >= 90) {
                  speak('you are great');
              }
              ` : ''}

              document.getElementById('correct-count').textContent = correctCount;
              document.getElementById('incorrect-count').textContent = incorrectCount;
              document.getElementById('total-count').textContent = totalQuestions;
              document.getElementById('score-percentage').textContent = percentage;

              const resultsContainer = document.getElementById('results-container');
              resultsContainer.style.display = 'block';
              submitBtn.disabled = true;
              submitBtn.textContent = 'Results Generated';
              
              resultsContainer.scrollIntoView({ behavior: 'smooth' });
          });
      });
    <\/script>
</body>
</html>`;
}

export const QuizOutput: React.FC<QuizOutputProps> = ({ questions, rawHtml, onClearAll, isGenerating, error, quizTopic, withHeader, headerContent, headerStyles, withPassword, password, customPasswordMessage, languageToggleEnabled, withSoundEffects, isBlurredMode }) => {
  const [copied, setCopied] = useState(false);

  const questionCount = useMemo(() => {
    if (questions.length > 0) return questions.length;
    if (rawHtml) return (rawHtml.match(/class="question"/g) || []).length;
    return 0;
  }, [questions, rawHtml]);

  const generatedHTML = useMemo(() => {
    if (rawHtml) {
        return generateQAHtmlPage(rawHtml, withPassword, password, withHeader, headerContent, headerStyles, languageToggleEnabled, customPasswordMessage, quizTopic || null, isBlurredMode);
    }
    if (questions.length === 0) return '';
    
    const effectiveLanguageToggle = questions.length > 0 && languageToggleEnabled;

    return withHeader
      ? generateStyledQuizHTML(questions, quizTopic, headerContent, headerStyles, withPassword, password, effectiveLanguageToggle, withSoundEffects, customPasswordMessage)
      : generateDefaultQuizHTML(questions, withPassword, password, effectiveLanguageToggle, withSoundEffects, customPasswordMessage);
  }, [rawHtml, questions, quizTopic, withHeader, headerContent, headerStyles, withPassword, password, customPasswordMessage, languageToggleEnabled, withSoundEffects, isBlurredMode]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedHTML);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  const renderContent = () => {
    if (isGenerating) {
        return <Loader />;
    }
    if (error) {
        return <ErrorMessage message={error} />;
    }
    if (questions.length === 0 && !rawHtml) {
      return <WelcomeMessage />;
    }
    return (
        <pre className="w-full h-full bg-transparent text-gray-300 font-mono text-sm p-3 focus:outline-none whitespace-pre-wrap break-all">
            <code>{generatedHTML}</code>
        </pre>
    );
  };

  const canShowActions = !isGenerating && !error && (questions.length > 0 || !!rawHtml);

  return (
    <div className="flex flex-col bg-gray-800 rounded-lg border border-gray-700 shadow-lg">
      <div className="flex items-center justify-between p-3 border-b border-gray-700">
        <div className="flex items-center">
            <SparklesIcon className="h-5 w-5 text-gray-400 mr-2" />
            <h2 className="text-lg font-semibold text-gray-200">
                {isBlurredMode ? 'Generated 2/3 Mark HTML' : 'Generated HTML'} {questionCount > 0 && `(${questionCount} questions)`}
            </h2>
        </div>
        {canShowActions && (
             <div className="flex items-center gap-2">
                <button onClick={handleCopy} className="flex items-center gap-1.5 text-sm bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-md transition-colors">
                    <CopyIcon className="h-4 w-4" />
                    {copied ? 'Copied!' : 'Copy'}
                </button>
                 <button onClick={onClearAll} className="flex items-center gap-1.5 text-sm bg-red-800/50 hover:bg-red-800/80 text-red-300 px-3 py-1.5 rounded-md transition-colors">
                    <TrashIcon className="h-4 w-4" />
                    Clear All
                </button>
            </div>
        )}
      </div>
      <div className="flex-grow p-1 overflow-y-auto h-[65vh] md:h-auto">
        {renderContent()}
      </div>
    </div>
  );
};
