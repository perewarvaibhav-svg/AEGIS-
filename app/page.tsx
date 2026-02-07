'use client'

import React from 'react'
import { useState, useCallback, useEffect } from 'react'
import useSWR from 'swr'
import type { WeatherData, SeismicData, RiskScore } from '@/lib/types'
import { DEFAULT_MISSION, generateEmergencyId, type MissionState } from '@/lib/mission-store'
import { computeRisks, generateForecast, checkCascades, calculateCasualtyProjections } from '@/lib/risk-engine'
import { translate } from '@/lib/translations'

// Core components
import { Header } from '@/components/aegis/header'
import { Onboarding } from '@/components/aegis/onboarding'
import { WeatherGrid } from '@/components/aegis/weather-grid'
import { RiskTiles } from '@/components/aegis/risk-tiles'
import { ForecastCharts } from '@/components/aegis/forecast-charts'
import { ThreatMap } from '@/components/aegis/threat-map'
import { CascadeWarnings } from '@/components/aegis/cascade-warnings'
import { CasualtyProjections } from '@/components/aegis/casualty-projections'
import { AiChat } from '@/components/aegis/ai-chat'
import { AnimatedBackground } from '@/components/aegis/animated-background'
import { LanguageSelector } from '@/components/aegis/language-selector'
import { PdfExport } from '@/components/aegis/pdf-export'
import { RiskDetailPanel } from '@/components/aegis/risk-detail-panel'
import { CommunityAid } from '@/components/aegis/community-aid'
import { HistoricalTimeline } from '@/components/aegis/historical-timeline'
import { FamilyTracker } from '@/components/aegis/family-tracker'
import { SupplyCalculator } from '@/components/aegis/supply-calculator'
import { PanicButton } from '@/components/aegis/panic-button'

// NEW Feature components (12 Features)
import { TopThreatPanel } from '@/components/aegis/top-threat-panel'
import { DisasterKnowledge } from '@/components/aegis/disaster-knowledge'
import { RiskTimeline } from '@/components/aegis/risk-timeline'
import { RiskEscalation } from '@/components/aegis/risk-escalation'
import { LocationSensitivity } from '@/components/aegis/location-sensitivity'
import { SafetyChecklist } from '@/components/aegis/safety-checklist'
import { OfflineBanner } from '@/components/aegis/offline-banner'
import { ViewToggle, type ViewMode } from '@/components/aegis/view-toggle'

import {
  Activity,
  BarChart3,
  MessageSquare,
  Map,
  Layers,
  ChevronRight,
  Shield,
  Users,
  Clock,
  Package,
  Heart,
  ListChecks,
  MapPin,
  TrendingUp,
} from 'lucide-react'

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type TabId = 'overview' | 'forecast' | 'chat' | 'map' | 'cascade' | 'community' | 'family' | 'history' | 'supplies' | 'checklist' | 'location' | 'escalation'

const ALL_TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }>; adminOnly?: boolean }[] = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'forecast', label: 'Forecast', icon: BarChart3 },
  { id: 'map', label: 'Threat Map', icon: Map },
  { id: 'cascade', label: 'Cascade', icon: Layers },
  { id: 'checklist', label: 'Checklist', icon: ListChecks },
  { id: 'escalation', label: 'Escalation', icon: TrendingUp, adminOnly: true },
  { id: 'location', label: 'Location', icon: MapPin, adminOnly: true },
  { id: 'community', label: 'Community', icon: Heart },
  { id: 'family', label: 'Family', icon: Users },
  { id: 'history', label: 'History', icon: Clock, adminOnly: true },
  { id: 'supplies', label: 'Supplies', icon: Package },
  { id: 'chat', label: 'Aegis-1', icon: MessageSquare },
]

export default function MissionControlPage() {
  const [mission, setMission] = useState<MissionState>(DEFAULT_MISSION)
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [bootSequence, setBootSequence] = useState(false)
  const [bootProgress, setBootProgress] = useState(0)
  const [bootMessages, setBootMessages] = useState<string[]>([])
  const [lang, setLang] = useState('en')
  const [selectedRisk, setSelectedRisk] = useState<RiskScore | null>(null)
  const [knowledgeRisk, setKnowledgeRisk] = useState<RiskScore | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('citizen')

  // Filter tabs based on view mode
  const TABS = viewMode === 'admin'
    ? ALL_TABS
    : ALL_TABS.filter((t) => !t.adminOnly)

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

  const handleLock = useCallback((data: { city: string; lat: number; lon: number; role: string }) => {
    setBootSequence(true)
    setBootProgress(0)
    setBootMessages([])

    const messages = [
      'Initializing Aegis Sentinel v4.0...',
      'Establishing satellite uplink...',
      'Syncing weather telemetry array...',
      'Calibrating seismic sensors...',
      'Loading ML risk prediction models...',
      'Scanning fire detection satellites...',
      'Building cascade threat chains...',
      'Generating tactical forecast models...',
      'Computing casualty projections...',
      'Loading community aid network...',
      'Initializing LLaMA AI core...',
      'Building location sensitivity profile...',
      'Generating safety checklists...',
      'Aegis-1 AI advisor online.',
      'Mission control ready.',
    ]

    let idx = 0
    const timer = setInterval(() => {
      if (idx < messages.length) {
        setBootMessages((prev) => [...prev, messages[idx]])
        setBootProgress(((idx + 1) / messages.length) * 100)
        idx++
      } else {
        clearInterval(timer)
        setTimeout(() => {
          setMission({
            ...DEFAULT_MISSION,
            ...data,
            locked: true,
            emergencyId: generateEmergencyId(),
          })
          setBootSequence(false)
        }, 400)
      }
    }, 220)
  }, [])

  const handleReset = useCallback(() => {
    setMission(DEFAULT_MISSION)
    setActiveTab('overview')
  }, [])

  const handleBack = useCallback(() => {
    const currentIndex = TABS.findIndex(tab => tab.id === activeTab)
    if (currentIndex > 0) {
      setActiveTab(TABS[currentIndex - 1].id)
    } else if (activeTab === 'overview') {
      handleReset()
    }
  }, [activeTab, handleReset, TABS])

  // Boot sequence screen
  if (bootSequence) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
        <AnimatedBackground />
        <div className="max-w-lg w-full space-y-6 animate-float-up relative z-10">
          <div className="text-center space-y-2">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/15 flex items-center justify-center animate-pulse-glow">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-lg font-bold tracking-[0.3em] text-primary uppercase">Aegis Sentinel</h1>
            <p className="text-xs text-muted-foreground font-mono">MISSION CONTROL INITIALIZATION</p>
          </div>

          <div className="h-1 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300 ease-out"
              style={{ width: `${bootProgress}%` }}
            />
          </div>

          <div className="glass rounded-xl p-4 max-h-60 overflow-y-auto space-y-1">
            {bootMessages.map((msg, idx) => (
              <div
                key={`boot-${idx}`}
                className="flex items-center gap-2 text-xs font-mono animate-slide-in-left"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <ChevronRight className="h-3 w-3 text-primary flex-shrink-0" />
                <span className={idx === bootMessages.length - 1 ? 'text-primary' : 'text-muted-foreground'}>
                  {msg}
                </span>
              </div>
            ))}
            {bootProgress < 100 && (
              <span className="inline-block w-1.5 h-3.5 bg-primary/70 animate-typing-cursor ml-5" />
            )}
          </div>

          <p className="text-center text-[10px] text-muted-foreground font-mono">
            {Math.round(bootProgress)}% COMPLETE
          </p>
        </div>
      </div>
    )
  }

  // Onboarding screen
  if (!mission.locked) {
    return (
      <div className="min-h-screen bg-background flex flex-col relative">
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
    <div className="min-h-screen bg-background flex flex-col relative">
      {/* Background Video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="fixed top-0 left-0 w-full h-full object-cover z-0"
      >
        <source src="/background.mp4" type="video/mp4" />
      </video>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          city={mission.city}
          lat={mission.lat}
          lon={mission.lon}
          role={mission.role}
          emergencyId={mission.emergencyId}
          locked={mission.locked}
          onReset={handleReset}
          onBack={handleBack}
        />

        {/* Tab navigation with language selector, view toggle, and export */}
        <nav className="sticky top-[49px] z-40 glass border-b border-border/20">
          <div className="flex items-center justify-between px-3 py-1.5">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0 no-scrollbar">
              {TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all duration-200 flex-shrink-0 ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {translate(tab.label, lang)}
                    {tab.id === 'chat' && (
                      <span className="text-[8px] px-1 py-0 rounded bg-primary/20 text-primary font-mono ml-0.5">
                        AI
                      </span>
                    )}
                    {tab.adminOnly && viewMode === 'admin' && (
                      <span className="text-[7px] px-1 py-0 rounded bg-orange-500/20 text-orange-400 font-mono ml-0.5">
                        ADM
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 ml-2">
              <ViewToggle mode={viewMode} onToggle={setViewMode} />
              <PdfExport mission={mission} lang={lang} />
              <LanguageSelector currentLang={lang} onChangeLang={setLang} />
            </div>
          </div>
        </nav>

        {/* Offline connectivity banner */}
        {mission.weather && (
          <div className="px-4 pt-3">
            <OfflineBanner
              risks={mission.risks}
              role={mission.role}
              city={mission.city}
            />
          </div>
        )}

        {/* Content */}
        <main className="flex-1 p-4 space-y-4 relative z-10">
          {!mission.weather ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center space-y-4 animate-float-up">
                <div className="h-12 w-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                  <Activity className="h-6 w-6 text-primary animate-pulse" />
                </div>
                <p className="text-sm text-muted-foreground font-mono">{translate('Syncing satellite telemetry...', lang)}</p>
                <div className="h-1 w-48 mx-auto rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-primary rounded-full animate-shimmer" style={{ width: '60%' }} />
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-4 animate-float-up">
                  {/* Feature 4: Top Priority Threat Panel */}
                  <TopThreatPanel
                    risks={mission.risks}
                    weather={mission.weather}
                    onViewDetails={setSelectedRisk}
                  />
                  <WeatherGrid weather={mission.weather} city={mission.city} />
                  {/* Feature 6: Severity Badges (built into RiskTiles) */}
                  {/* Feature 10: Disaster Knowledge Pop-ups (via Learn More) */}
                  <RiskTiles
                    risks={mission.risks}
                    onSelectRisk={setSelectedRisk}
                    onLearnMore={setKnowledgeRisk}
                  />
                  {/* Feature 5: 72-Hour Risk Timeline */}
                  <RiskTimeline risks={mission.risks} />
                  <CascadeWarnings warnings={mission.cascades} />
                  {/* Admin-only: Casualty projections in overview */}
                  {viewMode === 'admin' && mission.casualties && (
                    <CasualtyProjections data={mission.casualties} />
                  )}
                </div>
              )}

              {/* FORECAST TAB */}
              {activeTab === 'forecast' && (
                <ForecastCharts forecast={mission.forecast} risks={mission.risks} />
              )}

              {/* MAP TAB */}
              {activeTab === 'map' && (
                <div className="animate-float-up">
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
                <div className="space-y-4 animate-float-up">
                  <CascadeWarnings warnings={mission.cascades} />
                  {mission.casualties && <CasualtyProjections data={mission.casualties} />}
                </div>
              )}

              {/* SAFETY CHECKLIST TAB (Feature 8) */}
              {activeTab === 'checklist' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <SafetyChecklist risks={mission.risks} role={mission.role} />
                </div>
              )}

              {/* RISK ESCALATION TAB (Feature 9 - Admin only) */}
              {activeTab === 'escalation' && mission.weather && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <RiskEscalation risks={mission.risks} weather={mission.weather} />
                </div>
              )}

              {/* LOCATION SENSITIVITY TAB (Feature 7 - Admin only) */}
              {activeTab === 'location' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <LocationSensitivity lat={mission.lat} lon={mission.lon} />
                </div>
              )}

              {/* COMMUNITY AID TAB */}
              {activeTab === 'community' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <CommunityAid lat={mission.lat} lon={mission.lon} lang={lang} />
                </div>
              )}

              {/* FAMILY TRACKER TAB */}
              {activeTab === 'family' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <FamilyTracker city={mission.city} lang={lang} />
                </div>
              )}

              {/* HISTORICAL TIMELINE TAB (Admin only) */}
              {activeTab === 'history' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <HistoricalTimeline lat={mission.lat} lon={mission.lon} lang={lang} />
                </div>
              )}

              {/* SUPPLY CALCULATOR TAB */}
              {activeTab === 'supplies' && (
                <div className="animate-float-up max-w-2xl mx-auto">
                  <SupplyCalculator risks={mission.risks} lang={lang} />
                </div>
              )}

              {/* AEGIS-1 CHAT TAB (LLaMA-powered) */}
              {activeTab === 'chat' && (
                <div className="h-[calc(100vh-140px)]">
                  <AiChat mission={mission} />
                </div>
              )}
            </>
          )}
        </main>

        {/* Footer */}
        <footer className="glass border-t border-border/20 py-2 px-4">
          <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground/60">
            <span>AEGIS SENTINEL v4.0 | ML-DRIVEN DISASTER INTELLIGENCE | LLAMA-POWERED</span>
            <span>
              {mission.weather?.status === 'LIVE' ? 'LIVE DATA' : 'DEMO DATA'} |{' '}
              {mission.seismic?.status === 'LIVE' ? 'USGS LIVE' : 'USGS CACHE'} |{' '}
              {viewMode.toUpperCase()} VIEW
            </span>
          </div>
        </footer>
      </div>

      {/* Floating Panic Button */}
      {mission.locked && mission.weather && <PanicButton mission={mission} />}

      {/* Feature 1: Explainable AI - Risk Detail Modal */}
      {selectedRisk && mission.weather && (
        <RiskDetailPanel
          risk={selectedRisk}
          weather={mission.weather}
          lang={lang}
          onClose={() => setSelectedRisk(null)}
        />
      )}

      {/* Feature 10: Disaster Knowledge Pop-up */}
      {knowledgeRisk && (
        <DisasterKnowledge
          risk={knowledgeRisk}
          lat={mission.lat}
          lon={mission.lon}
          onClose={() => setKnowledgeRisk(null)}
        />
      )}
    </div>
  )
}
