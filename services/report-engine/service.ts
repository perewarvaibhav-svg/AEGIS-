import { SitRep, RiskScore, WeatherData, CascadeNode, ForecastPoint } from '../types';

export class ReportEngine {
    /**
     * Orchestrates the assembly of a complete Situation Report (SITREP).
     */
    static generateReport(
        city: string,
        weather: WeatherData,
        risks: RiskScore[],
        cascades: CascadeNode[],
        forecast: ForecastPoint[],
        summary: string
    ): SitRep {
        const riskMap: Record<string, number> = {};
        risks.forEach(r => {
            riskMap[r.type] = r.score;
        });

        // Strategy-based recommended actions
        const recommendations = this.getRecommendations(risks, cascades);

        return {
            id: `SR-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
            timestamp: new Date().toISOString(),
            executive_summary: summary,
            risk_scores: riskMap as any,
            weather_conditions: weather,
            cascades,
            forecast,
            recommended_actions: recommendations,
        };
    }

    private static getRecommendations(risks: RiskScore[], cascades: CascadeNode[]): string[] {
        const actions: string[] = ["Maintain communication channel with Aegis Sentinel."];

        risks.forEach(r => {
            if (r.score > 70) {
                if (r.type === 'Flood') actions.push("Deploy localized flood barriers.");
                if (r.type === 'Wildfire') actions.push("Initiate secondary fire containment zones.");
                if (r.type === 'Heatwave') actions.push("Activate public cooling centers.");
            }
        });

        if (cascades.length > 0) {
            actions.push(`PREEMPTIVE: Monitor ${cascades[0].trigger} -> ${cascades[0].impact} chain closely.`);
        }

        return actions;
    }
}
