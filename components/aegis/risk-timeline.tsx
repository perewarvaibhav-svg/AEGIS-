'use client'

import { useState, useMemo } from 'react'
import type { RiskScore } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react'

interface RiskTimelineProps {
  risks: RiskScore[]
}

function simulateRiskAt(risk: RiskScore, hoursAhead: number): number {
  // Simulate risk evolution based on trend and sinusoidal variation
  const trendFactor = (risk.trend / 100) * hoursAhead * 0.4
  const cyclical = Math.sin(hoursAhead / 12 * Math.PI) * 5
  const noise = Math.sin(hoursAhead * 0.7 + risk.score) * 3
  return Math.max(1, Math.min(98, Math.round(risk.score + trendFactor * hoursAhead + cyclical + noise)))
}

export function RiskTimeline({ risks }: RiskTimelineProps) {
  const [selectedHour, setSelectedHour] = useState(0)

  const timePoints = useMemo(() => [0, 6, 12, 18, 24, 36, 48, 60, 72], [])

  const projectedRisks = useMemo(() => {
    return risks.map((risk) => ({
      ...risk,
      projectedScore: simulateRiskAt(risk, selectedHour),
    }))
  }, [risks, selectedHour])

  const getSeverityColor = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return '#ef4444'
    if (score >= RISK_THRESHOLDS.HIGH) return '#f97316'
    if (score >= RISK_THRESHOLDS.MEDIUM) return '#eab308'
    return '#10b981'
  }

  const currentIdx = timePoints.indexOf(selectedHour)

  return (
    <div className="glass rounded-2xl p-4 space-y-4 animate-float-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            72-Hour Risk Evolution
          </h3>
        </div>
        <span className="text-xs font-mono text-primary">
          T+{selectedHour}h
        </span>
      </div>

      {/* Time slider */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedHour(timePoints[Math.max(0, currentIdx - 1)])}
            disabled={currentIdx <= 0}
            className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex-1">
            <input
              type="range"
              min={0}
              max={72}
              step={6}
              value={selectedHour}
              onChange={(e) => setSelectedHour(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-primary bg-secondary"
              style={{
                background: `linear-gradient(to right, hsl(160 84% 39%) ${(selectedHour / 72) * 100}%, hsl(0 0% 12%) ${(selectedHour / 72) * 100}%)`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedHour(timePoints[Math.min(timePoints.length - 1, currentIdx + 1)])}
            disabled={currentIdx >= timePoints.length - 1}
            className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Time markers */}
        <div className="flex justify-between px-9 text-[8px] font-mono text-muted-foreground/60">
          {timePoints.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedHour(t)}
              className={`transition-colors ${selectedHour === t ? 'text-primary font-bold' : 'hover:text-foreground'}`}
            >
              {t}h
            </button>
          ))}
        </div>
      </div>

      {/* Projected risks grid */}
      <div className="grid grid-cols-5 gap-2">
        {projectedRisks.map((risk) => {
          const diff = risk.projectedScore - risk.score
          const sevColor = getSeverityColor(risk.projectedScore)
          return (
            <div
              key={risk.type}
              className="glass rounded-xl p-2.5 text-center transition-all duration-300"
              style={{ borderColor: `${sevColor}30` }}
            >
              <div className="text-[9px] text-muted-foreground uppercase tracking-wider mb-1">
                {risk.type}
              </div>
              <div className="text-lg font-bold tabular-nums" style={{ color: sevColor }}>
                {risk.projectedScore}%
              </div>
              <div className={`text-[9px] font-mono ${diff > 0 ? 'text-red-400' : diff < 0 ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                {diff > 0 ? '+' : ''}{diff}% vs now
              </div>
            </div>
          )
        })}
      </div>

      {/* Summary bar */}
      <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground/60 pt-2 border-t border-border/30">
        <span>PREDICTION MODEL: TREND-WEIGHTED SIMULATION</span>
        <span>
          {selectedHour === 0 ? 'CURRENT STATE' : `PROJECTED T+${selectedHour}h`}
        </span>
      </div>
    </div>
  )
}
