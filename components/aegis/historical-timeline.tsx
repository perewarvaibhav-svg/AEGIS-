'use client'

import { useMemo } from 'react'
import { Clock, AlertTriangle, Skull, MapPin, Calendar } from 'lucide-react'
import { translate } from '@/lib/translations'

interface HistoricalEvent {
  year: number
  title: string
  type: string
  severity: 'catastrophic' | 'major' | 'moderate'
  casualties: string
  description: string
  distance: string
}

interface HistoricalTimelineProps {
  lat: number
  lon: number
  lang: string
}

// Historical disaster database (regional proximity-based)
function getRegionalDisasters(lat: number, lon: number): HistoricalEvent[] {
  const events: HistoricalEvent[] = []

  // South Asia (India, Bangladesh, Nepal, Sri Lanka)
  if (lat > 5 && lat < 40 && lon > 65 && lon < 100) {
    events.push(
      { year: 2024, title: 'Wayanad Landslides', type: 'Landslide', severity: 'major', casualties: '400+', description: 'Massive landslides triggered by heavy monsoon rains in Kerala.', distance: '~500km' },
      { year: 2023, title: 'Cyclone Biparjoy', type: 'Cyclone', severity: 'major', casualties: '2', description: 'Severe cyclonic storm affecting Gujarat coast with 140 km/h winds.', distance: '~800km' },
      { year: 2021, title: 'Uttarakhand Flash Floods', type: 'Flood', severity: 'catastrophic', casualties: '200+', description: 'Glacial lake outburst flood destroying Chamoli district infrastructure.', distance: '~600km' },
      { year: 2020, title: 'Cyclone Amphan', type: 'Cyclone', severity: 'catastrophic', casualties: '128', description: 'Super cyclone devastating West Bengal and Odisha coast.', distance: '~1000km' },
      { year: 2019, title: 'Bihar Floods', type: 'Flood', severity: 'major', casualties: '130+', description: 'Monsoon flooding displacing 10 million people across Bihar.', distance: '~700km' },
      { year: 2018, title: 'Kerala Floods', type: 'Flood', severity: 'catastrophic', casualties: '483', description: 'Worst flooding in Kerala in a century, 1.4 million displaced.', distance: '~900km' },
      { year: 2015, title: 'Nepal Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '8,964', description: '7.8 magnitude earthquake devastating Kathmandu valley.', distance: '~800km' },
      { year: 2013, title: 'Uttarakhand Floods', type: 'Flood', severity: 'catastrophic', casualties: '5,748', description: 'Multi-day cloudburst causing massive flooding and landslides.', distance: '~500km' },
      { year: 2004, title: 'Indian Ocean Tsunami', type: 'Tsunami', severity: 'catastrophic', casualties: '230,000+', description: '9.1 magnitude earthquake generating devastating tsunami.', distance: '~2000km' },
      { year: 2001, title: 'Gujarat Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '20,000+', description: '7.7 magnitude earthquake destroying Bhuj and surrounding regions.', distance: '~1200km' },
    )
  }

  // East Asia (Japan, Korea, China)
  if (lat > 20 && lat < 50 && lon > 100 && lon < 150) {
    events.push(
      { year: 2024, title: 'Noto Earthquake', type: 'Seismic', severity: 'major', casualties: '241', description: '7.6 magnitude earthquake striking Ishikawa Prefecture.', distance: '~400km' },
      { year: 2023, title: 'Beijing Floods', type: 'Flood', severity: 'major', casualties: '33', description: 'Typhoon Doksuri remnants causing severe flooding in Beijing area.', distance: '~600km' },
      { year: 2021, title: 'Zhengzhou Floods', type: 'Flood', severity: 'catastrophic', casualties: '380+', description: 'Record rainfall flooding subway system and city streets.', distance: '~800km' },
      { year: 2011, title: 'Tohoku Earthquake & Tsunami', type: 'Tsunami', severity: 'catastrophic', casualties: '19,747', description: '9.1 magnitude earthquake and devastating tsunami hitting Japan.', distance: '~600km' },
    )
  }

  // Americas
  if (lon < -30 && lon > -170) {
    events.push(
      { year: 2024, title: 'Hurricane Helene', type: 'Cyclone', severity: 'catastrophic', casualties: '230+', description: 'Category 4 hurricane devastating southeastern United States.', distance: '~1000km' },
      { year: 2023, title: 'Maui Wildfires', type: 'Wildfire', severity: 'catastrophic', casualties: '100+', description: 'Devastating wildfires destroying the town of Lahaina, Hawaii.', distance: '~2000km' },
      { year: 2023, title: 'Turkey-Syria Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '59,259', description: '7.8 magnitude earthquake devastating southeastern Turkey.', distance: '~8000km' },
      { year: 2021, title: 'Hurricane Ida', type: 'Cyclone', severity: 'catastrophic', casualties: '115', description: 'Category 4 hurricane flooding Louisiana to New York.', distance: '~800km' },
      { year: 2017, title: 'Hurricane Maria', type: 'Cyclone', severity: 'catastrophic', casualties: '2,975', description: 'Category 5 hurricane devastating Puerto Rico.', distance: '~1500km' },
    )
  }

  // Europe
  if (lat > 35 && lat < 72 && lon > -15 && lon < 45) {
    events.push(
      { year: 2023, title: 'Libya Floods', type: 'Flood', severity: 'catastrophic', casualties: '11,300+', description: 'Dam collapse after Storm Daniel devastating Derna city.', distance: '~2000km' },
      { year: 2021, title: 'European Floods', type: 'Flood', severity: 'catastrophic', casualties: '243', description: 'Record floods in Germany and Belgium from extreme rainfall.', distance: '~800km' },
      { year: 2023, title: 'Morocco Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '2,946', description: '6.8 magnitude earthquake in the High Atlas mountains.', distance: '~2000km' },
    )
  }

  // Global fallback events
  if (events.length < 5) {
    events.push(
      { year: 2023, title: 'Turkey-Syria Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '59,259', description: '7.8 magnitude earthquake devastating southeastern Turkey and Syria.', distance: '~5000km' },
      { year: 2022, title: 'Pakistan Floods', type: 'Flood', severity: 'catastrophic', casualties: '1,739', description: 'Unprecedented monsoon flooding submerging one-third of Pakistan.', distance: '~3000km' },
      { year: 2020, title: 'Australian Bushfires', type: 'Wildfire', severity: 'catastrophic', casualties: '34', description: 'Black Summer fires burning 46 million acres across Australia.', distance: '~8000km' },
      { year: 2010, title: 'Haiti Earthquake', type: 'Seismic', severity: 'catastrophic', casualties: '316,000', description: '7.0 magnitude earthquake destroying Port-au-Prince.', distance: '~10000km' },
      { year: 2008, title: 'Cyclone Nargis', type: 'Cyclone', severity: 'catastrophic', casualties: '138,000+', description: 'Super cyclone devastating Myanmar\'s Irrawaddy Delta.', distance: '~4000km' },
    )
  }

  return events.sort((a, b) => b.year - a.year)
}

const typeColors: Record<string, string> = {
  Flood: '#3b82f6',
  Cyclone: '#6366f1',
  Seismic: '#991b1b',
  Tsunami: '#0ea5e9',
  Landslide: '#92400e',
  Wildfire: '#ef4444',
  Volcano: '#dc2626',
  Heatwave: '#f97316',
  Drought: '#eab308',
}

export function HistoricalTimeline({ lat, lon, lang }: HistoricalTimelineProps) {
  const events = useMemo(() => getRegionalDisasters(lat, lon), [lat, lon])

  return (
    <div className="space-y-4 animate-float-up">
      <div className="flex items-center gap-2">
        <Clock className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
          {translate('Historical Disaster Timeline', lang)}
        </h3>
      </div>

      <p className="text-xs text-muted-foreground">
        {translate('Major disasters in your geographic region, sorted by recency.', lang)}
      </p>

      <div className="relative space-y-0">
        {/* Timeline line */}
        <div className="absolute left-[15px] top-0 bottom-0 w-px bg-border/40" />

        {events.map((event, idx) => {
          const color = typeColors[event.type] || '#888'
          const severityBg = event.severity === 'catastrophic' ? 'bg-red-500/10' : event.severity === 'major' ? 'bg-orange-500/10' : 'bg-yellow-500/10'

          return (
            <div key={`${event.year}-${event.title}`} className="relative flex gap-4 py-2">
              {/* Timeline dot */}
              <div className="relative z-10 flex-shrink-0">
                <div
                  className="h-8 w-8 rounded-full flex items-center justify-center"
                  style={{ background: `${color}20`, border: `2px solid ${color}40` }}
                >
                  <AlertTriangle className="h-3.5 w-3.5" style={{ color }} />
                </div>
              </div>

              {/* Content */}
              <div className={`flex-1 glass rounded-xl p-3 transition-all hover:translate-x-1 ${severityBg}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-foreground">{event.title}</span>
                      <span
                        className="text-[8px] font-mono px-1.5 py-0.5 rounded"
                        style={{ background: `${color}20`, color }}
                      >
                        {event.type.toUpperCase()}
                      </span>
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                        event.severity === 'catastrophic' ? 'bg-red-500/20 text-red-400' : 'bg-orange-500/20 text-orange-400'
                      }`}>
                        {event.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{event.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-[9px] text-muted-foreground">
                      <span className="flex items-center gap-0.5">
                        <Calendar className="h-2.5 w-2.5" /> {event.year}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Skull className="h-2.5 w-2.5 text-red-400" /> {event.casualties}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-2.5 w-2.5" /> {event.distance}
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-bold text-muted-foreground/30 flex-shrink-0">{event.year}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
