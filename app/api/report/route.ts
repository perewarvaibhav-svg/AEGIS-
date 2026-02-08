import { NextResponse } from 'next/server';
import { ReportEngine } from '@/services/report-engine/service';

export async function POST(req: Request) {
    try {
        const { city, weather, risks, cascades, forecast, summary } = await req.json();

        if (!city || !weather || !risks) {
            return NextResponse.json({ error: 'Missing core components for report generation' }, { status: 400 });
        }

        const report = ReportEngine.generateReport(
            city,
            weather,
            risks,
            cascades || [],
            forecast || [],
            summary || "No executive summary provided."
        );

        return NextResponse.json(report);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
