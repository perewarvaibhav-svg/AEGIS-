'use client'

import { useState, useCallback } from 'react'
import {
  Heart,
  HandHelping,
  Plus,
  Package,
  Phone,
  MapPin,
  Clock,
  Send,
  AlertCircle,
  Users,
  Droplets,
  Pill,
  Tent,
  Utensils,
  Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { translate } from '@/lib/translations'

interface AidEntry {
  id: string
  type: 'offer' | 'request'
  category: string
  item: string
  contact: string
  lat: number
  lon: number
  timestamp: number
  distance?: string
}

interface CommunityAidProps {
  lat: number
  lon: number
  lang: string
}

const CATEGORIES = [
  { id: 'water', label: 'Water', icon: Droplets },
  { id: 'medical', label: 'Medical', icon: Pill },
  { id: 'shelter', label: 'Shelter', icon: Tent },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'power', label: 'Power', icon: Zap },
  { id: 'other', label: 'Other', icon: Package },
]

// Demo data seeded around user location
function generateDemoEntries(lat: number, lon: number): AidEntry[] {
  return [
    { id: 'AID-001', type: 'offer', category: 'water', item: 'Potable Water (20L x 5)', contact: 'Via app', lat: lat + 0.002, lon: lon + 0.003, timestamp: Date.now() - 720000, distance: '0.4 km' },
    { id: 'AID-002', type: 'offer', category: 'medical', item: 'First Aid Kit + Bandages', contact: 'Via app', lat: lat - 0.001, lon: lon - 0.002, timestamp: Date.now() - 1800000, distance: '0.2 km' },
    { id: 'AID-003', type: 'request', category: 'shelter', item: 'Emergency Tent (Family of 4)', contact: 'Via app', lat: lat + 0.004, lon: lon + 0.001, timestamp: Date.now() - 3600000, distance: '0.5 km' },
    { id: 'AID-004', type: 'offer', category: 'food', item: 'Canned Food (30 units)', contact: 'Via app', lat: lat - 0.003, lon: lon + 0.002, timestamp: Date.now() - 900000, distance: '0.4 km' },
    { id: 'AID-005', type: 'request', category: 'power', item: 'Portable Generator', contact: 'Via app', lat: lat + 0.001, lon: lon - 0.004, timestamp: Date.now() - 600000, distance: '0.5 km' },
    { id: 'AID-006', type: 'request', category: 'medical', item: 'Insulin - Urgent', contact: 'Via app', lat: lat + 0.001, lon: lon + 0.001, timestamp: Date.now() - 300000, distance: '0.1 km' },
  ]
}

export function CommunityAid({ lat, lon, lang }: CommunityAidProps) {
  const [entries, setEntries] = useState<AidEntry[]>(() => generateDemoEntries(lat, lon))
  const [showForm, setShowForm] = useState(false)
  const [formType, setFormType] = useState<'offer' | 'request'>('offer')
  const [formCategory, setFormCategory] = useState('water')
  const [formItem, setFormItem] = useState('')
  const [formContact, setFormContact] = useState('')
  const [filter, setFilter] = useState<'all' | 'offer' | 'request'>('all')

  const filteredEntries = filter === 'all' ? entries : entries.filter((e) => e.type === filter)

  const handleSubmit = useCallback(() => {
    if (!formItem.trim()) return
    const newEntry: AidEntry = {
      id: `AID-${String(Date.now()).slice(-6)}`,
      type: formType,
      category: formCategory,
      item: formItem.trim(),
      contact: formContact.trim() || 'Via app',
      lat: lat + (Math.random() - 0.5) * 0.005,
      lon: lon + (Math.random() - 0.5) * 0.005,
      timestamp: Date.now(),
      distance: '0.0 km',
    }
    setEntries((prev) => [newEntry, ...prev])
    setFormItem('')
    setFormContact('')
    setShowForm(false)
  }, [formType, formCategory, formItem, formContact, lat, lon])

  const timeAgo = (ts: number) => {
    const mins = Math.floor((Date.now() - ts) / 60000)
    if (mins < 1) return 'Just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return `${Math.floor(hrs / 24)}d ago`
  }

  const getCategoryIcon = (cat: string) => {
    const found = CATEGORIES.find((c) => c.id === cat)
    return found?.icon ?? Package
  }

  return (
    <div className="space-y-4 animate-float-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            {translate('Community Aid Network', lang)}
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="h-8 text-xs gap-1.5"
        >
          <Plus className="h-3 w-3" />
          {translate('New Post', lang)}
        </Button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-2">
        <div className="glass rounded-xl p-3 text-center">
          <div className="text-lg font-bold text-foreground">{entries.filter((e) => e.type === 'offer').length}</div>
          <div className="text-[9px] text-muted-foreground tracking-wider uppercase">{translate('Offers', lang)}</div>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <div className="text-lg font-bold text-foreground">{entries.filter((e) => e.type === 'request').length}</div>
          <div className="text-[9px] text-muted-foreground tracking-wider uppercase">{translate('Requests', lang)}</div>
        </div>
        <div className="glass rounded-xl p-3 text-center">
          <div className="text-lg font-bold text-primary">{entries.length}</div>
          <div className="text-[9px] text-muted-foreground tracking-wider uppercase">{translate('Total', lang)}</div>
        </div>
      </div>

      {/* New Post Form */}
      {showForm && (
        <div className="glass rounded-xl p-4 space-y-3 border border-primary/20 animate-float-up">
          <p className="text-xs font-semibold text-foreground">{translate('Create Post', lang)}</p>

          {/* Type Toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFormType('offer')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                formType === 'offer' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-secondary/50 text-muted-foreground'
              }`}
            >
              <Heart className="h-3 w-3" />
              {translate('I Can Offer', lang)}
            </button>
            <button
              type="button"
              onClick={() => setFormType('request')}
              className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                formType === 'request' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-secondary/50 text-muted-foreground'
              }`}
            >
              <HandHelping className="h-3 w-3" />
              {translate('I Need Help', lang)}
            </button>
          </div>

          {/* Category */}
          <div className="grid grid-cols-3 gap-1.5">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFormCategory(cat.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors ${
                    formCategory === cat.id ? 'bg-primary/15 text-primary border border-primary/30' : 'bg-secondary/30 text-muted-foreground'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {cat.label}
                </button>
              )
            })}
          </div>

          <Input
            value={formItem}
            onChange={(e) => setFormItem(e.target.value)}
            placeholder="Describe the item or need..."
            className="bg-secondary/50 border-border/50 h-9 text-xs"
          />
          <Input
            value={formContact}
            onChange={(e) => setFormContact(e.target.value)}
            placeholder="Contact info (optional)"
            className="bg-secondary/50 border-border/50 h-9 text-xs"
          />
          <Button onClick={handleSubmit} className="w-full h-9 text-xs gap-1.5" disabled={!formItem.trim()}>
            <Send className="h-3 w-3" />
            {translate('Broadcast', lang)}
          </Button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-1">
        {(['all', 'offer', 'request'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded-lg text-[10px] font-medium transition-colors ${
              filter === f ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground bg-secondary/30'
            }`}
          >
            {f === 'all' ? translate('All', lang) : f === 'offer' ? translate('Offers', lang) : translate('Requests', lang)}
          </button>
        ))}
      </div>

      {/* Entries */}
      <div className="space-y-2 stagger-children max-h-[400px] overflow-y-auto">
        {filteredEntries.map((entry) => {
          const CatIcon = getCategoryIcon(entry.category)
          const isOffer = entry.type === 'offer'
          const borderColor = isOffer ? '#10b981' : '#f97316'

          return (
            <div
              key={entry.id}
              className="glass rounded-xl p-3 transition-all hover:translate-x-1"
              style={{ borderLeft: `3px solid ${borderColor}` }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className="h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                    style={{ background: `${borderColor}15` }}
                  >
                    <CatIcon className="h-3.5 w-3.5" style={{ color: borderColor }} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="text-[8px] font-mono px-1 py-0.5 rounded"
                        style={{ background: `${borderColor}20`, color: borderColor }}
                      >
                        {isOffer ? 'OFFER' : 'NEED'}
                      </span>
                      <span className="text-[9px] text-muted-foreground font-mono">{entry.id}</span>
                    </div>
                    <p className="text-xs font-medium text-foreground mt-1 truncate">{entry.item}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-[9px] text-muted-foreground">
                      <span className="flex items-center gap-0.5">
                        <MapPin className="h-2.5 w-2.5" /> {entry.distance}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" /> {timeAgo(entry.timestamp)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <Phone className="h-2.5 w-2.5" /> {entry.contact}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {filteredEntries.length === 0 && (
        <div className="text-center py-8">
          <AlertCircle className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">{translate('No entries found', lang)}</p>
        </div>
      )}
    </div>
  )
}
