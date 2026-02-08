import { NextResponse } from 'next/server';
import { DamageAssessmentEngine } from '@/services/damage-assessment-engine/service';

export async function POST(req: Request) {
    try {
        const { type, risk_score, intensity = 0.5 } = await req.json();
        if (!type || risk_score === undefined) {
            return NextResponse.json({ error: 'Type and risk_score required' }, { status: 400 });
        }

        // Mocking a RiskScore object for the engine
        const risk = {
            type,
            score: risk_score,
            level: risk_score >= 80 ? 'CRITICAL' : risk_score >= 60 ? 'HIGH' : risk_score >= 30 ? 'MEDIUM' : 'LOW',
            trend: 'stable' as const
        };

        const assessment = await DamageAssessmentEngine.assessDamage(type, risk, intensity);

        return NextResponse.json(assessment);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
