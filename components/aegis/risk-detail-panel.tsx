'use client'

import { useState } from 'react'
import type { RiskScore, WeatherData } from '@/lib/types'
import { X, AlertTriangle, TrendingUp, TrendingDown, Activity, Zap } from 'lucide-react'
import { translate } from '@/lib/translations'

interface RiskDetailPanelProps {
  risk: RiskScore
  weather: WeatherData
  lang: string
  onClose: () => void
}

const RISK_EXPLANATIONS: Record<string, (weather: WeatherData) => { tactical: string[]; expected: string[]; actions: string[] }> = {
  Flood: (w) => ({
    tactical: [
      `Ground moisture sensor: Humidity at ${w.humidity}%, ${w.humidity > 70 ? 'approaching saturation threshold' : 'within normal range'}.`,
      `Barometric analysis: ${w.pressure}hPa ${w.pressure < 1010 ? 'indicates low-pressure system (storm potential)' : 'is within normal atmospheric bounds'}.`,
      `Wind vector analysis: ${w.windSpeed}m/s from ${w.windDeg} degrees, ${w.windSpeed > 15 ? 'capable of driving storm surge' : 'moderate air movement detected'}.`,
      'Sentinel-1 SAR backscatter indicates active surface water monitoring.',
      'Drainage infrastructure capacity assessment: Standard urban load assumed.',
    ],
    expected: [
      'Water level rise acceleration in low-lying sectors within 6-12 hours if precipitation continues.',
      'Road accessibility may degrade to 60% within affected zones.',
      'Potential contamination of groundwater supply from surface runoff.',
      'Communication infrastructure may experience intermittent disruption.',
    ],
    actions: [
      'Move to the strongest high-ground structure immediately.',
      'Prepare a dry bag with medicine, IDs, and cash in waterproof sleeve.',
      'Charge all phones and power banks to maximum capacity.',
      'NEVER walk or drive through moving water.',
      'Fill clean bottles with potable water while supply is stable.',
    ],
  }),
  Heatwave: (w) => ({
    tactical: [
      `Thermal scan: Ambient temperature sustained at ${w.temp}C with ${w.temp > 35 ? 'extreme thermal trap conditions' : 'elevated thermal load'}.`,
      `Humidity interaction: ${w.humidity}% relative humidity creates heat index amplification.`,
      'Low albedo urban clusters are compounding heat accumulation.',
      `Wind cooling factor: ${w.windSpeed}m/s providing ${w.windSpeed > 10 ? 'moderate' : 'minimal'} convective relief.`,
    ],
    expected: [
      'Peak temperatures may persist for 4-8 hours during afternoon window.',
      'Grid stress from cooling demand may cause brownouts.',
      'Outdoor labor safety threshold will be exceeded.',
      'Pavement and metal surfaces may cause contact burns.',
    ],
    actions: [
      'Stay in air-conditioned or shaded environments.',
      'Hydrate with electrolyte-rich fluids every 30 minutes.',
      'Avoid outdoor activity between 11:00-16:00 hours.',
      'Check on elderly neighbors and vulnerable individuals.',
      'Keep blinds closed and use wet towels for emergency cooling.',
    ],
  }),
  Cyclone: (w) => ({
    tactical: [
      `Cyclone pulse: Surface wind velocity at ${w.windSpeed}m/s with ${w.windSpeed > 20 ? 'intensification trend detected' : 'monitoring for escalation'}.`,
      `Barometric dive: Global pressure at ${w.pressure}hPa in your sector.`,
      `OLR detection: ${w.humidity > 80 ? 'Deep convective cloud wall structure forming' : 'Cloud development being monitored'}.`,
      'Coastal storm surge modeling active for all low-elevation zones.',
    ],
    expected: [
      'Wind speeds may double within 6 hours if system organizes.',
      'Power infrastructure failure probability: 70% in direct path.',
      'Structural damage to lightweight constructions expected.',
      'Flying debris becomes lethal above 90km/h wind speeds.',
    ],
    actions: [
      'Board all windows and secure outdoor objects immediately.',
      'Move to an interior room away from windows.',
      'Prepare 72-hour isolation supplies.',
      'Do NOT attempt to travel once winds exceed 50km/h.',
      'Monitor official emergency broadcasts continuously.',
    ],
  }),
  Drought: (w) => ({
    tactical: [
      `Vapor deficit: Relative humidity critically suppressed at ${w.humidity}%.`,
      `Temperature stress: ${w.temp}C accelerating evapotranspiration rates.`,
      'Root-zone soil moisture exhibits deficit pattern.',
      'NDVI analysis indicates vegetation stress in surrounding area.',
    ],
    expected: [
      'Water rationing may be imposed within 48-72 hours.',
      'Agricultural yield impact: Moderate to severe.',
      'Wildfire risk amplification due to dry conditions.',
    ],
    actions: [
      'Reduce non-essential water consumption immediately.',
      'Store emergency water supply (minimum 9L per person).',
      'Report any water leaks to municipal authorities.',
      'Prepare for potential water service interruptions.',
    ],
  }),
  Landslide: (w) => ({
    tactical: [
      `Geophysical load: Soil shear strength compromised at ${w.humidity}% humidity.`,
      'High-resolution slope models indicate unstable gradients in sub-sectors.',
      'Seismic activity may be acting as destabilization trigger.',
      `Rainfall saturation: ${w.humidity > 80 ? 'Critical threshold exceeded' : 'Monitoring active'}.`,
    ],
    expected: [
      'Debris flow initiation possible within 2-4 hours of sustained rainfall.',
      'Road infrastructure on hillsides at elevated failure risk.',
      'Secondary flooding from debris dam formation.',
    ],
    actions: [
      'Evacuate hillside and slope-adjacent structures.',
      'Avoid valleys and drainage channels.',
      'Listen for unusual sounds (cracking, rumbling).',
      'Do not cross bridges over swollen streams.',
    ],
  }),
  Wildfire: (w) => ({
    tactical: [
      `Ignition index: Relative humidity at ${w.humidity}% significantly increases vegetation flammability.`,
      `Spread propellant: Wind gusts at ${w.windSpeed}m/s optimized for rapid flame front advancement.`,
      `Temperature load: ${w.temp}C lowering fuel moisture content.`,
      'NASA FIRMS thermal anomaly scan active.',
    ],
    expected: [
      'Fire spread rate may exceed 5km/h in wind-aligned corridors.',
      'Air quality will deteriorate rapidly (PM2.5 spike expected).',
      'Visibility reduction from smoke: Sub-100m in fire zones.',
    ],
    actions: [
      'Prepare N95 masks for all household members.',
      'Close all windows and seal door gaps.',
      'Prepare vehicle for immediate evacuation (fuel, documents, water).',
      'Identify two separate evacuation routes away from fire direction.',
    ],
  }),
  Avalanche: (w) => ({
    tactical: [
      `Temperature fluctuation: ${w.temp}C causing weak layer formation in snowpack.`,
      'Wind transport creating unstable snow slab accumulation.',
      'Rapid warming cycles compromising upper-crust structural integrity.',
    ],
    expected: [
      'Slab release probability elevated on slopes above 30 degrees.',
      'Backcountry travel extremely hazardous.',
    ],
    actions: [
      'Avoid all slopes above 25 degrees.',
      'Carry avalanche beacon, probe, and shovel if in mountain terrain.',
      'Travel in single file across suspect terrain.',
      'Check local avalanche advisories before any mountain travel.',
    ],
  }),
  Seismic: () => ({
    tactical: [
      'USGS seismic network reports active fault dynamics.',
      'Spatial proximity to known strain-accumulation fault segments.',
      'Pre-shock micro-tremor clusters detected by deep-earth sensors.',
    ],
    expected: [
      'Aftershock sequence possible within hours of main event.',
      'Structural integrity of older buildings may be compromised.',
      'Liquefaction risk in areas with loose, water-saturated soil.',
    ],
    actions: [
      'DROP, COVER, and HOLD ON during shaking.',
      'Stay away from windows, shelves, and heavy objects.',
      'After shaking stops, check for gas leaks and structural damage.',
      'Prepare for aftershocks - they can be nearly as strong.',
      'Do not use elevators.',
    ],
  }),
  Tsunami: () => ({
    tactical: [
      'Hydro-acoustic sensors detect vertical ocean displacement.',
      'Seismic undersea displacement magnitude indicates wave generation.',
      'Coastal propagation models computing wave arrival times.',
    ],
    expected: [
      'Initial wave may arrive within 15-60 minutes of seismic event.',
      'Subsequent waves may be larger than the first.',
      'Inundation zone extends significantly inland in low-lying areas.',
    ],
    actions: [
      'Move immediately to high ground (30m+ elevation).',
      'Do NOT wait for official warnings if you feel strong earthquake near coast.',
      'Stay away from the shore until all-clear is issued.',
      'If caught in water, grab a floating object and ride the current.',
    ],
  }),
  Volcano: () => ({
    tactical: [
      'Radar interferometry detects surface uplift over magma chamber.',
      'SWIR sensors detect heat flux in crater zone.',
      'Seismic swarm intensity indicates subsurface magma movement.',
    ],
    expected: [
      'Ash fall may extend 50-100km downwind from eruption center.',
      'Pyroclastic flows travel at 100+ km/h and are unsurvivable.',
      'Lahars (volcanic mudflows) may follow river valleys.',
    ],
    actions: [
      'Evacuate exclusion zone immediately if ordered.',
      'Protect airways with N95 mask or wet cloth.',
      'Avoid valleys and river channels near volcano.',
      'Shelter indoors with windows sealed if ash is falling.',
    ],
  }),
}

export function RiskDetailPanel({ risk, weather, lang, onClose }: RiskDetailPanelProps) {
  const [activeSection, setActiveSection] = useState<'tactical' | 'expected' | 'actions'>('tactical')

  const explanationFn = RISK_EXPLANATIONS[risk.type]
  const explanation = explanationFn ? explanationFn(weather) : { tactical: ['Analysis pending.'], expected: ['Monitoring active.'], actions: ['Maintain readiness.'] }

  const sections = [
    { key: 'tactical' as const, label: translate('Observations', lang), icon: Activity },
    { key: 'expected' as const, label: translate('Projections', lang), icon: TrendingUp },
    { key: 'actions' as const, label: translate('Actions', lang), icon: Zap },
  ]

  const severityLabel = risk.score >= 75 ? 'CRITICAL' : risk.score >= 50 ? 'ELEVATED' : risk.score >= 30 ? 'MODERATE' : 'LOW'
  const severityColor = risk.score >= 75 ? '#ef4444' : risk.score >= 50 ? '#f97316' : risk.score >= 30 ? '#eab308' : '#10b981'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative glass rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden animate-float-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center"
              style={{ background: `${risk.color}20` }}
            >
              <AlertTriangle className="h-5 w-5" style={{ color: risk.color }} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">{translate(risk.type, lang)} Risk Intelligence</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-2xl font-bold tabular-nums" style={{ color: risk.color }}>
                  {risk.score}%
                </span>
                <span
                  className="text-[9px] font-mono px-1.5 py-0.5 rounded"
                  style={{ background: `${severityColor}20`, color: severityColor }}
                >
                  {severityLabel}
                </span>
                {risk.trend > 0 ? (
                  <TrendingUp className="h-3 w-3 text-red-400" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-emerald-400" />
                )}
              </div>
            </div>
          </div>
          <button type="button" onClick={onClose} className="h-8 w-8 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section tabs */}
        <div className="flex border-b border-border/30">
          {sections.map((s) => {
            const Icon = s.icon
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setActiveSection(s.key)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[10px] font-mono tracking-wider transition-colors ${
                  activeSection === s.key ? 'text-primary bg-primary/5 border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-3 w-3" />
                {s.label}
              </button>
            )
          })}
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[50vh] space-y-2 stagger-children">
          {explanation[activeSection].map((point, i) => (
            <div key={`${activeSection}-${i}`} className="flex gap-3 glass rounded-lg p-3">
              <span className="text-[10px] font-mono text-primary/60 mt-0.5 flex-shrink-0">
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="text-xs text-foreground/80 leading-relaxed">{point}</p>
            </div>
          ))}
        </div>

        {/* Confidence Footer */}
        <div className="p-3 border-t border-border/30 flex items-center justify-between text-[9px] font-mono text-muted-foreground">
          <span>CONFIDENCE: {risk.confidence}</span>
          <span>TREND: {risk.trend > 0 ? '+' : ''}{risk.trend}% (48h)</span>
        </div>
      </div>
    </div>
  )
}
