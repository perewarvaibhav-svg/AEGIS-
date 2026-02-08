'use client'

import { useEffect, useState } from 'react'
import type { WeatherData } from '@/lib/types'
import {
  Thermometer,
  Gauge,
  Droplets,
  Wind,
  Eye,
  Cloud,
  Sun,
  Sunset,
  Clock,
} from 'lucide-react'

interface WeatherGridProps {
  weather: WeatherData
  city: string
}

const weatherItems = [
  { key: 'temp', label: 'T_AMB', unit: '\u00B0C', icon: Thermometer, color: 'text-primary' },
  { key: 'pressure', label: 'P_ATM', unit: 'hPa', icon: Gauge, color: 'text-active-green' },
  { key: 'humidity', label: 'H_REL', unit: '%', icon: Droplets, color: 'text-intel-blue' },
  { key: 'windSpeed', label: 'V_WND', unit: 'm/s', icon: Wind, color: 'text-primary/70' },
  { key: 'visibility', label: 'VIS_R', unit: 'km', icon: Eye, color: 'text-active-green/80' },
  { key: 'aqi', label: 'AQI_X', unit: '', icon: Cloud, color: 'text-muted-foreground' },
  { key: 'uv', label: 'UV_IDX', unit: '', icon: Sun, color: 'text-hazard-orange' },
  { key: 'sunrise', label: 'SOL_RISE', unit: '', icon: Sun, color: 'text-hazard-orange/50' },
  { key: 'sunset', label: 'SOL_SET', unit: '', icon: Sunset, color: 'text-hazard-orange/50' },
  { key: 'localTime', label: 'T_LOC', unit: '', icon: Clock, color: 'text-active-green' },
] as const

export function WeatherGrid({ weather, city }: WeatherGridProps) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const getValue = (key: string) => {
    const val = weather[key as keyof WeatherData]
    if (key === 'visibility' && typeof val === 'number') return (val / 1000).toFixed(1)
    return val
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-border/20 border border-border/40">
      {weatherItems.map((item, idx) => {
        const Icon = item.icon
        const val = getValue(item.key)

        return (
          <div
            key={item.key}
            className={`glass p-4 transition-all duration-300 hover:bg-primary/5 group relative overflow-hidden ${mounted ? 'animate-mechanical-slide' : 'opacity-0'
              }`}
            style={{ animationDelay: `${idx * 0.04}s` }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="h-6 w-6 border border-border/50 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                <Icon className={`h-3 w-3 ${item.color}`} />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground/40 group-hover:text-primary/40 transition-colors">#{idx + 1}</span>
            </div>

            <div className="space-y-0.5">
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-foreground tabular-nums tracking-tighter">
                  {val}
                </span>
                {item.unit && <span className="text-[10px] font-mono font-bold text-muted-foreground/50 uppercase">{item.unit}</span>}
              </div>
              <div className="text-[9px] font-black tracking-[0.2em] text-muted-foreground group-hover:text-primary/70 transition-colors uppercase">
                {item.label}
              </div>
            </div>

            {/* Scientific Grid Detail */}
            <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-border/20 group-hover:border-primary/20" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-border/20 group-hover:border-primary/20" />
          </div>
        )
      })}
    </div>
  )
}
