import { GoogleGenerativeAI } from "@google/generative-ai";

import { LANGUAGES } from "../../lib/languages";

export class LanguageEngine {
    private static readonly API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    private static cache: Map<string, string> = new Map();

    static async translate(text: string, targetLanguage: string): Promise<string> {
        const cacheKey = `${targetLanguage}:${text}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey)!;
        }

        if (!targetLanguage || targetLanguage.toLowerCase() === 'english') {
            return text;
        }

        if (!this.API_KEY || this.API_KEY.includes('your_')) {
            console.warn("LanguageEngine: No API key found. Using simulated translation.");
            return `[${targetLanguage.toUpperCase()}]: ${text}`;
        }

        try {
            const genAI = new GoogleGenerativeAI(this.API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `Translate the following text into ${targetLanguage}. 
      The text is from a disaster intelligence platform (AEGIS). 
      Maintain a professional, urgent, and precise tone. 
      Only return the translated text.
      
      Text: "${text}"`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            const translated = response.text().trim();

            this.cache.set(cacheKey, translated);
            return translated;
        } catch (error) {
            console.error("LanguageEngine error:", error);
            return text; // Fallback
        }
    }

    static getSupportedLanguages() {
        return LANGUAGES;
    }
}
