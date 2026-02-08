'use client'

import { useEffect, useState } from 'react'
import type { RiskScore } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'

interface RiskTilesProps {
  risks: RiskScore[]
  onSelectRisk?: (risk: RiskScore) => void
}

export function RiskTiles({ risks, onSelectRisk }: RiskTilesProps) {
  const [mounted, setMounted] = useState(false)
  const [animatedScores, setAnimatedScores] = useState<number[]>(risks.map(() => 0))

  useEffect(() => {
    setMounted(true)
    const duration = 1500
    const steps = 40
    const interval = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = Math.min(step / steps, 1)
      const eased = 1 - Math.pow(1 - progress, 4) // Quart ease-out
      setAnimatedScores(risks.map((r) => Math.round(r.score * eased)))
      if (step >= steps) clearInterval(timer)
    }, interval)

    return () => clearInterval(timer)
  }, [risks])

  const getSeverityColor = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return 'text-critical-red border-critical-red/30 bg-critical-red/5'
    if (score >= RISK_THRESHOLDS.HIGH) return 'text-hazard-orange border-hazard-orange/30 bg-hazard-orange/5'
    if (score >= RISK_THRESHOLDS.MEDIUM) return 'text-warning border-warning/30 bg-warning/5'
    return 'text-active-green border-active-green/30 bg-active-green/5'
  }

  const getTrendMeta = (trend: number) => {
    if (trend > 5) return { label: 'DEF-UP', color: 'text-critical-red', arrow: '▲' }
    if (trend < -5) return { label: 'DEF-DOWN', color: 'text-active-green', arrow: '▼' }
    return { label: 'STABLE', color: 'text-muted-foreground/50', arrow: '■' }
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 stagger-children">
      {risks.map((risk, idx) => {
        const meta = getTrendMeta(risk.trend)
        const isCritical = risk.score >= RISK_THRESHOLDS.CRITICAL

        return (
          <button
            key={risk.type}
            type="button"
            onClick={() => onSelectRisk?.(risk)}
            className={`glass group relative border-t-2 transition-all duration-300 hover:scale-[1.02] border-border/40 overflow-hidden ${mounted ? 'animate-mechanical-slide' : 'opacity-0'
              }`}
            style={{ animationDelay: `${idx * 0.08}s` }}
          >
            {/* Header Telemetry */}
            <div className="px-3 py-2 flex justify-between items-center border-b border-border/20 bg-secondary/10">
              <span className="text-[8px] font-black tracking-widest text-muted-foreground/60 uppercase">Idx: 0{idx + 1}</span>
              <span className={`text-[8px] font-mono font-bold ${meta.color} uppercase tracking-tighter`}>
                {meta.label} | {meta.arrow} {Math.abs(risk.trend)}%
              </span>
            </div>

            {/* Main Score Area */}
            <div className="p-4 text-center space-y-2 relative">
              {isCritical && (
                <div className="absolute inset-0 animate-technical-pulse bg-critical-red/5 z-0" />
              )}

              <div className="relative z-10">
                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">{risk.type}</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className={`text-3xl font-black tabular-nums tracking-tighter ${risk.score >= 50 ? 'text-foreground' : 'text-foreground/70'}`}>
                    {animatedScores[idx]}
                  </span>
                  <span className="text-[10px] font-mono text-muted-foreground/50">%</span>
                </div>
              </div>

              {/* Severity Indicator Bar */}
              <div className="h-[3px] w-full bg-secondary/30 relative overflow-hidden mt-4">
                <div
                  className={`h-full transition-all duration-1000 ease-out shadow-[0_0_8px_currentColor] ${getSeverityColor(risk.score).split(' ')[0]}`}
                  style={{
                    width: `${mounted ? risk.score : 0}%`,
                    backgroundColor: 'currentColor'
                  }}
                />
              </div>
            </div>

            {/* Corner Accent */}
            <div className={`absolute bottom-0 right-0 w-2 h-2 ${isCritical ? 'bg-critical-red' : 'bg-muted-foreground/20'} clip-path-slant opacity-30`} />

            {/* Hover Effects */}
            <div className="absolute inset-0 border border-primary/0 group-hover:border-primary/20 transition-colors pointer-events-none" />
          </button>
        )
      })}
    </div>
  )
}
