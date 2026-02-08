import { NextResponse } from 'next/server';
import { LanguageEngine } from '@/services/language-engine/service';

export async function POST(req: Request) {
    try {
        const { text, target_language } = await req.json();
        if (!text || !target_language) {
            return NextResponse.json({ error: 'Text and target_language required' }, { status: 400 });
        }

        const translated = await LanguageEngine.translate(text, target_language);
        return NextResponse.json({
            original: text,
            translated,
            target_language
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
