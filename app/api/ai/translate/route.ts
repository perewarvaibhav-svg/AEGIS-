import { NextResponse } from 'next/server';
import { TranslationService } from '@/services/ai-engine/translation-service';

export async function POST(req: Request) {
    try {
        const { text, target_language, auto_detect } = await req.json();

        if (!text || !target_language) {
            return NextResponse.json(
                { error: 'Text and target_language are required' },
                { status: 400 }
            );
        }

        const translatedText = await TranslationService.translate(text, target_language);

        return NextResponse.json({
            original_text: text,
            translated_text: translatedText,
            target_language,
            status: 'TRANSLATED'
        });
    } catch (error: any) {
        console.error("Translation API error:", error);
        return NextResponse.json(
            { error: 'Translation service failed' },
            { status: 500 }
        );
    }
}

export async function GET() {
    const languages = TranslationService.getSupportedLanguages();
    return NextResponse.json({ supported_languages: languages });
}
