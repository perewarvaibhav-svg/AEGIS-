'use client'

import { useState } from 'react'
import type { RiskScore } from '@/lib/types'
import { X, BookOpen, MapPin, Thermometer, Droplets, Wind, Mountain, Flame, Globe } from 'lucide-react'

interface DisasterKnowledgeProps {
  risk: RiskScore
  lat: number
  lon: number
  onClose: () => void
}

interface KnowledgeEntry {
  what: string
  why: string
  vulnerability: string
  history: string
  icon: React.ComponentType<{ className?: string }>
}

const KNOWLEDGE_DB: Record<string, KnowledgeEntry> = {
  Flood: {
    what: 'A flood occurs when water overflows onto normally dry land. This can happen from heavy rain, storm surge, dam breaks, or rapid snowmelt. Floods are the most common natural disaster worldwide.',
    why: 'Floods happen when the ground and drainage systems cannot absorb or channel water fast enough. Urbanization replaces soil with concrete, reducing natural absorption. Climate change is increasing rainfall intensity.',
    vulnerability: 'Your location may be vulnerable due to proximity to water bodies, low elevation, poor drainage infrastructure, or being in a flood plain. High humidity and low pressure systems increase rainfall probability.',
    history: 'Major floods have caused billions in damage globally. The 2005 Mumbai floods, 2011 Thailand floods, and annual monsoon flooding in South Asia demonstrate the recurring and devastating nature of this hazard.',
    icon: Droplets,
  },
  Heatwave: {
    what: 'A heatwave is a prolonged period of excessively hot weather, often with high humidity. Temperatures significantly above the regional average for at least 2-3 consecutive days constitute a heatwave.',
    why: 'Heatwaves are caused by high-pressure systems that trap warm air. Urban heat islands amplify temperatures in cities. Climate change is making heatwaves more frequent, intense, and longer-lasting.',
    vulnerability: 'Urban areas with dense concrete and limited green cover are most vulnerable. Elderly people, outdoor workers, and those without air conditioning face the highest risk. Your area temperature patterns influence severity.',
    history: 'The 2003 European heatwave caused over 70,000 deaths. India regularly experiences deadly heat events. The 2023 global heatwave broke temperature records across multiple continents.',
    icon: Thermometer,
  },
  Cyclone: {
    what: 'A cyclone (hurricane/typhoon) is a rapidly rotating storm system with a low-pressure center, strong winds, and heavy rain. They form over warm tropical oceans and can devastate coastal regions.',
    why: 'Cyclones form when warm, moist air rises from ocean surfaces above 26.5C, creating a low-pressure zone. The Coriolis effect causes rotation. Climate change is intensifying peak wind speeds.',
    vulnerability: 'Coastal and low-lying areas face the greatest cyclone risk from storm surge, flooding, and wind damage. Distance from coast, building quality, and elevation determine vulnerability.',
    history: 'Cyclone Fani (2019), Hurricane Katrina (2005), and Typhoon Haiyan (2013) demonstrate the massive destructive potential. Early warning systems have significantly reduced casualties.',
    icon: Wind,
  },
  Drought: {
    what: 'Drought is an extended period of deficient rainfall relative to the statistical average for a region. It reduces water supply for agriculture, drinking, and industry.',
    why: 'Droughts result from persistent high-pressure systems that block moist air. El Nino events, deforestation, and climate change alter rainfall patterns. Over-extraction of groundwater worsens the impact.',
    vulnerability: 'Agricultural regions, areas dependent on rain-fed farming, and locations with limited water storage infrastructure are most vulnerable. Low humidity and high temperatures accelerate water loss.',
    history: 'The Sahel drought (1968-1985) caused massive famine. California experienced severe droughts in 2012-2017. Parts of India face recurring drought cycles affecting millions.',
    icon: Globe,
  },
  Landslide: {
    what: 'A landslide is the downslope movement of rock, earth, or debris. They can range from slow creep to rapid debris flows and are often triggered by rainfall, earthquakes, or human activity.',
    why: 'Landslides occur when gravitational forces exceed the shear strength of slope materials. Water saturation, deforestation, mining, and construction on slopes increase risk. Seismic activity can trigger sudden failures.',
    vulnerability: 'Steep terrain, areas with recent deforestation, regions with clay-rich soils, and locations near fault lines face elevated landslide risk. Heavy rainfall is the most common trigger.',
    history: 'The 2014 Oso landslide (USA) killed 43 people. Landslides in the Himalayas and Andes are frequent. The 2023 Joshimath subsidence in India highlighted long-term slope instability.',
    icon: Mountain,
  },
  Wildfire: {
    what: 'A wildfire is an unplanned fire that burns in natural areas like forests, grasslands, or prairies. They can spread rapidly and jump firebreaks, threatening communities and ecosystems.',
    why: 'Wildfires need fuel (dry vegetation), heat, and oxygen. Extended dry periods with low humidity and high temperatures create ideal conditions. Lightning and human activity are common ignition sources.',
    vulnerability: 'Areas with dry vegetation, low humidity, high temperatures, and strong winds face the greatest wildfire risk. The wildland-urban interface where development meets natural areas is particularly vulnerable.',
    history: 'The 2019-20 Australian bushfires burned 46 million acres. California fires are increasingly devastating. The 2023 Maui fire was one of the deadliest in US history.',
    icon: Flame,
  },
  Avalanche: {
    what: 'An avalanche is a rapid flow of snow down a mountainside. They can travel at speeds exceeding 300 km/h and bury everything in their path under tons of snow and debris.',
    why: 'Avalanches occur when a snow layer loses cohesion with layers below. Rapid temperature changes, new snow loading, wind transport, and seismic vibrations can trigger release.',
    vulnerability: 'Mountain terrain with slopes between 25-60 degrees is most avalanche-prone. Northern aspects hold more unstable snow. Recent snowfall and rapid warming increase risk.',
    history: 'The 1970 Huascaran avalanche in Peru killed 20,000. European Alps see dozens of avalanche deaths annually. Climate change is altering traditional avalanche patterns.',
    icon: Mountain,
  },
  Seismic: {
    what: 'Seismic activity refers to earthquakes -- sudden releases of energy in the Earth\'s crust that create seismic waves. They can cause ground shaking, surface rupture, and secondary hazards.',
    why: 'Earthquakes occur at tectonic plate boundaries where stress accumulates. When rocks fracture, energy is released as seismic waves. Some regions experience intra-plate earthquakes from ancient fault reactivation.',
    vulnerability: 'Proximity to active fault lines and plate boundaries determines seismic risk. Building construction quality, soil type (liquefaction potential), and population density affect impact severity.',
    history: 'The 2011 Tohoku earthquake (M9.1) triggered a devastating tsunami. The 2015 Nepal earthquake killed 9,000. The 2023 Turkey-Syria earthquake (M7.8) caused over 50,000 deaths.',
    icon: Globe,
  },
  Tsunami: {
    what: 'A tsunami is a series of ocean waves with very long wavelengths caused by large-scale undersea disturbances. Waves can travel across entire ocean basins and grow to enormous heights near shore.',
    why: 'Tsunamis are generated by undersea earthquakes (M7.0+), volcanic eruptions, or submarine landslides that vertically displace large volumes of water. They travel at jet-speed in deep water.',
    vulnerability: 'Coastal areas with low elevation and proximity to subduction zones face the highest tsunami risk. Islands and peninsulas are particularly exposed. Warning time depends on distance from source.',
    history: 'The 2004 Indian Ocean tsunami killed 230,000 people. The 2011 Japan tsunami caused the Fukushima nuclear disaster. These events led to major improvements in warning systems.',
    icon: Droplets,
  },
  Volcano: {
    what: 'A volcanic eruption occurs when magma from below the Earth\'s crust reaches the surface, releasing lava, ash, toxic gases, and pyroclastic flows. Eruptions range from gentle lava flows to explosive blasts.',
    why: 'Volcanoes form at tectonic plate boundaries (subduction zones, mid-ocean ridges) and over mantle hotspots. Pressure from dissolved gases in rising magma drives eruptions.',
    vulnerability: 'Areas within volcanic exclusion zones face direct hazards. Ash fall can affect regions hundreds of kilometers downwind. Lahars follow river valleys near volcanoes.',
    history: 'The 1991 Pinatubo eruption cooled global temperatures. The 2022 Tonga eruption generated a global tsunami. Approximately 800 million people live within 100km of an active volcano.',
    icon: Flame,
  },
}

export function DisasterKnowledge({ risk, lat, lon, onClose }: DisasterKnowledgeProps) {
  const [activeTab, setActiveTab] = useState<'what' | 'why' | 'vulnerability' | 'history'>('what')
  const knowledge = KNOWLEDGE_DB[risk.type]

  if (!knowledge) return null

  const tabs = [
    { key: 'what' as const, label: 'What Is It?' },
    { key: 'why' as const, label: 'Why It Happens' },
    { key: 'vulnerability' as const, label: 'Your Vulnerability' },
    { key: 'history' as const, label: 'Historical Context' },
  ]

  const Icon = knowledge.icon

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative glass rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden animate-float-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/30">
          <div className="flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-xl flex items-center justify-center"
              style={{ background: `${risk.color}20` }}
            >
              <Icon className="h-5 w-5" style={{ color: risk.color }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-mono tracking-[0.15em] text-primary uppercase">
                  Disaster Knowledge
                </span>
              </div>
              <h3 className="text-sm font-bold text-foreground mt-0.5">{risk.type}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border/30">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 text-[10px] font-mono tracking-wider transition-colors ${
                activeTab === tab.key
                  ? 'text-primary bg-primary/5 border-b-2 border-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-5">
          <p className="text-sm text-foreground/80 leading-relaxed">
            {knowledge[activeTab]}
          </p>

          {activeTab === 'vulnerability' && (
            <div className="mt-4 glass rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                <span className="text-[10px] font-mono text-primary tracking-wider uppercase">
                  Your Coordinates
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground font-mono">
                LAT: {lat.toFixed(4)} | LON: {lon.toFixed(4)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Current risk score: <span style={{ color: risk.color }} className="font-bold">{risk.score}%</span> | 
                Confidence: {risk.confidence} | 
                Trend: {risk.trend > 0 ? '+' : ''}{risk.trend}%
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-border/30">
          <p className="text-[9px] font-mono text-muted-foreground/60 text-center">
            AEGIS SENTINEL KNOWLEDGE BASE | EDUCATIONAL REFERENCE ONLY
          </p>
        </div>
      </div>
    </div>
  )
}
