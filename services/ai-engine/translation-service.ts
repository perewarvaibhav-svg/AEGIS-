import { GoogleGenerativeAI } from "@google/generative-ai";

export class TranslationService {
    private static readonly API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    static async translate(text: string, targetLanguage: string): Promise<string> {
        if (!this.API_KEY || this.API_KEY.includes('your_')) {
            // Fallback/Demo: In a real system without API key, we might return a note 
            // or use a free tier heuristic. For this demo, we simulate the capability.
            return `[TRANSLATED TO ${targetLanguage.toUpperCase()}]: ${text}`;
        }

        try {
            const genAI = new GoogleGenerativeAI(this.API_KEY);
            const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

            const prompt = `Translate the following text into ${targetLanguage}. 
      Ensure the tone remains professional and suitable for a disaster intelligence platform. 
      Only return the translated text.
      
      Text: "${text}"`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            return response.text().trim();
        } catch (error) {
            console.error("Translation error:", error);
            return text; // Fallback to original text on failure
        }
    }

    /**
     * Supports common ISO language codes or full names.
     */
    static getSupportedLanguages() {
        return [
            { code: 'en', name: 'English' },
            { code: 'es', name: 'Spanish' },
            { code: 'fr', name: 'French' },
            { code: 'de', name: 'German' },
            { code: 'hi', name: 'Hindi' },
            { code: 'zh', name: 'Chinese' },
            { code: 'ja', name: 'Japanese' },
            { code: 'ru', name: 'Russian' },
            { code: 'ar', name: 'Arabic' },
            { code: 'pt', name: 'Portuguese' },
            { code: 'bn', name: 'Bengali' },
            { code: 'ur', name: 'Urdu' },
            { code: 'id', name: 'Indonesian' },
        ];
    }
}
