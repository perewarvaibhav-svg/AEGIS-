'use client'

import { useState, useMemo } from 'react'
import type { RiskScore } from '@/lib/types'
import { RISK_THRESHOLDS } from '@/lib/types'
import { getPrecautions } from '@/lib/risk-engine'
import { CheckCircle2, Circle, Shield, ListChecks, Download, RefreshCw } from 'lucide-react'

interface SafetyChecklistProps {
  risks: RiskScore[]
  role: string
}

export function SafetyChecklist({ risks, role }: SafetyChecklistProps) {
  const precautions = useMemo(() => getPrecautions(role, risks), [role, risks])
  const [checked, setChecked] = useState<Set<number>>(new Set())

  const toggleCheck = (idx: number) => {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const progress = precautions.length > 0 ? Math.round((checked.size / precautions.length) * 100) : 0

  const sortedRisks = [...risks].sort((a, b) => b.score - a.score)
  const topThreats = sortedRisks.filter(r => r.score >= RISK_THRESHOLDS.MEDIUM).slice(0, 3)

  return (
    <div className="glass rounded-2xl p-4 space-y-4 animate-float-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListChecks className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            Safety Checklist
          </h3>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-mono">
            {role}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setChecked(new Set())}
            className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            title="Reset checklist"
          >
            <RefreshCw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Active threats summary */}
      {topThreats.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {topThreats.map((r) => (
            <span
              key={r.type}
              className="text-[9px] font-mono px-2 py-1 rounded-lg"
              style={{ background: `${r.color}15`, color: r.color }}
            >
              {r.type}: {r.score}%
            </span>
          ))}
        </div>
      )}

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="text-muted-foreground">Completion</span>
          <span className={progress === 100 ? 'text-emerald-400' : 'text-primary'}>
            {checked.size}/{precautions.length} ({progress}%)
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progress}%`,
              background: progress === 100
                ? '#10b981'
                : 'hsl(160 84% 39%)',
            }}
          />
        </div>
      </div>

      {/* Checklist items */}
      <div className="space-y-1.5 stagger-children max-h-[350px] overflow-y-auto pr-1">
        {precautions.map((precaution, idx) => {
          const isChecked = checked.has(idx)
          return (
            <button
              key={`checklist-${idx}`}
              type="button"
              onClick={() => toggleCheck(idx)}
              className={`w-full flex items-start gap-3 glass rounded-xl p-3 transition-all duration-200 text-left group ${
                isChecked ? 'bg-emerald-500/5 border-emerald-500/20' : 'hover:border-primary/20'
              }`}
            >
              {isChecked ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-0.5 transition-colors" />
              )}
              <span
                className={`text-xs leading-relaxed transition-all ${
                  isChecked
                    ? 'text-muted-foreground line-through'
                    : 'text-foreground/80'
                }`}
              >
                {precaution}
              </span>
            </button>
          )
        })}
      </div>

      {/* Completion message */}
      {progress === 100 && (
        <div className="glass-emerald rounded-xl p-3 flex items-center gap-2 animate-float-up">
          <Shield className="h-4 w-4 text-emerald-400" />
          <span className="text-xs text-emerald-400 font-medium">
            All safety protocols completed. Stay vigilant and monitor updates.
          </span>
        </div>
      )}
    </div>
  )
}
