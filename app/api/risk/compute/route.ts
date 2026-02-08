import { NextResponse } from 'next/server';
import { WeatherService } from '@/services/weather/service';
import { SatelliteService } from '@/services/satellite/service';
import { SeismicService } from '@/services/seismic/service';
import { RiskEngine } from '@/services/risk-engine/service';
import { CascadeAnalyzer } from '@/services/risk-engine/cascade-service';
import { DamageAssessmentEngine } from '@/services/damage-assessment-engine/service';
import { LanguageEngine } from '@/services/language-engine/service';
import { AiEngine } from '@/services/ai-engine/service';

export async function POST(req: Request) {
    try {
        const { city, lat, lon, language = 'English' } = await req.json();
        if (!lat || !lon) {
            return NextResponse.json({ error: 'Valid location coordinates required' }, { status: 400 });
        }

        const location = { city: city || 'Unknown', lat, lon };

        const [weather, satellite, seismic] = await Promise.all([
            WeatherService.getWeatherData(location),
            SatelliteService.getSatelliteIndicators(location),
            SeismicService.getSeismicData(location)
        ]);

        const risks = RiskEngine.computeAllRisks(weather, satellite, seismic);
        const cascades = CascadeAnalyzer.analyze(risks);

        // Damage Assessment triggered for HIGH or CRITICAL risks
        const topRisk = risks.sort((a, b) => b.score - a.score)[0];
        let damageAssessment = null;
        if (topRisk.score >= 65) {
            damageAssessment = await DamageAssessmentEngine.assessDamage(topRisk.type, topRisk, satellite.flood_signal || 0.5);
        }

        const aiSummary = await AiEngine.generateExecutiveSummary(location.city, risks, cascades, damageAssessment || undefined, language);

        return NextResponse.json({
            location,
            environmental_data: { weather, satellite, seismic },
            risks,
            cascades,
            damage: damageAssessment,
            ai_summary: aiSummary,
            language
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
