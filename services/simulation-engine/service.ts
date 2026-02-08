import {
    WeatherData,
    SatelliteIndicators,
    SeismicData,
    SimulationInput,
    SimulationResult,
    RiskScore
} from '../types';
import { RiskEngine } from '../risk-engine/service';
import { CascadeAnalyzer } from '../risk-engine/cascade-service';

export class SimulationEngine {
    /**
     * Re-runs the risk analysis with overridden environmental parameters.
     */
    static runSimulation(
        baseWeather: WeatherData,
        baseSatellite: SatelliteIndicators,
        baseSeismic: SeismicData,
        input: SimulationInput
    ): SimulationResult {
        // 1. Establish Baseline
        const baseline = RiskEngine.computeAllRisks(baseWeather, baseSatellite, baseSeismic);

        // 2. Prepare Overridden State
        const simWeather: WeatherData = {
            ...baseWeather,
            temp: input.temp ?? baseWeather.temp,
            humidity: input.humidity ?? baseWeather.humidity,
            pressure: input.pressure ?? baseWeather.pressure,
            wind_speed: input.wind_speed ?? baseWeather.wind_speed,
            rainfall: input.rainfall ?? baseWeather.rainfall,
        };

        const simSeismic: SeismicData = {
            ...baseSeismic,
            stress_index: input.magnitude ? input.magnitude / 10 : baseSeismic.stress_index,
            max_magnitude: input.magnitude ?? baseSeismic.max_magnitude,
        };

        const simSatellite: SatelliteIndicators = {
            ...baseSatellite,
            thermal_anomalies: input.thermal_anomalies ?? baseSatellite.thermal_anomalies,
        };

        // 3. Re-compute Risks
        const simulated = RiskEngine.computeAllRisks(simWeather, simSatellite, simSeismic);

        // 4. Calculate Deltas
        const delta = simulated.map(simRisk => {
            const baseRisk = baseline.find(r => r.type === simRisk.type);
            return {
                type: simRisk.type,
                diff: simRisk.score - (baseRisk?.score || 0),
            };
        });

        // 5. Detect New Cascades
        const new_cascades = CascadeAnalyzer.analyze(simulated);

        return {
            baseline,
            simulated,
            delta,
            new_cascades,
        };
    }
}
