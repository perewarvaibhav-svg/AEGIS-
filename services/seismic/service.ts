import { SeismicData, Location } from '../types';

export class SeismicService {
    /**
     * Fetches USGS real-time seismic feeds and analyzes regional stress.
     */
    static async getSeismicData(loc: Location): Promise<SeismicData> {
        try {
            // Fetch 2.5+ magnitude quakes from the last day
            const response = await fetch(
                'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson'
            );

            if (!response.ok) throw new Error('Seismic API failed');
            const data = await response.json();

            const nearby = data.features
                .map((f: any) => {
                    const [eqLon, eqLat, depth] = f.geometry.coordinates;
                    const dist = this.haversine(loc.lat, loc.lon, eqLat, eqLon);
                    return {
                        mag: f.properties.mag,
                        dist_km: Math.round(dist),
                        depth,
                    };
                })
                .filter((e: any) => e.dist_km < 1000) // Within 1000km
                .sort((a: any, b: any) => a.dist_km - b.dist_km);

            const max_magnitude = nearby.length > 0 ? Math.max(...nearby.map((e: any) => e.mag)) : 0;
            const recent_count = nearby.length;

            // Compute stress index based on proximity and magnitude
            const stress_index = Math.min(1, (recent_count * 0.1) + (max_magnitude / 10));

            return {
                recent_count,
                max_magnitude,
                stress_index,
                nearby_events: nearby.slice(0, 5),
            };
        } catch (e) {
            // Fallback
            return {
                recent_count: 0,
                max_magnitude: 0,
                stress_index: 0.05,
                nearby_events: [],
            };
        }
    }

    private static haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371;
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
        return R * 2 * Math.asin(Math.sqrt(a));
    }
}
