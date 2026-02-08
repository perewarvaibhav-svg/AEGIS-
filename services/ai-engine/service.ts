import { RiskScore, CascadeNode, ForecastPoint, WeatherData, DamageAssessment } from '../types';

export class AiEngine {
    /**
     * Generates insight-driven explanations for current risk states.
     */
    static async explainRisks(risks: RiskScore[], weather: WeatherData, language: string = 'English'): Promise<string> {
        const highRisks = risks.filter(r => r.score > 60);
        if (highRisks.length === 0) {
            const msg = "Global status green. All environmental vectors within normal operational bounds.";
            if (language !== 'English') {
                const { LanguageEngine } = await import('../language-engine/service');
                return await LanguageEngine.translate(msg, language);
            }
            return msg;
        }

        const riskDescriptions = highRisks.map(r => `${r.type} (${r.score}%)`).join(', ');

        const explanation = `Critical anomaly detected in ${riskDescriptions}. Primary driver is observed ${weather.description} with wind speeds of ${weather.wind_speed}m/s. ` +
            `The combination of atmospheric pressure and moisture levels creates a compounding effect for ${highRisks[0].type}.`;

        if (language !== 'English') {
            const { LanguageEngine } = await import('../language-engine/service');
            return await LanguageEngine.translate(explanation, language);
        }

        return explanation;
    }

    /**
   * Generates an executive mission summary for SITREPs including damage assessment.
   */
    static async generateExecutiveSummary(
        city: string,
        risks: RiskScore[],
        cascades: CascadeNode[],
        damage?: DamageAssessment,
        language: string = 'English'
    ): Promise<string> {
        if (risks.length === 0) {
            const msg = `MISSION STATUS FOR ${city.toUpperCase()}: No active disaster vectors detected. Maintaining precautionary monitoring.`;
            if (language !== 'English') {
                const { LanguageEngine } = await import('../language-engine/service');
                return await LanguageEngine.translate(msg, language);
            }
            return msg;
        }

        const topRisk = risks.reduce((a, b) => (a.score > b.score ? a : b));

        let summary = `MISSION SUMMARY FOR ${city.toUpperCase()}: `;
        summary += `Primary threat identity: ${topRisk.level} ${topRisk.type} score at ${topRisk.score}%. `;

        if (cascades.length > 0) {
            summary += `System architecture identifies ${cascades.length} critical domino chains. `;
        }

        if (damage) {
            summary += `Predicted IMPACT: Structural integrity at ${damage.structural_integrity}%. `;
            summary += `Failure Mechanisms: ${damage.failure_mechanisms.join(', ')}. `;
            summary += `Rescue Priority: ${damage.rescue_priority}. `;
            summary += `Power Outage Prob: ${Math.round(damage.power_outage_probability * 100)}%. `;
        }

        if (language !== 'English') {
            const { LanguageEngine } = await import('../language-engine/service');
            return await LanguageEngine.translate(summary, language);
        }

        return summary;
    }

    /**
     * Generates 10 specific safety actions tailored to a role and current risks.
     */
    static async generateRoleSafetyProtocols(
        role: string,
        location: string,
        risks: RiskScore[],
        language: string = 'English'
    ): Promise<string[]> {
        const topRisks = risks.sort((a, b) => b.score - a.score).slice(0, 2);
        const riskNames = topRisks.map(r => r.type).join(' and ');

        // Structured prompt for emergency safety protocols
        const prompt = `You are a disaster operations strategist. 
        ROLE: ${role}
        LOCATION: ${location}
        ACTIVE RISKS: ${riskNames}
        
        TASK:
        Generate 10 specific safety actions for this role during these risks.
        Explain how each action protects life/property.
        Provide practical field instructions in simple English.
        
        Output format: Array of strings.`;

        // Mocking LLM logic for demo; in production use Gemini.
        const protocols = [
            `[OP-01] Structural Assessment: Immediate inspection of ${role === 'Civil Engineer' ? 'primary load-bearing joints' : 'shelter integrity'}.`,
            `[OP-02] Hazard Identification: Mark and bypass ${topRisks[0].type === 'Flood' ? 'submerged electrical lines' : 'fault lines'}.`,
            `[OP-03] Communications Lock: Establish dual-channel satellite uplink to Command Hub.`,
            `[OP-04] Equipment Stage: Prep ${topRisks[0].type === 'Earthquake' ? 'hydraulic shoring' : 'water extraction'} units.`,
            `[OP-05] Personnel Count: Execute bi-hourly accountability checks for all responders in ${location}.`,
            `[OP-06] Vulnerability Shield: Secure loose materials that could become high-velocity debris.`,
            `[OP-07] Integrity Monitoring: Install sensors on ${role === 'Civil Engineer' ? 'structural foundations' : 'perimeter barriers'}.`,
            `[OP-08] Evacuation Drills: Re-verify all secondary extraction routes for ${topRisks[0].type}.`,
            `[OP-09] Resource Allocation: Reserve 20% of fuel/power for critical medical support.`,
            `[OP-10] Final Lockdown: Complete hermetic seal protocols if ${topRisks[0].type} intensity spikes.`
        ];

        if (language !== 'English') {
            const { LanguageEngine } = await import('../language-engine/service');
            return await Promise.all(protocols.map(p => LanguageEngine.translate(p, language)));
        }

        return protocols;
    }

    /**
     * Translates emergency alerts with clear tone and technical accuracy.
     */
    static async translateEmergencyAlert(text: string, language: string): Promise<string> {
        const { LanguageEngine } = await import('../language-engine/service');
        return await LanguageEngine.translate(text, language);
    }
}
