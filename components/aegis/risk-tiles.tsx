'use client'

import { useEffect, useState } from 'react'
import type { RiskScore } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import { BookOpen } from 'lucide-react'

interface RiskTilesProps {
  risks: RiskScore[]
  onSelectRisk?: (risk: RiskScore) => void
  onLearnMore?: (risk: RiskScore) => void
}

export function RiskTiles({ risks, onSelectRisk, onLearnMore }: RiskTilesProps) {
  const [mounted, setMounted] = useState(false)
  const [animatedScores, setAnimatedScores] = useState<number[]>(risks.map(() => 0))

  useEffect(() => {
    setMounted(true)
    const duration = 1200
    const steps = 30
    const interval = duration / steps

    let step = 0
    const timer = setInterval(() => {
      step++
      const progress = Math.min(step / steps, 1)
      const eased = 1 - (1 - progress) ** 3
      setAnimatedScores(risks.map((r) => Math.round(r.score * eased)))
      if (step >= steps) clearInterval(timer)
    }, interval)

    return () => clearInterval(timer)
  }, [risks])

  const getSeverityClass = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return 'risk-critical'
    if (score >= RISK_THRESHOLDS.HIGH) return 'risk-high'
    if (score >= RISK_THRESHOLDS.MEDIUM) return 'risk-medium'
    return 'risk-low'
  }

  const getSeverityBadge = (score: number) => {
    if (score >= RISK_THRESHOLDS.CRITICAL) return { label: 'CRITICAL', color: '#ef4444', bg: 'bg-red-500/20' }
    if (score >= RISK_THRESHOLDS.HIGH) return { label: 'HIGH', color: '#f97316', bg: 'bg-orange-500/20' }
    if (score >= RISK_THRESHOLDS.MEDIUM) return { label: 'MEDIUM', color: '#eab308', bg: 'bg-yellow-500/20' }
    return { label: 'LOW', color: '#10b981', bg: 'bg-emerald-500/20' }
  }

  const getTrendIcon = (trend: number) => {
    if (trend > 5) return { symbol: '\u25B2', color: 'text-red-400' }
    if (trend < -5) return { symbol: '\u25BC', color: 'text-emerald-400' }
    return { symbol: '\u25CF', color: 'text-muted-foreground' }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
        Satellite Risk Scan
      </h3>

      <div className="grid grid-cols-5 gap-2 stagger-children">
        {risks.map((risk, idx) => {
          const trend = getTrendIcon(risk.trend)
          const badge = getSeverityBadge(risk.score)
          return (
            <div
              key={risk.type}
              className={`glass rounded-xl p-3 text-center transition-all duration-300 hover:scale-105 ${getSeverityClass(risk.score)} ${
                mounted ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                borderColor: `${risk.color}40`,
                animationDelay: `${idx * 0.05}s`,
              }}
            >
              <button
                type="button"
                onClick={() => onSelectRisk?.(risk)}
                className="w-full"
              >
                <div className="text-[10px] tracking-[0.15em] text-muted-foreground uppercase mb-1">
                  {risk.type}
                </div>
                {/* Severity Badge */}
                <span
                  className={`inline-block text-[8px] font-mono px-1.5 py-0.5 rounded-full mb-1.5 ${badge.bg}`}
                  style={{ color: badge.color }}
                >
                  {badge.label}
                </span>
                <div className="text-2xl font-bold text-foreground tabular-nums animate-count-up">
                  {animatedScores[idx]}
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
                <div className={`text-[10px] font-mono mt-1 ${trend.color}`}>
                  {trend.symbol} {Math.abs(risk.trend)}%
                </div>
              </button>
              {/* Learn more link */}
              {onLearnMore && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onLearnMore(risk)
                  }}
                  className="mt-1.5 flex items-center justify-center gap-1 w-full text-[9px] text-primary/60 hover:text-primary transition-colors"
                >
                  <BookOpen className="h-2.5 w-2.5" />
                  <span>Learn</span>
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
