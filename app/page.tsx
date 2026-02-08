'use client'

import React from 'react'
import { useState, useCallback, useEffect } from 'react'
import useSWR from 'swr'
import type { WeatherData, SeismicData } from '@/lib/types'
import { DEFAULT_MISSION, generateEmergencyId, type MissionState } from '@/lib/mission-store'
import { computeRisks, generateForecast, checkCascades, calculateCasualtyProjections } from '@/lib/risk-engine'

import { Header } from '@/components/aegis/header'
import { Onboarding } from '@/components/aegis/onboarding'
import { WeatherGrid } from '@/components/aegis/weather-grid'
import { RiskTiles } from '@/components/aegis/risk-tiles'
import { ForecastCharts } from '@/components/aegis/forecast-charts'
import { ThreatMap } from '@/components/aegis/threat-map'
import { CascadeWarnings } from '@/components/aegis/cascade-warnings'
import { CasualtyProjections } from '@/components/aegis/casualty-projections'
import { AiChat } from '@/components/aegis/ai-chat'
import { HeroIntel } from '@/components/aegis/hero-intel'
import { AnimatedBackground } from '@/components/aegis/animated-background'
import {
  Activity,
  BarChart3,
  MessageSquare,
  Map,
  Layers,
  ChevronRight,
  Shield,
  Zap
} from 'lucide-react'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type TabId = 'hero' | 'overview' | 'forecast' | 'chat' | 'map' | 'cascade'

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'hero', label: 'Hero Intel', icon: Zap },
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'forecast', label: 'Forecast', icon: BarChart3 },
  { id: 'map', label: 'Threat Map', icon: Map },
  { id: 'cascade', label: 'Cascade', icon: Layers },
  { id: 'chat', label: 'Aegis-1', icon: MessageSquare },
]

export default function MissionControlPage() {
  const [mission, setMission] = useState<MissionState>(DEFAULT_MISSION)
  const [activeTab, setActiveTab] = useState<TabId>('hero')
  const [bootSequence, setBootSequence] = useState(false)
  const [bootProgress, setBootProgress] = useState(0)
  const [bootMessages, setBootMessages] = useState<string[]>([])

  const { data: weatherData } = useSWR<WeatherData>(
    mission.locked ? `/api/weather?lat=${mission.lat}&lon=${mission.lon}` : null,
    fetcher,
    { refreshInterval: 120000, revalidateOnFocus: false }
  )

  const { data: seismicData } = useSWR<SeismicData>(
    mission.locked ? `/api/seismic?lat=${mission.lat}&lon=${mission.lon}` : null,
    fetcher,
    { refreshInterval: 300000, revalidateOnFocus: false }
  )

  useEffect(() => {
    if (!mission.locked || !weatherData || !seismicData) return

    const fires = { count: Math.floor(Math.random() * 5), points: [], status: 'DEMO' as const }
    const risks = computeRisks(weatherData, seismicData, fires, mission.lat, mission.lon)
    const forecast = generateForecast(weatherData)
    const cascades = checkCascades(risks, weatherData, seismicData)
    const casualties = calculateCasualtyProjections(risks, mission.lat, mission.lon)

    setMission((prev) => ({
      ...prev,
      weather: weatherData,
      seismic: seismicData,
      fires,
      risks,
      forecast,
      cascades,
      casualties,
    }))
  }, [weatherData, seismicData, mission.locked, mission.lat, mission.lon])

  const handleLock = useCallback((data: { city: string; lat: number; lon: number; role: string; language: string }) => {
    setBootSequence(true)
    setBootProgress(0)
    setBootMessages([])

    const messages = [
      'Establishing Secure Uplink...',
      `Synchronizing for Sector: ${data.city.toUpperCase()}`,
      `Calibrating for Personnel: ${data.role.toUpperCase()}`,
      `Language Protocol: ${data.language.toUpperCase()}`,
      'Initializing Intelligence Core...',
      'Mapping Geospatial Risks...',
      'Mission Control Ready.'
    ]

    let idx = 0
    const timer = setInterval(() => {
      if (idx < messages.length) {
        setBootMessages((prev) => [...prev, messages[idx]])
        setBootProgress(((idx + 1) / messages.length) * 100)
        idx++
      } else {
        clearInterval(timer)

        // Trigger integrated computation
        fetch('/api/risk/compute', {
          method: 'POST',
          body: JSON.stringify({
            city: data.city,
            lat: data.lat,
            lon: data.lon,
            language: data.language
          })
        }).then(res => res.json())
          .then(result => {
            setMission({
              ...DEFAULT_MISSION,
              ...data,
              locked: true,
              emergencyId: generateEmergencyId(),
              weather: result.environmental_data.weather,
              seismic: result.environmental_data.seismic,
              risks: result.risks,
              cascades: result.cascades,
              last_risks: result.risks,
              last_cascades: result.cascades,
              last_damage: result.damage
            })
            setBootSequence(false)
          })
      }
    }, 280)
  }, [])

  const handleReset = useCallback(() => {
    setMission(DEFAULT_MISSION)
    setActiveTab('overview')
  }, [])

  // Back navigation handler
  const handleBack = useCallback(() => {
    const currentIndex = TABS.findIndex(tab => tab.id === activeTab)
    if (currentIndex > 0) {
      // Navigate to previous tab
      setActiveTab(TABS[currentIndex - 1].id)
    } else if (activeTab === 'overview') {
      // From overview, go back to onboarding
      handleReset()
    }
  }, [activeTab, handleReset])

  // Boot sequence screen
  if (bootSequence) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute inset-0 grid-bg animate-technical-pulse opacity-20" />
        <div className="absolute inset-0 grid-bg-sub opacity-10" />
        <AnimatedBackground />

        <div className="max-w-xl w-full space-y-8 animate-mechanical-slide relative z-10 px-8 py-12 glass border-t-2 border-primary/50">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12.5 flex items-center justify-center relative">
                  <img src="/logo.png" alt="AEGIS" className="h-8 w-auto relative z-10 brightness-125 contrast-125" />
                  <div className="absolute inset-0 border border-primary/10 animate-technical-pulse" />
                </div>
                <div>
                  <h1 className="text-xl font-black tracking-[0.3em] text-foreground uppercase italic leading-none">Aegis Sentinel</h1>
                  <p className="text-[10px] text-primary/70 font-mono tracking-widest mt-1">SATELLITE INTELLIGENCE NETWORK</p>
                </div>
              </div>
              <div className="text-[10px] font-mono text-muted-foreground text-right uppercase">
                Init-Seq: 0x4A6B<br />
                Kernel: Active
              </div>
            </div>

            <div className="h-px w-full bg-border/40" />

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                <span>System Initialization Progress</span>
                <span className="text-primary font-bold">{Math.round(bootProgress)}%</span>
              </div>
              <div className="h-[2px] w-full bg-secondary/30 relative overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300 ease-out shadow-[0_0_8px_hsl(var(--primary))]"
                  style={{ width: `${bootProgress}%` }}
                />
              </div>
            </div>

            <div className="bg-secondary/10 border border-border/50 p-4 h-48 overflow-y-auto font-mono text-[10px] space-y-1.5 custom-scrollbar">
              {bootMessages.map((msg, idx) => (
                <div
                  key={`boot-${idx}`}
                  className="flex items-start gap-3 opacity-0 animate-mechanical-slide"
                  style={{ animationDelay: `${idx * 0.05}s` }}
                >
                  <span className="text-primary/40">[{idx.toString().padStart(2, '0')}]</span>
                  <span className={idx === bootMessages.length - 1 ? 'text-primary' : 'text-muted-foreground/80'}>
                    {msg?.toUpperCase() || ''}
                  </span>
                </div>
              ))}
              {bootProgress < 100 && (
                <div className="flex items-center gap-2 pl-9">
                  <span className="h-2 w-1 bg-primary/70 animate-typing-cursor" />
                  <span className="text-[8px] text-primary/40 uppercase tracking-tighter">Running Background Tasks...</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center text-[9px] font-mono text-muted-foreground/40 uppercase tracking-widest">
            <span>Auth: RSA-4096 / AES-256</span>
            <span>OS: AegisKernel-v4.0.1</span>
          </div>
        </div>
      </div>
    )
  }

  // Onboarding screen
  if (!mission.locked) {
    return (
      <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="absolute inset-0 grid-bg-sub opacity-10" />
        <AnimatedBackground />
        <Header city="" lat={0} lon={0} role="" emergencyId="" locked={false} onReset={handleReset} />
        <main className="flex-1 flex items-center justify-center p-4 relative z-10">
          <Onboarding onLock={handleLock} />
        </main>
      </div>
    )
  }

  // Main dashboard
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden selection:bg-primary/30 selection:text-foreground">
      <div className="absolute inset-0 grid-bg opacity-10" />
      <div className="absolute inset-0 grid-bg-sub opacity-5" />

      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed top-0 left-0 w-full h-full object-cover z-0 opacity-20 grayscale"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          city={mission.city}
          lat={mission.lat}
          lon={mission.lon}
          role={mission.role}
          language={mission.language}
          emergencyId={mission.emergencyId}
          locked={mission.locked}
          onReset={handleReset}
          onBack={handleBack}
        />

        {/* Tab navigation - Scientific Layout */}
        <nav className="sticky top-[52px] z-40 glass border-b border-border/40 overflow-x-auto bg-background/50">
          <div className="flex items-center gap-0 px-4 py-0 min-w-max h-10">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-full flex items-center gap-2.5 px-6 group transition-all duration-300 ${isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  <Icon className={`h-3.5 w-3.5 transition-transform group-hover:scale-110 ${isActive ? 'text-primary' : 'opacity-60'}`} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">{tab.label}</span>

                  {isActive && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary shadow-[0_-2px_8px_hsl(var(--primary))]" />
                  )}
                  <div className="divider-v h-4 absolute right-0 opacity-30 group-last:hidden" />
                </button>
              )
            })}
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 p-6 space-y-6 relative z-10 max-w-[1600px] mx-auto w-full">
          {!mission.weather ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-8 animate-mechanical-slide">
              <div className="h-20 w-20 border border-primary/20 flex items-center justify-center relative">
                <Activity className="h-8 w-8 text-primary animate-pulse" />
                <div className="absolute inset-0 border border-primary/10 animate-technical-pulse" />
                <div className="absolute -inset-2 border-b border-r border-primary/30" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-xs font-black text-foreground uppercase tracking-[0.4em]">Establishing Satellite Synchrony</p>
                <p className="text-[10px] text-muted-foreground font-mono uppercase tracking-widest">Awaiting Telemetry Downlink from Aegis-Hub</p>
              </div>
              <div className="h-[2px] w-64 bg-secondary/20 relative overflow-hidden">
                <div className="h-full bg-primary/40 animate-shimmer w-full" />
              </div>
            </div>
          ) : (
            <div className="animate-mechanical-slide">
              {/* HERO INTEL TAB */}
              {activeTab === 'hero' && (
                <HeroIntel mission={mission} />
              )}

              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 gap-6">
                  <div className="border-l-2 border-primary/30 pl-4">
                    <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">Operational Status Overview</h3>
                    <WeatherGrid weather={mission.weather} city={mission.city} />
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em] flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-primary rounded-full animate-pulse" />
                        Risk Matrix Indices
                      </h3>
                      <RiskTiles risks={mission.risks} />
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-black text-hazard-orange uppercase tracking-[0.3em] flex items-center gap-2">
                        <span className="h-1.5 w-1.5 bg-hazard-orange rounded-full animate-pulse" />
                        Cascading Threat Analysis
                      </h3>
                      <CascadeWarnings warnings={mission.cascades} />
                    </div>
                  </div>
                </div>
              )}

              {/* FORECAST TAB */}
              {activeTab === 'forecast' && (
                <div className="border-l-2 border-primary/30 pl-4 space-y-6">
                  <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.3em]">Predictive Temporal Modeling</h3>
                  <ForecastCharts forecast={mission.forecast} risks={mission.risks} />
                </div>
              )}

              {/* MAP TAB */}
              {activeTab === 'map' && (
                <div className="h-[calc(100vh-220px)] border border-border/40 relative">
                  <div className="absolute top-4 left-4 z-20 glass p-3 border-l-2 border-primary/50">
                    <p className="text-[9px] font-black text-foreground uppercase tracking-widest">Geospatial Intelligence Map</p>
                    <p className="text-[7px] text-muted-foreground font-mono mt-1 uppercase">Relief: Active • Layers: 12</p>
                  </div>
                  <ThreatMap
                    lat={mission.lat}
                    lon={mission.lon}
                    risks={mission.risks}
                    seismic={mission.seismic}
                    fires={mission.fires}
                  />
                </div>
              )}

              {/* CASCADE TAB */}
              {activeTab === 'cascade' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-[10px] font-black text-hazard-orange uppercase tracking-[0.3em]">Cascade Chain Vulnerabilities</h3>
                    <CascadeWarnings warnings={mission.cascades} />
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-black text-destructive uppercase tracking-[0.3em]">Casualty & Resource Projections</h3>
                    {mission.casualties && <CasualtyProjections data={mission.casualties} />}
                  </div>
                </div>
              )}

              {/* AEGIS-1 TAB */}
              {activeTab === 'chat' && (
                <div className="h-[calc(100vh-160px)] border border-border/40">
                  <AiChat mission={mission} />
                </div>
              )}
            </div>
          )}
        </main>

        {/* Tactical Footer */}
        <footer className="glass border-t border-border/40 py-2 px-6 flex items-center justify-between">
          <div className="flex items-center gap-6 text-[8px] font-mono font-bold text-muted-foreground/50 uppercase tracking-[0.1em]">
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 bg-primary/40 rounded-full" />
              <span>AEGIS CORE: OPERATIONAL</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1 w-1 bg-primary/40 rounded-full" />
              <span>HEURISTICS ENGINE: STABLE</span>
            </div>
            <span>ST. PROTOCOL: DELTA-SEC</span>
          </div>
          <div className="text-[8px] font-mono text-muted-foreground/40 uppercase tracking-widest">
            {mission.weather?.status === 'LIVE' ? 'INTEL SOURCE: SATELLITE 12-A' : 'INTEL SOURCE: SYSTEM CACHE'} |
            TERMINAL: AEGIS-7-SYNC
          </div>
        </footer>
      </div>
    </div>
  )
}
