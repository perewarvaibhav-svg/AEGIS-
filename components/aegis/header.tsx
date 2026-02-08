'use client'

import { useEffect, useState } from 'react'
import { StatusPulse } from './status-pulse'
import {
  Shield,
  MapPin,
  Clock,
  Hash,
  RotateCcw,
  Settings,
  ArrowLeft,
} from 'lucide-react'

interface HeaderProps {
  city: string
  lat: number
  lon: number
  role: string
  language?: string
  emergencyId: string
  locked: boolean
  onReset: () => void
  onBack?: () => void
  showBack?: boolean
}

export function Header({ city, lat, lon, role, language, emergencyId, locked, onReset, onBack, showBack = true }: HeaderProps) {
  const [time, setTime] = useState('')
  const [uptime, setUptime] = useState(0)

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('en-US', { hour12: false }))
      setUptime((prev) => prev + 1)
    }
    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [])

  const formatUptime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  return (
    <header className="glass sticky top-0 z-50 border-b border-border/40">
      <div className="flex items-center gap-6 px-4 py-2">
        {/* Back Button */}
        {showBack && locked && (
          <button
            type="button"
            onClick={onBack || (() => window.history.back())}
            className="flex items-center justify-center h-8 w-8 border border-border/50 bg-secondary/20 hover:bg-secondary/40 transition-all group"
            title="Go Back"
          >
            <ArrowLeft className="h-3 w-3 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
        )}

        {/* Logo & Versioning */}
        <div className="flex items-center gap-4">
          <div className="h-9 w-10 flex items-center justify-center relative">
            <img src="/logo.png" alt="AEGIS" className="h-7 w-auto relative z-10 brightness-110 contrast-125" />
            <div className="absolute inset-0 border border-primary/20 animate-technical-pulse" />
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black tracking-[0.3em] text-foreground uppercase italic leading-none">Aegis Sentinel</span>
              <span className="text-[9px] font-bold text-primary/70 border border-primary/20 px-1 bg-primary/5 uppercase tracking-widest leading-none py-0.5">Live-Ops</span>
            </div>
            <p className="text-[8px] text-muted-foreground font-mono tracking-[0.2em] uppercase mt-1">
              MISSION CONTROL • ST. OPS v4.0.1
            </p>
          </div>
        </div>

        {locked && <div className="divider-v h-8 hidden sm:block" />}

        {/* Status Uplink */}
        <div className="flex flex-col gap-0.5 hidden sm:flex">
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full ${locked ? 'bg-active-green animate-pulse' : 'bg-muted-foreground'}`} />
            <span className="text-[9px] font-black font-mono text-foreground tracking-widest uppercase">
              {locked ? 'Uplink: Synchronized' : 'Uplink: Standby'}
            </span>
          </div>
          <p className="text-[8px] text-muted-foreground font-mono uppercase tracking-tighter">
            Latency: 24ms • Crypto: GCM-256 • Lang: <span className="text-primary font-bold">{language || 'English'}</span>
          </p>
        </div>

        {/* Telemetry Display */}
        {locked && (
          <div className="flex items-center gap-6 animate-mechanical-slide">
            <div className="divider-v h-8" />
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <MapPin className="h-3 w-3 text-primary" />
                <span className="text-[10px] font-black text-foreground uppercase tracking-widest leading-none">{city}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[9px] text-muted-foreground uppercase leading-none">
                <span>Lat: <b className="text-primary/80">{lat.toFixed(6)}</b></span>
                <span>Lon: <b className="text-primary/80">{lon.toFixed(6)}</b></span>
              </div>
            </div>

            <div className="divider-v h-8 hidden lg:block" />
            <div className="flex flex-col gap-0.5 hidden lg:flex">
              <span className="text-[8px] font-bold text-muted-foreground uppercase tracking-widest">Authority Clearance:</span>
              <span className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">{role}</span>
            </div>
          </div>
        )}

        {/* Right Operations Hub */}
        <div className="ml-auto flex items-center gap-6">
          {locked && (
            <div className="flex flex-col items-end gap-0.5 hidden md:flex">
              <div className="flex items-center gap-1.5">
                <Hash className="h-2.5 w-2.5 text-primary" />
                <span className="text-[10px] font-mono font-black text-foreground">{emergencyId}</span>
              </div>
              <span className="text-[8px] text-muted-foreground/60 font-mono tracking-tighter uppercase">OPSEC ID: DELTA-7</span>
            </div>
          )}

          <div className="flex flex-col items-end gap-0.5">
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="text-[11px] font-mono font-black text-foreground tabular-nums tracking-widest">{time}</span>
            </div>
            {locked && (
              <span className="text-[8px] font-mono text-primary/70 uppercase">UPTIME: {formatUptime(uptime)}</span>
            )}
          </div>

          {locked && (
            <button
              type="button"
              onClick={onReset}
              className="flex flex-col items-center justify-center group h-10 px-3 border border-destructive/20 bg-destructive/5 hover:bg-destructive/10 transition-all"
              title="Terminate Mission & Purge Data"
            >
              <RotateCcw className="h-3 w-3 text-destructive group-hover:rotate-[-90deg] transition-transform" />
              <span className="text-[7px] font-black text-destructive mt-1 tracking-tighter uppercase whitespace-nowrap">MISSION RESET</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
