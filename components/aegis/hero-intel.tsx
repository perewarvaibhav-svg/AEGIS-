'use client'

import { useState, useEffect } from 'react'
import {
    Shield,
    Globe,
    Zap,
    AlertCircle,
    CheckCircle2,
    Languages,
    ArrowRight,
    TrendingUp,
    FileText
} from 'lucide-react'
import type { MissionState } from '@/lib/mission-store'
import { Button } from '@/components/ui/button'

interface HeroIntelProps {
    mission: MissionState
}

export function HeroIntel({ mission }: HeroIntelProps) {
    const [report, setReport] = useState<any>(null)
    const [language, setLanguage] = useState('English')
    const [isLoading, setIsLoading] = useState(false)

    const languages = [
        { name: 'English', code: 'en' },
        { name: 'Hindi', code: 'hi' },
        { name: 'Spanish', code: 'es' },
        { name: 'French', code: 'fr' },
        { name: 'Arabic', code: 'ar' },
        { name: 'Chinese', code: 'zh' },
        { name: 'Japanese', code: 'ja' },
        { name: 'Russian', code: 'ru' }
    ]

    const fetchHeroIntel = async (targetLang: string) => {
        setIsLoading(true)
        try {
            // 1. Get AI Summary in target language
            const summaryRes = await fetch('/api/ai/report-summary', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    city: mission.city,
                    risks: mission.risks,
                    cascades: mission.cascades,
                    language: targetLang
                })
            })
            const summaryData = await summaryRes.json()

            // 2. Build full SITREP
            const reportRes = await fetch('/api/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    city: mission.city,
                    weather: mission.weather,
                    risks: mission.risks,
                    cascades: mission.cascades,
                    forecast: mission.forecast,
                    summary: summaryData.summary
                })
            })
            const finalReport = await reportRes.json()
            setReport(finalReport)
        } catch (e) {
            console.error("Hero Intel fetch failed", e)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (mission.locked && mission.weather) {
            fetchHeroIntel(language)
        }
    }, [mission.locked, mission.weather, language])

    if (!report) return (
        <div className="flex items-center justify-center p-20 glass rounded-3xl animate-pulse">
            <p className="text-sm font-mono text-muted-foreground">Orchestrating Hero Intelligence...</p>
        </div>
    )

    return (
        <div className="space-y-6 animate-float-up pb-10">
            {/* Dynamic Hero Header */}
            <div className="relative overflow-hidden rounded-3xl glass p-8 border border-primary/20">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Globe className="h-64 w-64 -mr-20 -mt-20 animate-spin-slow" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-mono tracking-widest uppercase">
                                Satellite Uplink Active
                            </span>
                            <span className="text-[10px] text-muted-foreground font-mono">ID: {report.id}</span>
                        </div>
                        <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
                            {mission.city.toUpperCase()} <span className="text-primary">MISSION CORE</span>
                        </h1>
                        <p className="text-muted-foreground max-w-xl text-sm leading-relaxed font-medium">
                            Real-time situational intelligence engine analyzing multi-vector disaster risks for your coordinates.
                        </p>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                        <div className="flex items-center gap-2 glass p-1 rounded-xl">
                            <Languages className="h-4 w-4 text-primary ml-2" />
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="bg-transparent border-none text-xs text-foreground focus:ring-0 cursor-pointer pr-8 font-medium"
                            >
                                {languages.map(l => <option key={l.code} value={l.name}>{l.name}</option>)}
                            </select>
                        </div>
                        <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                            Pan-World Localization
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* AI Executive Summary */}
                <div className="lg:col-span-2 glass rounded-3xl p-8 border border-primary/10 relative group">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-2xl bg-primary/15 flex items-center justify-center">
                            <Zap className="h-5 w-5 text-primary" />
                        </div>
                        <h2 className="text-xl font-bold">Aegis-1 Executive SITREP</h2>
                    </div>

                    <div className={`text-base leading-relaxed text-foreground/90 space-y-4 font-medium transition-opacity duration-300 ${isLoading ? 'opacity-40' : 'opacity-100'}`}>
                        {report.executive_summary}
                    </div>

                    <div className="mt-8 pt-6 border-t border-border/50 flex flex-wrap gap-3">
                        {report.recommended_actions.map((action: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50 border border-border/50 text-xs font-medium text-foreground/80">
                                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                                {action}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Rapid Risk Profile */}
                <div className="glass rounded-3xl p-8 border border-primary/10 space-y-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Threat Matrix</h3>
                        <TrendingUp className="h-4 w-4 text-primary" />
                    </div>

                    <div className="space-y-4">
                        {Object.entries(report.risk_scores).slice(0, 5).map(([type, score]: [any, any]) => (
                            <div key={type} className="space-y-1.5">
                                <div className="flex justify-between text-xs font-medium">
                                    <span className="text-foreground/70">{type}</span>
                                    <span className={score > 70 ? 'text-red-400' : 'text-primary'}>{score}%</span>
                                </div>
                                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-1000 ${score > 70 ? 'bg-red-400' : 'bg-primary'}`}
                                        style={{ width: `${score}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-4 space-y-3">
                        <h4 className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Compounding Cascades</h4>
                        {report.cascades.length > 0 ? (
                            report.cascades.map((c: any, i: number) => (
                                <div key={i} className="flex items-start gap-2 p-2 rounded-xl bg-red-400/5 border border-red-400/20 text-[11px] text-red-400">
                                    <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                                    <span>{c.trigger} → {c.impact} ({Math.round(c.probability * 100)}% Prob)</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-[10px] text-muted-foreground">No cascading chains detected.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
