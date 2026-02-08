import { NextResponse } from 'next/server';
import { AiEngine } from '@/services/ai-engine/service';

export async function POST(req: Request) {
    try {
        const { city, risks, cascades, language } = await req.json();

        if (!city || !risks) {
            return NextResponse.json({ error: 'City and risk scores required' }, { status: 400 });
        }

        const summary = await AiEngine.generateExecutiveSummary(city, risks, cascades || [], language || 'English');

        return NextResponse.json({ summary });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
