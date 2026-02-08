// AEGIS Disaster Intelligence Platform - Core Type Definitions

export type DisasterType =
    | 'Flood'
    | 'Heatwave'
    | 'Cyclone'
    | 'Drought'
    | 'Landslide'
    | 'Wildfire'
    | 'Earthquake'
    | 'Tsunami'
    | 'Volcano'
    | 'Avalanche';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Location {
    lat: number;
    lon: number;
    city?: string;
}

export interface WeatherData {
    temp: number;
    humidity: number;
    pressure: number;
    wind_speed: number;
    wind_direction: number;
    rainfall: number;
    description: string;
}

export interface SatelliteIndicators {
    flood_signal: number; // 0-1
    veg_dryness: number;  // 0-1
    thermal_anomalies: number; // 0-1
    fire_hotspots: number;
}

export interface SeismicData {
    recent_count: number;
    max_magnitude: number;
    stress_index: number; // 0-1
    nearby_events: Array<{
        mag: number;
        dist_km: number;
        depth: number;
    }>;
}

export interface RiskScore {
    type: DisasterType;
    score: number; // 0-100
    level: RiskLevel;
    trend: 'stable' | 'increasing' | 'decreasing';
}

export interface CascadeNode {
    trigger: DisasterType;
    impact: DisasterType;
    probability: number;
    description: string;
}

export interface ForecastPoint {
    t: string; // e.g., "6h", "24h"
    risks: Partial<Record<DisasterType, number>>;
    uncertainty: number;
}

export interface DamageAssessment {
    infrastructure_damage: number; // 0-1 probability
    human_impact: 'Low' | 'Moderate' | 'Severe' | 'Critical';
    agriculture_loss_risk: number; // 0-1
    economic_disruption: 'Low' | 'Moderate' | 'High' | 'Extreme';
    power_outage_probability: number; // 0-1
    communication_outage_probability: number; // 0-1
    structural_integrity: number; // 0-100 score
    failure_mechanisms: string[];
    hazard_amplifiers: string[];
    rescue_priority: 'Low' | 'Moderate' | 'High' | 'Critical';
    equipment_required: string[];
    narrative_summary?: string;
}

export interface MissionSession {
    id: string;
    city: string;
    lat: number;
    lon: number;
    role: string;
    timestamp: number;
    language: string;
    last_risks?: RiskScore[];
    last_cascades?: CascadeNode[];
    last_damage?: DamageAssessment;
}

export interface SimulationInput {
    temp?: number;
    humidity?: number;
    pressure?: number;
    wind_speed?: number;
    rainfall?: number;
    magnitude?: number;
    thermal_anomalies?: number;
}

export interface SimulationResult {
    baseline: RiskScore[];
    simulated: RiskScore[];
    delta: Array<{
        type: DisasterType;
        diff: number;
    }>;
    new_cascades: CascadeNode[];
}

export interface WarRoomResult {
    locations: Array<{
        location: Location;
        top_threat: DisasterType;
        max_score: number;
        level: RiskLevel;
    }>;
    highest_risk_index: number;
    safest_index: number;
    recommendation: string;
}

export interface SitRep {
    id: string;
    timestamp: string;
    executive_summary: string;
    risk_scores: Record<DisasterType, number>;
    weather_conditions: WeatherData;
    cascades: CascadeNode[];
    forecast: ForecastPoint[];
    recommended_actions: string[];
}
