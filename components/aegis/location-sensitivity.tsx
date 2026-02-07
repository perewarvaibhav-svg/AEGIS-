'use client'

import { useMemo } from 'react'
import { MapPin, Mountain, Waves, Compass, Globe, Thermometer, Shield } from 'lucide-react'
import { SEISMIC_ZONES } from '@/lib/types'

interface LocationSensitivityProps {
  lat: number
  lon: number
}

interface GeoInsight {
  label: string
  value: string
  detail: string
  icon: React.ComponentType<{ className?: string }>
  risk: 'high' | 'medium' | 'low'
}

export function LocationSensitivity({ lat, lon }: LocationSensitivityProps) {
  const insights = useMemo(() => {
    const results: GeoInsight[] = []

    // Coastal proximity
    const isCoastal = Math.abs(lat) < 60 && (Math.abs(lon) < 20 || Math.abs(lon) > 160)
    results.push({
      label: 'Coastal Proximity',
      value: isCoastal ? 'Coastal Zone' : 'Inland Region',
      detail: isCoastal
        ? 'Located near coastal areas. Elevated risk of storm surge, tsunami, and cyclone impacts. Sea-level rise adds long-term vulnerability.'
        : 'Inland location reduces coastal hazard exposure. Focus shifts to precipitation-based flooding and heat events.',
      icon: Waves,
      risk: isCoastal ? 'high' : 'low',
    })

    // Seismic zone
    const inSeismicZone = SEISMIC_ZONES.some(
      ([latMin, latMax, lonMin, lonMax]) =>
        lat >= latMin && lat <= latMax && lon >= lonMin && lon <= lonMax
    )
    results.push({
      label: 'Seismic Activity Zone',
      value: inSeismicZone ? 'Active Zone' : 'Stable Region',
      detail: inSeismicZone
        ? 'Located within a known seismic belt. Higher probability of earthquake activity, aftershock sequences, and related hazards like landslides.'
        : 'Outside major seismic belts. Lower earthquake probability, though intra-plate events remain possible.',
      icon: Globe,
      risk: inSeismicZone ? 'high' : 'low',
    })

    // Latitude-based climate
    const absLat = Math.abs(lat)
    if (absLat < 23.5) {
      results.push({
        label: 'Climate Zone',
        value: 'Tropical',
        detail: 'Tropical latitudes experience intense monsoon seasons, higher cyclone activity, and year-round warmth. Flood and heatwave risks are elevated.',
        icon: Thermometer,
        risk: 'high',
      })
    } else if (absLat < 35) {
      results.push({
        label: 'Climate Zone',
        value: 'Subtropical',
        detail: 'Subtropical region with seasonal temperature extremes. Vulnerable to both heatwaves and severe winter storms depending on season.',
        icon: Thermometer,
        risk: 'medium',
      })
    } else if (absLat < 55) {
      results.push({
        label: 'Climate Zone',
        value: 'Temperate',
        detail: 'Temperate zone with moderate seasonal variation. Primary risks include flooding from prolonged rainfall and occasional severe weather events.',
        icon: Thermometer,
        risk: 'medium',
      })
    } else {
      results.push({
        label: 'Climate Zone',
        value: 'Polar/Subarctic',
        detail: 'High-latitude location with extreme cold events, blizzard potential, and permafrost instability. Avalanche risk in mountainous sub-regions.',
        icon: Thermometer,
        risk: 'medium',
      })
    }

    // Elevation estimate (simplified)
    const estimatedElevation = Math.abs(lat) * 10
    results.push({
      label: 'Estimated Terrain',
      value: estimatedElevation > 300 ? 'Elevated Terrain' : estimatedElevation > 100 ? 'Rolling Hills' : 'Low-Lying',
      detail: estimatedElevation > 300
        ? 'Higher elevation increases landslide and avalanche risk but reduces flood exposure. Mountain terrain creates unique weather patterns.'
        : estimatedElevation > 100
          ? 'Moderate elevation with mixed terrain. Drainage patterns affect local flood risk. Slope stability requires monitoring.'
          : 'Low-lying terrain increases flood vulnerability. Drainage capacity and proximity to water bodies are critical factors.',
      icon: Mountain,
      risk: estimatedElevation > 300 ? 'medium' : estimatedElevation < 100 ? 'high' : 'low',
    })

    // Hemisphere and season
    const month = new Date().getMonth() + 1
    const isNorthern = lat >= 0
    const isSummer = isNorthern ? [5, 6, 7, 8, 9].includes(month) : [11, 12, 1, 2, 3].includes(month)
    results.push({
      label: 'Seasonal Context',
      value: `${isNorthern ? 'Northern' : 'Southern'} ${isSummer ? 'Summer' : 'Winter'}`,
      detail: isSummer
        ? 'Summer season increases heatwave, wildfire, and tropical storm probabilities. Longer daylight increases UV exposure.'
        : 'Winter season elevates risk of cold-related hazards, blizzards, and avalanche events. Reduced daylight affects emergency response.',
      icon: Compass,
      risk: isSummer && absLat < 35 ? 'high' : 'medium',
    })

    return results
  }, [lat, lon])

  const riskColor = (risk: string) => {
    switch (risk) {
      case 'high': return '#ef4444'
      case 'medium': return '#eab308'
      default: return '#10b981'
    }
  }

  return (
    <div className="glass rounded-2xl p-4 space-y-4 animate-float-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            Location Sensitivity
          </h3>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground">
          {lat.toFixed(2)}, {lon.toFixed(2)}
        </span>
      </div>

      <div className="space-y-2 stagger-children">
        {insights.map((insight) => {
          const Icon = insight.icon
          const color = riskColor(insight.risk)
          return (
            <div key={insight.label} className="glass rounded-xl p-3 flex items-start gap-3">
              <div
                className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${color}15` }}
              >
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-semibold text-foreground">{insight.label}</span>
                  <span
                    className="text-[8px] font-mono px-1.5 py-0.5 rounded"
                    style={{ background: `${color}20`, color }}
                  >
                    {insight.value}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {insight.detail}
                </p>
              </div>
              <div
                className="h-2 w-2 rounded-full flex-shrink-0 mt-1"
                style={{ background: color }}
              />
            </div>
          )
        })}
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-border/30 text-[9px] font-mono text-muted-foreground/60">
        <Shield className="h-3 w-3" />
        <span>GEOGRAPHIC ANALYSIS BASED ON COORDINATE CHARACTERISTICS</span>
      </div>
    </div>
  )
}
