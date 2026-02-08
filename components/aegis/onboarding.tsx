'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROLE_OPTIONS } from '@/lib/types'
import { MapPin, Shield, Navigation, Lock, ChevronDown, Languages } from 'lucide-react'
import { PrivacyShield } from './privacy-shield'
import { LANGUAGES } from '@/lib/languages'

interface OnboardingProps {
  onLock: (data: { city: string; lat: number; lon: number; role: string; language: string }) => void
}

export function Onboarding({ onLock }: OnboardingProps) {
  const [city, setCity] = useState('')
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [role, setRole] = useState('General User')
  const [language, setLanguage] = useState('English')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [step, setStep] = useState<'privacy' | 'location'>('privacy')

  const handleGPS = () => {
    if (!navigator.geolocation) {
      setErrors(['Geolocation is not supported by this browser.'])
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const newLat = +pos.coords.latitude.toFixed(6)
        const newLon = +pos.coords.longitude.toFixed(6)
        setLat(String(newLat))
        setLon(String(newLon))

        // Reverse geocode
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${newLat}&lon=${newLon}`
          )
          if (res.ok) {
            const data = await res.json()
            const name =
              data.address?.city || data.address?.town || data.address?.village || data.address?.county || ''
            const state = data.address?.state || data.address?.country || ''
            setCity(name ? `${name}, ${state}` : `Location ${newLat}, ${newLon}`)
          }
        } catch {
          setCity(`Location ${newLat}, ${newLon}`)
        }
        setGpsLoading(false)
      },
      () => {
        setErrors(['GPS access denied. Please enter coordinates manually.'])
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleSubmit = () => {
    const newErrors: string[] = []
    if (!city.trim()) newErrors.push('City name is required')
    const parsedLat = Number.parseFloat(lat)
    const parsedLon = Number.parseFloat(lon)
    if (Number.isNaN(parsedLat) || Math.abs(parsedLat) > 90) newErrors.push('Valid latitude required (-90 to 90)')
    if (Number.isNaN(parsedLon) || Math.abs(parsedLon) > 180) newErrors.push('Valid longitude required (-180 to 180)')
    if (parsedLat === 0 && parsedLon === 0) newErrors.push('Please provide valid coordinates')

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    onLock({ city: city.trim(), lat: parsedLat, lon: parsedLon, role, language })
  }

  if (step === 'privacy') {
    return (
      <div className="animate-mechanical-slide max-w-2xl mx-auto px-4 py-12">
        <div className="glass overflow-hidden border-t-2 border-t-primary/50">
          <div className="p-8 space-y-8">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-foreground uppercase italic flex items-center gap-2">
                  <img src="/logo.png" alt="AEGIS" className="h-6 w-auto brightness-125 contrast-125" />
                  Data Privacy Protocol
                </h2>
                <p className="text-[10px] font-mono text-primary/70 mt-1 uppercase tracking-widest animate-technical-pulse">
                  System: Aegis-1-Sentinel • Operational Security Level: 5
                </p>
              </div>
              <div className="text-[10px] font-mono text-muted-foreground text-right">
                ID: AEGIS-AUTH-X19<br />
                STATUS: WAITING_CONSENT
              </div>
            </div>

            <PrivacyShield />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-primary">
                  <span className="h-1 w-1 bg-primary rounded-full" />
                  Data Processing Rules
                </div>
                <ul className="space-y-3 text-[11px] leading-relaxed text-muted-foreground font-medium">
                  <li><span className="text-foreground">SATELLITE SYNC</span>: Location telemetry is processed locally. Zero cloud persistence.</li>
                  <li><span className="text-foreground">AUTHORITY TAILORING</span>: Profile logic scales situational analysis based on credentials.</li>
                  <li><span className="text-foreground">EPHEMERAL LOGS</span>: Mission history purges upon session termination.</li>
                </ul>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-destructive">
                  <span className="h-1 w-1 bg-destructive rounded-full" />
                  Security Constraints
                </div>
                <ul className="space-y-3 text-[11px] leading-relaxed text-muted-foreground font-medium">
                  <li>Direct localized telemetry only.</li>
                  <li>Internal firewall encryption active.</li>
                  <li>End-to-end sandbox mission environment.</li>
                </ul>
              </div>
            </div>

            <div className="divider-h" />

            <div className="flex items-center justify-between gap-4">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className={`h-4 w-4 border flex items-center justify-center transition-colors ${privacyAccepted ? 'bg-primary border-primary' : 'border-border group-hover:border-primary/50'}`}>
                  {privacyAccepted && <div className="h-1.5 w-1.5 bg-background" />}
                  <input
                    type="checkbox"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="hidden"
                  />
                </div>
                <span className="text-[11px] text-muted-foreground uppercase tracking-wider font-bold group-hover:text-primary/70 transition-colors">
                  I accept the tactical data processing protocols
                </span>
              </label>

              <Button
                onClick={() => setStep('location')}
                disabled={!privacyAccepted}
                variant="outline"
                className="px-8 h-10 text-[10px] font-bold tracking-[0.2em] uppercase rounded-none border-primary/30 hover:bg-primary/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                INITIALIZE COMMAND
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-mechanical-slide max-w-2xl mx-auto px-4 py-12">
      <div className="glass overflow-hidden border-t-2 border-t-primary/50 p-8 space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground uppercase italic flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Telemetry Calibration
            </h2>
            <p className="text-[10px] font-mono text-primary/70 mt-1 uppercase tracking-widest">
              Aegis Sentinel Geodata-Sync • Internal Comms: Active
            </p>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground text-right uppercase">
            Phase: 02 / Synchronization<br />
            Mode: Manual Override Available
          </div>
        </div>

        {/* GPS Sync */}
        <button
          type="button"
          onClick={handleGPS}
          disabled={gpsLoading}
          className="w-full glass-blue border border-primary/20 p-4 flex items-center gap-5 transition-all hover:bg-primary/5 cursor-pointer disabled:opacity-50"
        >
          <div className="h-10 w-10 flex items-center justify-center border border-primary/30 relative">
            <Navigation className={`h-4 w-4 text-primary ${gpsLoading ? 'animate-spin' : ''}`} />
            <div className="absolute inset-0 border border-primary/10 animate-technical-pulse" />
          </div>
          <div className="text-left flex-1">
            <p className="text-xs font-bold text-foreground uppercase tracking-widest">
              {gpsLoading ? 'Establishing Uplink...' : 'Establish Satellite Uplink'}
            </p>
            <p className="text-[10px] text-muted-foreground uppercase opacity-70">Detect device coordinates (GPS)</p>
          </div>
        </button>

        <div className="divider-h" />

        {/* Manual inputs */}
        <div className="grid grid-cols-2 gap-y-6 gap-x-8">
          <div className="col-span-2 space-y-2">
            <Label className="text-[10px] text-primary/80 font-bold uppercase tracking-widest pl-1">Target Sector Name</Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="E.G. SAN FRANCISCO COMMAND"
              className="bg-secondary/20 border-border/80 h-10 rounded-none text-xs uppercase tracking-wider font-medium placeholder:opacity-30"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] text-primary/80 font-bold uppercase tracking-widest pl-1">Latitude (Y-AXIS)</Label>
            <Input
              type="number"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="0.000000"
              step="any"
              className="bg-secondary/20 border-border/80 h-10 rounded-none font-mono text-xs"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] text-primary/80 font-bold uppercase tracking-widest pl-1">Longitude (X-AXIS)</Label>
            <Input
              type="number"
              value={lon}
              onChange={(e) => setLon(e.target.value)}
              placeholder="0.000000"
              step="any"
              className="bg-secondary/20 border-border/80 h-10 rounded-none font-mono text-xs"
            />
          </div>
        </div>

        {/* Role selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-[10px] text-primary/80 font-bold uppercase tracking-widest pl-1">Authority Clearance Level</Label>
            <div className="relative">
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full h-10 bg-secondary/20 border border-border/80 px-3 text-[11px] font-bold text-foreground/80 appearance-none cursor-pointer focus:outline-none focus:border-primary/50 uppercase tracking-widest"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r} className="bg-background text-foreground">
                    {r}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] text-primary/80 font-bold uppercase tracking-widest pl-1">Mission Intelligence Language</Label>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-10 bg-secondary/20 border border-border/80 px-3 text-[11px] font-bold text-foreground/80 appearance-none cursor-pointer focus:outline-none focus:border-primary/50 uppercase tracking-widest"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name} className="bg-background text-foreground">
                    {l.name}
                  </option>
                ))}
              </select>
              <Languages className="absolute right-3 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground pointer-events-none opacity-50" />
            </div>
          </div>
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="p-3 border border-destructive/20 bg-destructive/5 space-y-1">
            <div className="text-[9px] font-bold text-destructive uppercase tracking-widest mb-1">Critical Input Errors Detected</div>
            {errors.map((err) => (
              <p key={err} className="text-[10px] font-medium text-destructive/90 flex items-center gap-2">
                <span className="h-1 w-1 bg-destructive rounded-full" />
                {err}
              </p>
            ))}
          </div>
        )}

        <Button
          onClick={handleSubmit}
          variant="outline"
          className="w-full h-11 text-[11px] font-bold tracking-[0.3em] uppercase rounded-none border-primary/30 hover:bg-primary/10 gap-3 border-t-2"
        >
          <Lock className="h-3 w-3 text-primary" />
          Establish Mission Cache
        </Button>
      </div>
    </div>
  )
}
