'use client'

import { useState, useEffect } from 'react'
import type { RiskScore, WeatherData } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import { AlertTriangle, TrendingUp, TrendingDown, Minus, Shield, Zap, Info } from 'lucide-react'

interface TopThreatPanelProps {
  risks: RiskScore[]
  weather: WeatherData | null
  onViewDetails?: (risk: RiskScore) => void
}

const THREAT_EXPLANATIONS: Record<string, string> = {
  Flood: 'Excessive water accumulation from rainfall, storm surge, or dam overflow threatening populated areas.',
  Heatwave: 'Prolonged period of abnormally high temperatures creating health risks and infrastructure stress.',
  Cyclone: 'Organized rotating storm system with dangerous winds, heavy rainfall, and potential storm surge.',
  Drought: 'Extended period of below-normal precipitation reducing water availability and crop viability.',
  Landslide: 'Mass movement of rock, earth, or debris down a slope triggered by water saturation or seismic activity.',
  Wildfire: 'Uncontrolled fire spreading through vegetation, driven by dry conditions, heat, and wind.',
  Avalanche: 'Rapid flow of snow and ice down a mountainside, triggered by weather changes or seismic activity.',
  Seismic: 'Ground shaking from tectonic plate movement with potential for structural damage and aftershocks.',
  Tsunami: 'Series of ocean waves caused by undersea earthquakes or volcanic eruptions, capable of massive coastal inundation.',
  Volcano: 'Eruption of molten rock, ash, and gases from a volcanic vent, creating multiple hazard zones.',
}

export function TopThreatPanel({ risks, weather, onViewDetails }: TopThreatPanelProps) {
  const [animatedScore, setAnimatedScore] = useState(0)

  const sortedRisks = [...risks].sort((a, b) => b.score - a.score)
  const topThreat = sortedRisks[0]
  const secondThreat = sortedRisks[1]
  const thirdThreat = sortedRisks[2]

  const getSeverityLabel = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return { label: 'CRITICAL', color: '#ef4444', bg: 'bg-red-500/15' }
    if (score >= RISK_THRESHOLDS.HIGH) return { label: 'HIGH', color: '#f97316', bg: 'bg-orange-500/15' }
    if (score >= RISK_THRESHOLDS.MEDIUM) return { label: 'MEDIUM', color: '#eab308', bg: 'bg-yellow-500/15' }
    return { label: 'LOW', color: '#10b981', bg: 'bg-emerald-500/15' }
  }

  useEffect(() => {
    if (!topThreat) return
    const target = topThreat.score
    const duration = 1000
    const steps = 40
    const interval = duration / steps
    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = Math.min(step / steps, 1)
      const eased = 1 - (1 - progress) ** 3
      setAnimatedScore(Math.round(target * eased))
      if (step >= steps) clearInterval(timer)
    }, interval)
    return () => clearInterval(timer)
  }, [topThreat])

  if (!topThreat) return null

  const severity = getSeverityLabel(topThreat.score)
  const trendIcon = topThreat.trend > 3
    ? <TrendingUp className="h-4 w-4 text-red-400" />
    : topThreat.trend < -3
      ? <TrendingDown className="h-4 w-4 text-emerald-400" />
      : <Minus className="h-4 w-4 text-muted-foreground" />

  return (
    <div className="glass rounded-2xl overflow-hidden animate-float-up">
      {/* Top threat header bar */}
      <div
        className="px-4 py-1.5 flex items-center gap-2"
        style={{ background: `${severity.color}15` }}
      >
        <AlertTriangle className="h-3.5 w-3.5" style={{ color: severity.color }} />
        <span className="text-[10px] font-mono tracking-[0.2em] uppercase" style={{ color: severity.color }}>
          Priority Threat Detected
        </span>
        <span
          className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded"
          style={{ background: `${severity.color}20`, color: severity.color }}
        >
          {severity.label}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Score circle */}
          <div className="relative flex-shrink-0">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40" cy="40" r="34"
                fill="none"
                stroke="hsl(var(--secondary))"
                strokeWidth="6"
              />
              <circle
                cx="40" cy="40" r="34"
                fill="none"
                stroke={topThreat.color}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${(animatedScore / 100) * 213.6} 213.6`}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold tabular-nums" style={{ color: topThreat.color }}>
                {animatedScore}
              </span>
              <span className="text-[8px] text-muted-foreground font-mono">%RISK</span>
            </div>
          </div>

          {/* Threat info */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-foreground">{topThreat.type}</h2>
              {trendIcon}
              <span className="text-xs text-muted-foreground font-mono">
                {topThreat.trend > 0 ? '+' : ''}{topThreat.trend}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {THREAT_EXPLANATIONS[topThreat.type] || 'Threat analysis in progress.'}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onViewDetails?.(topThreat)}
                className="flex items-center gap-1.5 text-[10px] font-medium text-primary hover:underline"
              >
                <Zap className="h-3 w-3" />
                View Intelligence
              </button>
              <span className="text-[9px] font-mono text-muted-foreground/60">
                CONF: {topThreat.confidence}
              </span>
            </div>
          </div>
        </div>

        {/* Secondary threats */}
        {secondThreat && (
          <div className="mt-4 pt-3 border-t border-border/30 flex gap-3">
            {[secondThreat, thirdThreat].filter(Boolean).map((threat) => {
              if (!threat) return null
              const s = getSeverityLabel(threat.score)
              return (
                <button
                  key={threat.type}
                  type="button"
                  onClick={() => onViewDetails?.(threat)}
                  className="flex-1 glass rounded-xl p-3 flex items-center gap-3 hover:border-border/50 transition-all group"
                >
                  <div className="text-center">
                    <div className="text-lg font-bold tabular-nums" style={{ color: threat.color }}>
                      {threat.score}%
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {threat.type}
                      </span>
                      <span
                        className="text-[8px] font-mono px-1 py-0 rounded"
                        style={{ background: `${s.color}20`, color: s.color }}
                      >
                        {s.label}
                      </span>
                    </div>
                    <span className="text-[9px] text-muted-foreground font-mono">
                      {threat.trend > 0 ? '+' : ''}{threat.trend}% trend
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
