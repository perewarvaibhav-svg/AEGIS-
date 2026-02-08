import { RiskScore, ForecastPoint, DisasterType } from '../types';

export class ForecastEngine {
    /**
     * Generates time-based projections for active risk vectors.
     */
    static generateProjections(currentRisks: RiskScore[]): ForecastPoint[] {
        const timelines = ['6h', '12h', '24h', '48h', '72h'];

        return timelines.map((t, index) => {
            const step = index + 1;
            const uncertainty = step * 0.05; // Uncertainty grows over time

            const projectedRisks: Partial<Record<DisasterType, number>> = {};

            currentRisks.forEach(risk => {
                // Simple linear/sinusoidal simulation for projection
                let drift = 0;
                if (risk.trend === 'increasing') {
                    drift = step * (3 + Math.random() * 5);
                } else {
                    drift = (Math.random() - 0.5) * 5;
                }

                projectedRisks[risk.type] = Math.min(98, Math.max(2, Math.round(risk.score + drift)));
            });

            return {
                t,
                risks: projectedRisks,
                uncertainty,
            };
        });
    }
}
