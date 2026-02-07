'use client'

import { useState, useEffect } from 'react'
import { WifiOff, Wifi, AlertTriangle, RefreshCw, Shield, Radio } from 'lucide-react'
import type { RiskScore } from '@/lib/types'

interface OfflineBannerProps {
  risks: RiskScore[]
  role: string
  city: string
}

const OFFLINE_SAFETY_TIPS: Record<string, string[]> = {
  default: [
    'Stay in a structurally sound building away from windows.',
    'Keep emergency supplies within reach: water, food, flashlight, first-aid kit.',
    'Charge all communication devices while power is available.',
    'Tune to local AM/FM radio for emergency broadcasts.',
    'Do not travel unless absolutely necessary.',
    'Inform someone of your location and status.',
    'Keep identification documents in a waterproof container.',
    'Conserve phone battery -- disable non-essential apps.',
  ],
  'Emergency Responder': [
    'Maintain communication protocols via radio backup.',
    'Brief all team members on last known threat levels.',
    'Secure medical supplies and verify inventory.',
    'Establish a manual check-in schedule every 30 minutes.',
  ],
  'Healthcare Worker': [
    'Switch to manual patient tracking systems.',
    'Verify backup generator fuel levels.',
    'Prepare triage areas for incoming casualties.',
    'Ensure medication cold-chain is maintained.',
  ],
  'Parent with Children': [
    'Keep children close and explain the situation calmly.',
    'Pack comfort items and snacks for children.',
    'Establish a family meeting point in case of separation.',
    'Keep a written list of emergency contacts.',
  ],
}

export function OfflineBanner({ risks, role, city }: OfflineBannerProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [showDetails, setShowDetails] = useState(false)
  const [lastSync, setLastSync] = useState<Date>(new Date())

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setLastSync(new Date())
    }
    const handleOffline = () => setIsOnline(false)

    setIsOnline(navigator.onLine)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const tips = [
    ...(OFFLINE_SAFETY_TIPS[role] || []),
    ...OFFLINE_SAFETY_TIPS.default,
  ]

  const topRisks = [...risks].sort((a, b) => b.score - a.score).slice(0, 3)
  const timeSinceSync = Math.round((Date.now() - lastSync.getTime()) / 60000)

  // Always show connectivity status
  return (
    <div className="space-y-2">
      {/* Status bar */}
      <div
        className={`glass rounded-xl px-3 py-2 flex items-center justify-between transition-all duration-300 ${
          isOnline ? 'border-emerald-500/20' : 'border-red-500/30 bg-red-500/5'
        }`}
      >
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Wifi className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-red-400 animate-pulse" />
          )}
          <span className={`text-[11px] font-medium ${isOnline ? 'text-emerald-400' : 'text-red-400'}`}>
            {isOnline ? 'Connected -- Live Data' : 'OFFLINE MODE -- Cached Data'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-mono text-muted-foreground">
            {isOnline ? 'LIVE' : `LAST SYNC: ${timeSinceSync}m ago`}
          </span>
          {!isOnline && (
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="text-[10px] text-primary hover:underline"
            >
              {showDetails ? 'Hide' : 'Safety Tips'}
            </button>
          )}
        </div>
      </div>

      {/* Offline details panel */}
      {!isOnline && showDetails && (
        <div className="glass rounded-2xl p-4 space-y-4 animate-float-up border-red-500/20 bg-red-500/3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            <h3 className="text-sm font-semibold text-red-400">
              Offline Emergency Mode
            </h3>
          </div>

          {/* Last known risks */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
              Last Known Threats ({city})
            </p>
            <div className="flex gap-2">
              {topRisks.map((r) => (
                <div
                  key={r.type}
                  className="glass rounded-lg p-2 text-center flex-1"
                  style={{ borderColor: `${r.color}40` }}
                >
                  <div className="text-[9px] text-muted-foreground">{r.type}</div>
                  <div className="text-lg font-bold" style={{ color: r.color }}>{r.score}%</div>
                </div>
              ))}
            </div>
          </div>

          {/* Safety tips */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Shield className="h-3.5 w-3.5 text-primary" />
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                Offline Safety Protocols ({role})
              </p>
            </div>
            {tips.slice(0, 8).map((tip, idx) => (
              <div key={`offline-tip-${idx}`} className="flex items-start gap-2 pl-1">
                <span className="text-[9px] font-mono text-primary/60 mt-0.5 flex-shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-[11px] text-foreground/80 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>

          {/* Emergency radio info */}
          <div className="glass-emerald rounded-xl p-3 flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary flex-shrink-0" />
            <p className="text-[11px] text-foreground/80">
              Tune to local AM/FM emergency broadcasts for updates. Keep your device on power-save mode.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
