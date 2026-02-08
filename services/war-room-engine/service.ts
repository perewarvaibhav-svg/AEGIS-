import { Location, WarRoomResult, RiskLevel } from '../types';
import { WeatherService } from '../weather/service';
import { SatelliteService } from '../satellite/service';
import { SeismicService } from '../seismic/service';
import { RiskEngine } from '../risk-engine/service';

export class WarRoomEngine {
    /**
     * Performs high-speed comparative analysis across multiple geolocations.
     */
    static async analyzeMultiple(locations: Location[]): Promise<WarRoomResult> {
        const analysis = await Promise.all(
            locations.map(async (loc) => {
                const weather = await WeatherService.getWeatherData(loc);
                const satellite = await SatelliteService.getSatelliteIndicators(loc);
                const seismic = await SeismicService.getSeismicData(loc);
                const risks = RiskEngine.computeAllRisks(weather, satellite, seismic);

                const topRisk = risks.reduce((a, b) => (a.score > b.score ? a : b));

                return {
                    location: loc,
                    top_threat: topRisk.type,
                    max_score: topRisk.score,
                    level: topRisk.level,
                };
            })
        );

        let maxIdx = 0;
        let minIdx = 0;

        analysis.forEach((res, i) => {
            if (res.max_score > analysis[maxIdx].max_score) maxIdx = i;
            if (res.max_score < analysis[minIdx].max_score) minIdx = i;
        });

        const recommendation = `Strategic focus advised on ${analysis[maxIdx].location.city || 'Primary Region'} due to ${analysis[maxIdx].level} ${analysis[maxIdx].top_threat} threat.`;

        return {
            locations: analysis,
            highest_risk_index: maxIdx,
            safest_index: minIdx,
            recommendation,
        };
    }
}
