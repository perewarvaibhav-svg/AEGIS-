'use client'

import type { RiskScore, WeatherData } from '@/lib/types'
import { AlertTriangle, ArrowRight, TrendingUp } from 'lucide-react'

interface RiskEscalationProps {
  risks: RiskScore[]
  weather: WeatherData
}

interface EscalationScenario {
  trigger: string
  currentState: string
  escalatedState: string
  probability: string
  impact: string
  timeframe: string
}

function generateEscalationScenarios(risks: RiskScore[], weather: WeatherData): EscalationScenario[] {
  const scenarios: EscalationScenario[] = []
  const getScore = (type: string) => risks.find(r => r.type === type)?.score ?? 0

  if (getScore('Flood') > 30) {
    scenarios.push({
      trigger: 'Continued heavy rainfall for 12+ hours',
      currentState: `Flood risk at ${getScore('Flood')}% with ${weather.humidity}% humidity`,
      escalatedState: 'Urban flash flooding, road closures, basement inundation',
      probability: weather.humidity > 80 ? 'HIGH (70-85%)' : 'MODERATE (30-50%)',
      impact: 'Transportation disruption, property damage, potential casualties in low-lying areas',
      timeframe: '6-18 hours',
    })
  }

  if (getScore('Heatwave') > 30) {
    scenarios.push({
      trigger: 'Temperature exceeds 42C with sustained high pressure',
      currentState: `Heat index elevated at ${weather.temp}C with ${weather.humidity}% humidity`,
      escalatedState: 'Mass heat exhaustion events, power grid brownouts, infrastructure stress',
      probability: weather.temp > 38 ? 'HIGH (60-80%)' : 'MODERATE (25-45%)',
      impact: 'Medical system overload, vulnerable population fatalities, crop damage',
      timeframe: '12-48 hours',
    })
  }

  if (getScore('Cyclone') > 30) {
    scenarios.push({
      trigger: `Wind acceleration beyond ${Math.round(weather.windSpeed * 3)}m/s`,
      currentState: `Cyclonic activity building with ${weather.windSpeed}m/s winds and ${weather.pressure}hPa pressure`,
      escalatedState: 'Full cyclone landfall with destructive winds and storm surge',
      probability: weather.windSpeed > 15 ? 'HIGH (55-75%)' : 'LOW (15-30%)',
      impact: 'Structural destruction, massive flooding, extended power outage',
      timeframe: '24-72 hours',
    })
  }

  if (getScore('Wildfire') > 30) {
    scenarios.push({
      trigger: 'Ignition event in dry vegetation zones',
      currentState: `Fire conditions: ${weather.temp}C, ${weather.humidity}% humidity, ${weather.windSpeed}m/s wind`,
      escalatedState: 'Rapidly spreading wildfire with smoke-impacted air quality',
      probability: weather.humidity < 30 && weather.temp > 30 ? 'HIGH (50-70%)' : 'MODERATE (20-40%)',
      impact: 'Evacuation orders, property loss, respiratory health emergency',
      timeframe: '2-12 hours',
    })
  }

  if (getScore('Seismic') > 30) {
    scenarios.push({
      trigger: 'Mainshock along stressed fault segment',
      currentState: `Seismic activity detected in proximity to known fault zones`,
      escalatedState: 'Significant earthquake with aftershock sequence',
      probability: 'LOW-MODERATE (5-15%)',
      impact: 'Building collapse risk, infrastructure damage, secondary landslides',
      timeframe: 'Unpredictable (minutes to months)',
    })
  }

  if (getScore('Landslide') > 30 && getScore('Flood') > 30) {
    scenarios.push({
      trigger: 'Soil saturation combines with seismic tremor',
      currentState: `Dual-vector threat: Flood (${getScore('Flood')}%) + Landslide (${getScore('Landslide')}%)`,
      escalatedState: 'Cascading debris flows blocking drainage, amplifying flood damage',
      probability: 'MODERATE (30-50%)',
      impact: 'Road destruction, community isolation, rescue access severed',
      timeframe: '6-24 hours',
    })
  }

  // Always include at least one general scenario
  if (scenarios.length === 0) {
    const topRisk = [...risks].sort((a, b) => b.score - a.score)[0]
    scenarios.push({
      trigger: 'Worsening environmental conditions',
      currentState: `Primary threat: ${topRisk.type} at ${topRisk.score}%`,
      escalatedState: 'Elevated threat level requiring active monitoring',
      probability: 'LOW (10-20%)',
      impact: 'Increased preparedness requirements',
      timeframe: '24-72 hours',
    })
  }

  return scenarios
}

export function RiskEscalation({ risks, weather }: RiskEscalationProps) {
  const scenarios = generateEscalationScenarios(risks, weather)

  return (
    <div className="glass rounded-2xl p-4 space-y-4 animate-float-up">
      <div className="flex items-center gap-2">
        <TrendingUp className="h-4 w-4 text-orange-400" />
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          Escalation Scenarios
        </h3>
        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 font-mono">
          WHAT-IF
        </span>
      </div>

      <div className="space-y-3 stagger-children">
        {scenarios.map((scenario, idx) => (
          <div key={`escalation-${idx}`} className="glass rounded-xl overflow-hidden">
            {/* Trigger header */}
            <div className="px-4 py-2 bg-orange-500/5 border-b border-border/20 flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
              <span className="text-[11px] font-medium text-foreground">
                IF: {scenario.trigger}
              </span>
            </div>

            <div className="p-4 space-y-3">
              {/* Current -> Escalated flow */}
              <div className="flex items-stretch gap-2">
                <div className="flex-1 bg-secondary/30 rounded-lg p-2.5">
                  <span className="text-[8px] font-mono text-muted-foreground/60 block mb-1">NOW</span>
                  <p className="text-[11px] text-foreground/70">{scenario.currentState}</p>
                </div>
                <div className="flex items-center flex-shrink-0">
                  <ArrowRight className="h-4 w-4 text-orange-400" />
                </div>
                <div className="flex-1 bg-red-500/5 border border-red-500/10 rounded-lg p-2.5">
                  <span className="text-[8px] font-mono text-red-400 block mb-1">THEN</span>
                  <p className="text-[11px] text-foreground/70">{scenario.escalatedState}</p>
                </div>
              </div>

              {/* Details */}
              <div className="flex gap-4 text-[10px]">
                <div>
                  <span className="text-muted-foreground/60 font-mono">PROB:</span>{' '}
                  <span className="text-foreground/80">{scenario.probability}</span>
                </div>
                <div>
                  <span className="text-muted-foreground/60 font-mono">TIME:</span>{' '}
                  <span className="text-foreground/80">{scenario.timeframe}</span>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground">
                <span className="text-orange-400 font-mono">IMPACT:</span> {scenario.impact}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
