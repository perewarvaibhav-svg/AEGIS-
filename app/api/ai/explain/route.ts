import { NextResponse } from 'next/server';
import { AiEngine } from '@/services/ai-engine/service';

export async function POST(req: Request) {
    try {
        const { risks, weather, language = 'English' } = await req.json();

        if (!risks || !weather) {
            return NextResponse.json({ error: 'Risk scores and weather data required' }, { status: 400 });
        }

        const explanation = await AiEngine.explainRisks(risks, weather, language);

        return NextResponse.json({ explanation });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
