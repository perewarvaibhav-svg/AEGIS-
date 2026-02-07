'use client'

import { useState, useCallback } from 'react'
import { AlertTriangle, Phone, Copy, CheckCheck, X, Radio } from 'lucide-react'
import type { MissionState } from '@/lib/mission-store'

interface PanicButtonProps {
  mission: MissionState
}

export function PanicButton({ mission }: PanicButtonProps) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const sosMessage = useCallback(() => {
    const topRisks = mission.risks
      .filter((r) => r.score > 30)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((r) => `${r.type}(${r.score}%)`)
      .join(', ')

    return `SOS - EMERGENCY
ID: ${mission.emergencyId}
Location: ${mission.city}
Coords: ${mission.lat.toFixed(4)}, ${mission.lon.toFixed(4)}
Threats: ${topRisks || 'None above threshold'}
Time: ${new Date().toLocaleTimeString()}
Weather: ${mission.weather?.temp ?? '?'}C, Wind: ${mission.weather?.windSpeed ?? '?'}m/s
-- Aegis Sentinel`
  }, [mission])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = sosMessage()
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-2xl shadow-red-900/50 transition-all hover:scale-110 active:scale-95 group"
        title="Quick SOS"
      >
        <AlertTriangle className="h-6 w-6 text-white" />
        <span className="absolute inset-0 rounded-full border-2 border-red-400/50 animate-pulse-ring" />
      </button>
    )
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-float-up">
      <div className="glass rounded-2xl w-72 overflow-hidden border border-red-500/30 shadow-2xl shadow-red-900/30">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-red-500/10 border-b border-red-500/20">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-red-400 animate-pulse" />
            <span className="text-xs font-bold text-red-400 tracking-wider">QUICK SOS</span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="h-6 w-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* SOS Message Preview */}
        <div className="p-3">
          <pre className="text-[10px] font-mono text-foreground/70 whitespace-pre-wrap bg-secondary/30 rounded-lg p-3 max-h-32 overflow-y-auto">
            {sosMessage()}
          </pre>
        </div>

        {/* Actions */}
        <div className="px-3 pb-3 flex gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium text-foreground/80 transition-colors"
          >
            {copied ? <CheckCheck className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              const msg = encodeURIComponent(sosMessage())
              window.open(`https://wa.me/?text=${msg}`, '_blank')
            }}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-colors"
          >
            <Phone className="h-3 w-3" />
            Share SOS
          </button>
        </div>
      </div>
    </div>
  )
}
