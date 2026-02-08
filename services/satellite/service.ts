import { SatelliteIndicators, Location } from '../types';

export class SatelliteService {
    /**
     * Transforms coordinate-based environment signals into disaster precursors.
     * In a real system, this would ingest NASA FIRMS or Sentinel-2 data.
     */
    static async getSatelliteIndicators(loc: Location): Promise<SatelliteIndicators> {
        // Deterministic simulation based on coordinates and pseudo-random offsets
        const latFactor = Math.abs(loc.lat) / 90;
        const lonFactor = Math.abs(loc.lon) / 180;

        const flood_signal = Math.min(0.95, (0.2 + (latFactor * 0.5) + (Math.random() * 0.3)));
        const veg_dryness = Math.min(0.95, (0.3 + (lonFactor * 0.4) + (Math.random() * 0.2)));

        // Fire hotspots increase significantly with high dryness
        const thermal_anomalies = veg_dryness > 0.7 ? veg_dryness * 0.9 : Math.random() * 0.3;
        const fire_hotspots = thermal_anomalies > 0.6 ? Math.floor(Math.random() * 10) : 0;

        return {
            flood_signal,
            veg_dryness,
            thermal_anomalies,
            fire_hotspots,
        };
    }
}
