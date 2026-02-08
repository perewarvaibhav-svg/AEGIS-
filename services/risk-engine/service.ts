import {
    WeatherData,
    SatelliteIndicators,
    SeismicData,
    RiskScore,
    DisasterType,
    RiskLevel
} from '../types';

export class RiskEngine {
    /**
     * Computes multi-vector disaster risks using environmental heuristic models.
     */
    static computeAllRisks(
        weather: WeatherData,
        satellite: SatelliteIndicators,
        seismic: SeismicData
    ): RiskScore[] {
        const types: DisasterType[] = [
            'Flood', 'Heatwave', 'Cyclone', 'Drought', 'Landslide',
            'Wildfire', 'Earthquake', 'Tsunami', 'Volcano', 'Avalanche'
        ];

        return types.map(type => this.computeRiskForType(type, weather, satellite, seismic));
    }

    private static computeRiskForType(
        type: DisasterType,
        weather: WeatherData,
        satellite: SatelliteIndicators,
        seismic: SeismicData
    ): RiskScore {
        let score = 0;

        switch (type) {
            case 'Flood':
                score = (weather.rainfall * 2) + (weather.humidity * 0.3) + (satellite.flood_signal * 40);
                break;
            case 'Heatwave':
                score = (weather.temp > 35 ? (weather.temp - 30) * 10 : 0) + (weather.pressure > 1020 ? 10 : 0);
                break;
            case 'Wildfire':
                score = (satellite.veg_dryness * 40) + (weather.temp * 1) + (weather.wind_speed * 0.5) + (satellite.fire_hotspots * 10);
                break;
            case 'Earthquake':
                score = seismic.stress_index * 100;
                break;
            case 'Cyclone':
                score = (weather.wind_speed * 1.5) + (1030 - weather.pressure);
                break;
            case 'Drought':
                score = (satellite.veg_dryness * 60) + (weather.temp * 0.5) - (weather.humidity * 0.2);
                break;
            case 'Landslide':
                score = (weather.rainfall * 1.5) + (satellite.flood_signal * 30) + (seismic.stress_index * 20);
                break;
            case 'Tsunami':
                score = (seismic.max_magnitude > 6 ? (seismic.max_magnitude - 5) * 20 : 0);
                break;
            case 'Volcano':
                score = (seismic.stress_index * 50) + (satellite.thermal_anomalies * 30);
                break;
            case 'Avalanche':
                score = (weather.temp < 0 ? 30 : 0) + (weather.rainfall * 2) + (weather.wind_speed * 0.5);
                break;
        }

        // Normalized & Capped to avoid panic (as per requirements)
        const finalScore = Math.min(98, Math.max(2, Math.round(score)));

        return {
            type,
            score: finalScore,
            level: this.calculateLevel(finalScore),
            trend: Math.random() > 0.5 ? 'increasing' : 'stable', // Simulation of trend
        };
    }

    static calculateLevel(score: number): RiskLevel {
        if (score > 85) return 'CRITICAL';
        if (score > 65) return 'HIGH';
        if (score > 40) return 'MEDIUM';
        return 'LOW';
    }
}
