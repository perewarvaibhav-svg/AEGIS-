import {
    DisasterType,
    RiskLevel,
    RiskScore,
    DamageAssessment,
    CascadeNode
} from '../types';

export class DamageAssessmentEngine {
    /**
     * Estimates post-disaster damage impact based on risk levels and environmental intensity.
     */
    static async assessDamage(
        type: DisasterType,
        risk: RiskScore,
        intensity: number = 0.5 // 0 to 1 intensity factor
    ): Promise<DamageAssessment> {
        const score = risk.score / 100;

        // Weighted Impact Modeling
        const baseDamage = score * (0.7 + intensity * 0.3);

        const assessment: DamageAssessment = {
            infrastructure_damage: this.clamp(baseDamage * this.getMultiplier(type, 'infra')),
            human_impact: this.getImpactLevel(score * this.getMultiplier(type, 'human')),
            agriculture_loss_risk: this.clamp(baseDamage * this.getMultiplier(type, 'agri')),
            economic_disruption: this.getDisruptionLevel(score * 1.2),
            power_outage_probability: this.clamp(baseDamage * 1.1),
            communication_outage_probability: this.clamp(baseDamage * 0.9),
            structural_integrity: Math.round(100 - (baseDamage * 80 * this.getMultiplier(type, 'infra'))),
            failure_mechanisms: this.getFailureMechanisms(type),
            hazard_amplifiers: this.getHazardAmplifiers(type),
            rescue_priority: this.getRescuePriority(score, type),
            equipment_required: this.getEquipmentRequired(type)
        };

        return assessment;
    }

    private static getMultiplier(type: DisasterType, sector: 'infra' | 'human' | 'agri'): number {
        const multipliers: Record<DisasterType, Record<string, number>> = {
            'Flood': { infra: 0.8, human: 0.7, agri: 1.2 },
            'Earthquake': { infra: 1.4, human: 1.2, agri: 0.4 },
            'Wildfire': { infra: 0.6, human: 0.8, agri: 1.5 },
            'Cyclone': { infra: 1.1, human: 1.0, agri: 0.9 },
            'Drought': { infra: 0.1, human: 0.4, agri: 1.8 },
            'Landslide': { infra: 1.0, human: 0.9, agri: 0.3 },
            'Tsunami': { infra: 1.5, human: 1.5, agri: 1.1 },
            'Heatwave': { infra: 0.2, human: 1.3, agri: 1.6 },
            'Volcano': { infra: 1.8, human: 1.5, agri: 1.2 },
            'Avalanche': { infra: 0.7, human: 0.9, agri: 0.2 }
        };

        return multipliers[type]?.[sector] || 1.0;
    }

    private static getImpactLevel(score: number): DamageAssessment['human_impact'] {
        if (score > 0.8) return 'Critical';
        if (score > 0.6) return 'Severe';
        if (score > 0.3) return 'Moderate';
        return 'Low';
    }

    private static getDisruptionLevel(score: number): DamageAssessment['economic_disruption'] {
        if (score > 0.8) return 'Extreme';
        if (score > 0.6) return 'High';
        if (score > 0.3) return 'Moderate';
        return 'Low';
    }

    private static getFailureMechanisms(type: DisasterType): string[] {
        const mechanisms: Record<DisasterType, string[]> = {
            'Flood': ['Hydrostatic Pressure', 'Saturated Soil Failure', 'Foundation Undermining'],
            'Earthquake': ['Shear Stress', 'Liquefaction', 'Resonance Overload'],
            'Wildfire': ['Thermal Degradation', 'Emittance Exposure', 'Convective Heat Transfer'],
            'Cyclone': ['Aerodynamic Uplift', 'Lateral Wind Loading', 'Impact Loading (Debris)'],
            'Drought': ['Soil Contraction', 'Subsidence', 'Subsidence Cracking'],
            'Landslide': ['Slope Instability', 'Shear Failure', 'Bulk Material Displacement'],
            'Tsunami': ['Hydrodynamic Force', 'Scouring', 'Debris Impact'],
            'Heatwave': ['Thermal Expansion', 'Material Fatigue', 'Infrastructure Buckling'],
            'Volcano': ['Pyroclastic Impact', 'Acid Corrosion', 'Tectonic Loading'],
            'Avalanche': ['Impact Loading', 'Compaction Pressure', 'Burial Stress']
        };
        return mechanisms[type] || ['Generic Structural Stress'];
    }

    private static getHazardAmplifiers(type: DisasterType): string[] {
        const amplifiers: Record<DisasterType, string[]> = {
            'Flood': ['Active Precipitation', 'Power Grid Exposure', 'Contaminated Water Flow'],
            'Earthquake': ['Aftershock Potential', 'Gas Line Rupture', 'Building Density'],
            'Wildfire': ['High Wind Velocity', 'Low Relative Humidity', 'Topographic Funneling'],
            'Cyclone': ['Storm Surge Overlay', 'Inland Flooding', 'Avenue Obstruction'],
            'Drought': ['Water Table Depletion', 'Vegetation Dryness', 'Soil Desiccation'],
            'Landslide': ['Soil Saturation', 'Seismic Activity', 'Vegetation Loss'],
            'Tsunami': ['Coastline Topography', 'Seaward Recede', 'Inundation Depth'],
            'Heatwave': ['Urban Heat Island Effect', 'Grid Overload', 'Dehydration Vectors'],
            'Volcano': ['Ash Dispersion', 'Lahar Potential', 'Seismic Swarms'],
            'Avalanche': ['Snowpack Instability', 'Slope Angle', 'Trigger Events']
        };
        return amplifiers[type] || ['Undefined Local Hazards'];
    }

    private static getRescuePriority(score: number, type: DisasterType): DamageAssessment['rescue_priority'] {
        if (score > 0.85) return 'Critical';
        if (score > 0.65) return 'High';
        if (score > 0.40) return 'Moderate';
        return 'Low';
    }

    private static getEquipmentRequired(type: DisasterType): string[] {
        const equipment: Record<DisasterType, string[]> = {
            'Flood': ['Watercraft (Inflatable)', 'Diving Teams', 'Emergency Pumping Units'],
            'Earthquake': ['Heavy Lifting Gear', 'Search & Rescue Canines', 'Seismic Listening Arrays'],
            'Wildfire': ['Aerial Suppressants', 'High-Volume Hoses', 'Firebreaks Tools'],
            'Cyclone': ['Cutting Tools (Tree Removal)', 'Generators', 'Emergency Tarps'],
            'Drought': ['Water Tankers', 'Drilling Rigs', 'Emergency Irrigation'],
            'Landslide': ['Excavators', 'Earth-Moving Machinery', 'Stabilization Piles'],
            'Tsunami': ['Amphibious Vehicles', 'Watercraft (Motorized)', 'Medical Evac Units'],
            'Heatwave': ['Mobile Cooling Units', 'Hydration Stations', 'Power Backups'],
            'Volcano': ['Heat-Resistant Suits', 'Air Filtration Units', 'Ash Removal Tools'],
            'Avalanche': ['Probes & Shovels', 'Beacon Scanners', 'Snowmobiles']
        };
        return equipment[type] || ['Standard Emergency Response Kit'];
    }

    private static clamp(val: number): number {
        return Math.min(1, Math.max(0, Number(val.toFixed(2))));
    }
}
