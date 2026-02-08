import { NextResponse } from 'next/server';
import { ForecastEngine } from '@/services/forecast-engine/service';

export async function POST(req: Request) {
    try {
        const { current_risks } = await req.json();
        if (!current_risks) {
            return NextResponse.json({ error: 'Current risk state required' }, { status: 400 });
        }

        const forecast = ForecastEngine.generateProjections(current_risks);

        return NextResponse.json({ forecast });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
