import { WeatherData, Location } from '../types';

export class WeatherService {
    private static readonly API_KEY = process.env.OPENWEATHER_API_KEY;

    static async getWeatherData(loc: Location): Promise<WeatherData> {
        if (this.API_KEY && !this.API_KEY.includes('your_')) {
            try {
                const response = await fetch(
                    `https://api.openweathermap.org/data/2.5/weather?lat=${loc.lat}&lon=${loc.lon}&appid=${this.API_KEY}&units=metric`
                );
                if (!response.ok) throw new Error('Weather API failed');
                const data = await response.json();

                return {
                    temp: data.main.temp,
                    humidity: data.main.humidity,
                    pressure: data.main.pressure,
                    wind_speed: data.wind.speed,
                    wind_direction: data.wind.deg,
                    rainfall: data.rain?.['1h'] || 0,
                    description: data.weather[0].description,
                };
            } catch (e) {
                console.warn('Weather service falling back to mock data');
            }
        }

        // Standardized Mock Data Output
        return {
            temp: 24 + Math.random() * 10,
            humidity: 60 + Math.random() * 20,
            pressure: 1010 + (Math.random() - 0.5) * 10,
            wind_speed: 10 + Math.random() * 15,
            wind_direction: Math.floor(Math.random() * 360),
            rainfall: Math.random() < 0.3 ? Math.random() * 10 : 0,
            description: 'Clear sky (Simulation)',
        };
    }
}
