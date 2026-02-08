import { NextResponse } from 'next/server';
import { CascadeAnalyzer } from '@/services/risk-engine/cascade-service';

export async function POST(req: Request) {
    try {
        const { risks } = await req.json();
        if (!risks || !Array.isArray(risks)) {
            return NextResponse.json({ error: 'Risk scores array required' }, { status: 400 });
        }

        const cascades = CascadeAnalyzer.analyze(risks);

        return NextResponse.json({ cascades });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
