
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ReviewIssue {
  line: number;
  category: string;
  severity: 'Critical' | 'Warning' | 'Best Practice';
  issue: string;
  suggestion: string;
}

export interface ReviewResponse {
  summary: string;
  overallScore: number;
  issues: ReviewIssue[];
}

export interface GeneratedQuestion {
  questionText: string;
  options: { id: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

const quizSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      questionText: { type: Type.STRING },
      options: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, enum: ["A", "B", "C", "D"] },
            text: { type: Type.STRING }
          },
          required: ["id", "text"]
        }
      },
      correctAnswer: { type: Type.STRING, enum: ["A", "B", "C", "D"] },
      explanation: { type: Type.STRING }
    },
    required: ["questionText", "options", "correctAnswer", "explanation"]
  }
};

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 5): Promise<T> {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const errorMsg = error.message || "";
      const isRateLimit = errorMsg.includes("429") || errorMsg.includes("RESOURCE_EXHAUSTED") || error.status === "RESOURCE_EXHAUSTED";
      
      if (isRateLimit && i < maxRetries - 1) {
        const waitTime = (i + 1) * 5000;
        console.warn(`Rate limit reached. Waiting ${waitTime/1000}s before retry...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

async function generateSingleBatch(topicOrContent: string, count: number, includeParentheses: boolean, offset: number, useSearch: boolean, chapterName?: string): Promise<GeneratedQuestion[]> {
  const bilingualInstruction = `MANDATORY BILINGUAL FORMAT: Use 'English Text (Odia Translation)'. 
  Example: 'What is photosynthesis? (ଫଟୋସିନ୍ଥେସିସ୍ କ’ଣ?)'. 
  Apply this format to the questionText, explanation, and EVERY option text. The Odia translation MUST be inside parentheses.`;

  const chapterContext = chapterName ? `Focus specifically on the chapter: "${chapterName}". ` : "";

  const prompt = `TASK: Generate exactly ${count} high-quality Multiple Choice Questions (MCQs) based on the provided text/topic.

CONTEXT: 
"""
${topicOrContent}
"""

${chapterContext}

${useSearch ? "FACT-CHECKING MODE: Use search to ensure absolute accuracy and correct any errors in the input text." : "STRICT CONVERSION: Stick strictly to the facts provided in the input text."}

STRICT REPETITION CONTROL:
1. Already generated ${offset} questions. Start from question number ${offset + 1}.
2. Ensure every question is unique and covers different aspects of the text.

STRICT RULES:
1. SCRIPT: Use ONLY Odia script for translations. No Hindi.
2. FORMAT: ${includeParentheses ? bilingualInstruction : "Use the primary language of the input text."}
3. OPTIONS: Provide exactly 4 options (A, B, C, D) for each question.
4. EXPLANATION: Provide a clear, educational explanation for each answer.
5. OUTPUT: Exactly ${count} unique questions in JSON format.`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview", 
      contents: prompt,
      config: {
        systemInstruction: "You are an expert educational content creator. Your goal is to generate accurate, engaging, and well-structured MCQs that help students learn. You provide detailed explanations for every correct answer.",
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        tools: useSearch ? [{ googleSearch: {} }] : undefined,
      },
    });

    const text = response.text || "[]";
    const batch = JSON.parse(text);
    return Array.isArray(batch) ? batch : [];
  });
}

export async function generateQuiz(topic: string, count: number, includeParentheses: boolean, useSearch: boolean = false, chapterName?: string): Promise<GeneratedQuestion[]> {
  let allQuestions: GeneratedQuestion[] = [];
  const MAX_BATCH_SIZE = 50;
  let attempts = 0;
  const maxAttempts = 5;
  
  while (allQuestions.length < count && attempts < maxAttempts) {
    attempts++;
    const remainingToGenerate = count - allQuestions.length;
    const currentBatchSize = Math.min(remainingToGenerate, MAX_BATCH_SIZE);
    const currentOffset = allQuestions.length;
    
    try {
        const batch = await generateSingleBatch(topic, currentBatchSize, includeParentheses, currentOffset, useSearch, chapterName);
        if (batch.length === 0) break;
        const newOnes = batch.filter(q => !allQuestions.some(existing => existing.questionText === q.questionText));
        if (newOnes.length === 0 && allQuestions.length > 0) break;
        allQuestions = [...allQuestions, ...newOnes];
    } catch (err) {
        console.error("Batch generation failed:", err);
        if (allQuestions.length > 0) return allQuestions;
        throw err;
    }
    if (allQuestions.length < count) await new Promise(r => setTimeout(r, 1000));
  }
  return allQuestions.slice(0, count);
}

export async function generateQAHtmlContent(text: string, count: number, includeParentheses: boolean): Promise<string> {
  const bilingualInstruction = `MANDATORY BILINGUAL FORMAT: 'English Text (Odia Translation)'. 
  Example Question: Q. What is Atom? (ପରମାଣୁ କ’ଣ?)
  Example Answer: Answer: Atom is the smallest unit. (ପରମାଣୁ ହେଉଛି କ୍ଷୁଦ୍ରତମ ଏକକ।)
  
  IMPORTANT: The Odia translation MUST be inside parentheses at the end of the text. Do not omit the parentheses.`;

  const prompt = `Convert the following text into exactly ${count} Question and Answer HTML pairs. 
  
  STRICT SCRIPT INTEGRITY: Use ONLY Odia Unicode. NO Devanagari.
  
  INPUT TEXT: "${text}"
  
  LANGUAGE FORMAT: ${includeParentheses ? bilingualInstruction : "Preserve original language."}
  
  OUTPUT: Generate ${count} pairs.
  
  HTML STRUCTURE (STRICT):
  <div class="question">Q. [Text]</div>
  <div class="answer"><b>Answer:</b> [Text]</div>`;

  return withRetry(async () => {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
          systemInstruction: "You are a precise HTML formatter. You strictly follow the bilingual format 'English (Odia)' when requested. You never change user content.",
      }
    });

    return response.text || "";
  });
}
