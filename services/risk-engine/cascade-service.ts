import { RiskScore, CascadeNode } from '../types';

export class CascadeAnalyzer {
    /**
     * Identifies potential domino effects based on current risk vector intensities.
     */
    static analyze(risks: RiskScore[]): CascadeNode[] {
        const cascades: CascadeNode[] = [];
        const getScore = (type: string) => risks.find(r => r.type === type)?.score || 0;

        // Chain: Heavy Rain -> Flood -> Landslide
        if (getScore('Flood') > 60) {
            cascades.push({
                trigger: 'Flood',
                impact: 'Landslide',
                probability: Math.min(0.9, getScore('Flood') / 100),
                description: 'Saturated soil from flooding creates high risk of terrain failure.',
            });
        }

        // Chain: Heatwave -> Drought -> Wildfire
        if (getScore('Heatwave') > 70) {
            cascades.push({
                trigger: 'Heatwave',
                impact: 'Drought',
                probability: 0.85,
                description: 'Prolonged extreme temperatures accelerating soil moisture loss.',
            });

            if (getScore('Drought') > 50) {
                cascades.push({
                    trigger: 'Drought',
                    impact: 'Wildfire',
                    probability: 0.75,
                    description: 'Desiccated vegetation Providing high fuel-load for ignition.',
                });
            }
        }

        // Chain: Earthquake -> Tsunami
        if (getScore('Earthquake') > 65) {
            cascades.push({
                trigger: 'Earthquake',
                impact: 'Tsunami',
                probability: 0.4,
                description: 'Sub-sea tectonic displacement may trigger displacement waves.',
            });
        }

        // Chain: Cyclone -> Flood
        if (getScore('Cyclone') > 50) {
            cascades.push({
                trigger: 'Cyclone',
                impact: 'Flood',
                probability: 0.8,
                description: 'Storm surges and intense precipitation causing drainage overflow.',
            });
        }

        return cascades;
    }
}
