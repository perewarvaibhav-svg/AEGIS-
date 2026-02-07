'use client'

import { useState, useMemo } from 'react'
import { Package, Users, Clock, Minus, Plus, CheckCircle2, AlertCircle } from 'lucide-react'
import type { RiskScore } from '@/lib/types'
import { translate } from '@/lib/translations'

interface SupplyCalculatorProps {
  risks: RiskScore[]
  lang: string
}

interface SupplyItem {
  name: string
  perPerson: number
  unit: string
  category: 'water' | 'food' | 'medical' | 'tools' | 'documents'
  priority: 'critical' | 'important' | 'recommended'
  threatSpecific?: string[]
}

const BASE_SUPPLIES: SupplyItem[] = [
  // Critical
  { name: 'Drinking Water', perPerson: 3, unit: 'liters/day', category: 'water', priority: 'critical' },
  { name: 'Non-perishable Food', perPerson: 2, unit: 'meals/day', category: 'food', priority: 'critical' },
  { name: 'First Aid Kit', perPerson: 0.5, unit: 'kits', category: 'medical', priority: 'critical' },
  { name: 'Flashlight + Batteries', perPerson: 1, unit: 'sets', category: 'tools', priority: 'critical' },
  { name: 'Phone Charger/Power Bank', perPerson: 1, unit: 'units', category: 'tools', priority: 'critical' },
  // Important
  { name: 'Prescription Medications', perPerson: 7, unit: 'day supply', category: 'medical', priority: 'important' },
  { name: 'Blankets/Sleeping Bags', perPerson: 1, unit: 'units', category: 'tools', priority: 'important' },
  { name: 'Whistle (signal)', perPerson: 1, unit: 'units', category: 'tools', priority: 'important' },
  { name: 'Cash (small bills)', perPerson: 50, unit: 'USD equiv', category: 'documents', priority: 'important' },
  { name: 'Important Documents (copies)', perPerson: 1, unit: 'sets', category: 'documents', priority: 'important' },
  // Recommended
  { name: 'Water Purification Tablets', perPerson: 10, unit: 'tablets', category: 'water', priority: 'recommended' },
  { name: 'Multi-tool/Knife', perPerson: 0.5, unit: 'units', category: 'tools', priority: 'recommended' },
  { name: 'Emergency Radio', perPerson: 0.5, unit: 'units', category: 'tools', priority: 'recommended' },
  // Threat-specific
  { name: 'Life Jacket', perPerson: 1, unit: 'units', category: 'tools', priority: 'important', threatSpecific: ['Flood', 'Tsunami'] },
  { name: 'Waterproof Bags', perPerson: 2, unit: 'bags', category: 'tools', priority: 'important', threatSpecific: ['Flood', 'Tsunami', 'Cyclone'] },
  { name: 'N95 Respirator Masks', perPerson: 5, unit: 'masks', category: 'medical', priority: 'critical', threatSpecific: ['Wildfire', 'Volcano'] },
  { name: 'Sunscreen SPF50+', perPerson: 1, unit: 'bottles', category: 'medical', priority: 'important', threatSpecific: ['Heatwave', 'Drought'] },
  { name: 'Electrolyte Salts', perPerson: 10, unit: 'packets', category: 'medical', priority: 'critical', threatSpecific: ['Heatwave'] },
  { name: 'Dust Goggles', perPerson: 1, unit: 'pairs', category: 'tools', priority: 'important', threatSpecific: ['Volcano', 'Wildfire', 'Landslide'] },
  { name: 'Thermal Blankets', perPerson: 1, unit: 'units', category: 'tools', priority: 'important', threatSpecific: ['Avalanche', 'Seismic'] },
  { name: 'Rope (50ft)', perPerson: 0.25, unit: 'lengths', category: 'tools', priority: 'recommended', threatSpecific: ['Cyclone', 'Flood', 'Landslide'] },
]

const categoryColors = {
  water: '#3b82f6',
  food: '#f97316',
  medical: '#ef4444',
  tools: '#10b981',
  documents: '#a855f7',
}

const priorityColors = {
  critical: '#ef4444',
  important: '#f97316',
  recommended: '#10b981',
}

export function SupplyCalculator({ risks, lang }: SupplyCalculatorProps) {
  const [people, setPeople] = useState(2)
  const [days, setDays] = useState(3)
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())

  // Filter supplies based on active threats
  const activeThreats = useMemo(() => {
    return risks.filter((r) => r.score > 30).map((r) => r.type)
  }, [risks])

  const filteredSupplies = useMemo(() => {
    return BASE_SUPPLIES.filter((s) => {
      if (!s.threatSpecific) return true
      return s.threatSpecific.some((t) => activeThreats.includes(t))
    })
  }, [activeThreats])

  const toggleItem = (name: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const checkedCount = filteredSupplies.filter((s) => checkedItems.has(s.name)).length
  const readiness = filteredSupplies.length > 0 ? Math.round((checkedCount / filteredSupplies.length) * 100) : 0

  return (
    <div className="space-y-4 animate-float-up">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Package className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          {translate('Emergency Supply Calculator', lang)}
        </h3>
      </div>

      {/* Configuration */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Users className="h-3 w-3 text-primary" />
            <span className="text-[10px] text-muted-foreground tracking-wider uppercase">{translate('People', lang)}</span>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setPeople(Math.max(1, people - 1))}
              className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="text-xl font-bold text-foreground tabular-nums">{people}</span>
            <button
              type="button"
              onClick={() => setPeople(Math.min(20, people + 1))}
              className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className="glass rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Clock className="h-3 w-3 text-primary" />
            <span className="text-[10px] text-muted-foreground tracking-wider uppercase">{translate('Days', lang)}</span>
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setDays(Math.max(1, days - 1))}
              className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="text-xl font-bold text-foreground tabular-nums">{days}</span>
            <button
              type="button"
              onClick={() => setDays(Math.min(14, days + 1))}
              className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Readiness Bar */}
      <div className="glass rounded-xl p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-muted-foreground tracking-wider uppercase">{translate('Readiness', lang)}</span>
          <span className="text-xs font-bold text-primary">{readiness}%</span>
        </div>
        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${readiness}%`,
              background: readiness > 80 ? '#10b981' : readiness > 50 ? '#f97316' : '#ef4444',
            }}
          />
        </div>
        <p className="text-[9px] text-muted-foreground mt-1">
          {checkedCount} / {filteredSupplies.length} {translate('items verified', lang)}
        </p>
      </div>

      {/* Active Threat Badges */}
      {activeThreats.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[9px] text-muted-foreground mr-1">{translate('Active threats', lang)}:</span>
          {activeThreats.map((t) => (
            <span
              key={t}
              className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20"
            >
              {translate(t, lang)}
            </span>
          ))}
        </div>
      )}

      {/* Supply List */}
      <div className="space-y-1.5 max-h-[400px] overflow-y-auto">
        {filteredSupplies.map((item) => {
          const quantity = Math.ceil(item.perPerson * people * (item.unit.includes('/day') ? days : 1))
          const isChecked = checkedItems.has(item.name)
          const pColor = priorityColors[item.priority]
          const cColor = categoryColors[item.category]

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => toggleItem(item.name)}
              className={`w-full glass rounded-lg p-2.5 flex items-center gap-3 text-left transition-all hover:translate-x-0.5 ${
                isChecked ? 'border-primary/20' : ''
              }`}
            >
              <div className={`h-5 w-5 rounded flex items-center justify-center flex-shrink-0 transition-colors ${
                isChecked ? 'bg-primary/20' : 'bg-secondary/50'
              }`}>
                {isChecked ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 text-muted-foreground/40" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-medium ${isChecked ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                    {item.name}
                  </span>
                  <span className="text-[7px] font-mono px-1 py-0 rounded" style={{ background: `${pColor}15`, color: pColor }}>
                    {item.priority.toUpperCase()}
                  </span>
                  {item.threatSpecific && (
                    <span className="text-[7px] font-mono px-1 py-0 rounded bg-red-500/10 text-red-400">
                      THREAT
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-sm font-bold tabular-nums" style={{ color: cColor }}>{quantity}</span>
                <span className="text-[9px] text-muted-foreground ml-1">{item.unit.replace('/day', '')}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
