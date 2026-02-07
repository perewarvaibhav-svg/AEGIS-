'use client'

import { useState, useCallback } from 'react'
import { Users, Plus, Trash2, MapPin, Shield, Phone, CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { translate } from '@/lib/translations'

interface FamilyMember {
  id: string
  name: string
  phone: string
  role: string
  status: 'safe' | 'at-risk' | 'unknown'
  lastContact: string
  checkedIn: boolean
}

interface FamilyTrackerProps {
  city: string
  lang: string
}

export function FamilyTracker({ city, lang }: FamilyTrackerProps) {
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: '1', name: 'Demo: Self', phone: '', role: 'Primary', status: 'safe', lastContact: 'Now', checkedIn: true },
  ])
  const [showAdd, setShowAdd] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newRole, setNewRole] = useState('Family Member')

  const addMember = useCallback(() => {
    if (!newName.trim()) return
    const member: FamilyMember = {
      id: Date.now().toString(),
      name: newName.trim(),
      phone: newPhone.trim(),
      role: newRole,
      status: 'unknown',
      lastContact: 'Not yet',
      checkedIn: false,
    }
    setMembers((prev) => [...prev, member])
    setNewName('')
    setNewPhone('')
    setShowAdd(false)
  }, [newName, newPhone, newRole])

  const removeMember = useCallback((id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id))
  }, [])

  const toggleCheckIn = useCallback((id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, checkedIn: !m.checkedIn, status: !m.checkedIn ? 'safe' : 'unknown', lastContact: !m.checkedIn ? 'Just now' : m.lastContact }
          : m
      )
    )
  }, [])

  const safeCount = members.filter((m) => m.checkedIn).length
  const totalCount = members.length

  const statusColor = (s: FamilyMember['status']) => {
    if (s === 'safe') return '#10b981'
    if (s === 'at-risk') return '#ef4444'
    return '#94a3b8'
  }

  return (
    <div className="space-y-4 animate-float-up">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold tracking-widest uppercase text-muted-foreground">
            {translate('Family Safety Tracker', lang)}
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAdd(!showAdd)}
          className="h-8 text-xs gap-1.5"
        >
          {showAdd ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
          {showAdd ? translate('Cancel', lang) : translate('Add Member', lang)}
        </Button>
      </div>

      {/* Status Summary */}
      <div className="glass rounded-xl p-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{translate('Family Status', lang)}</p>
          <p className="text-lg font-bold text-foreground">
            <span className="text-primary">{safeCount}</span>
            <span className="text-muted-foreground"> / {totalCount}</span>
            <span className="text-xs font-normal text-muted-foreground ml-2">{translate('checked in', lang)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary" />
          <span className="text-xs text-muted-foreground">{city}</span>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className="glass rounded-xl p-4 space-y-3 border border-primary/20 animate-float-up">
          <p className="text-xs font-semibold text-foreground">{translate('Add Family Member', lang)}</p>
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Name"
            className="bg-secondary/50 border-border/50 h-9 text-xs"
          />
          <Input
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="Phone number (optional)"
            className="bg-secondary/50 border-border/50 h-9 text-xs"
          />
          <div className="relative">
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full h-9 rounded-lg bg-secondary/50 border border-border/50 px-3 text-xs text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option>Family Member</option>
              <option>Child</option>
              <option>Elderly</option>
              <option>Neighbor</option>
              <option>Pet</option>
            </select>
          </div>
          <Button onClick={addMember} className="w-full h-9 text-xs" disabled={!newName.trim()}>
            {translate('Add', lang)}
          </Button>
        </div>
      )}

      {/* Member List */}
      <div className="space-y-2 stagger-children">
        {members.map((member) => (
          <div key={member.id} className="glass rounded-xl p-3 flex items-center gap-3">
            {/* Status indicator */}
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: `${statusColor(member.status)}15`, border: `2px solid ${statusColor(member.status)}40` }}
            >
              {member.checkedIn ? (
                <CheckCircle2 className="h-4 w-4" style={{ color: statusColor(member.status) }} />
              ) : (
                <AlertTriangle className="h-4 w-4" style={{ color: statusColor(member.status) }} />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-semibold text-foreground truncate">{member.name}</p>
                <span className="text-[8px] font-mono px-1 py-0.5 rounded bg-secondary/50 text-muted-foreground">{member.role}</span>
              </div>
              <div className="flex items-center gap-3 mt-0.5 text-[9px] text-muted-foreground">
                <span>{translate('Last contact', lang)}: {member.lastContact}</span>
                {member.phone && (
                  <span className="flex items-center gap-0.5">
                    <Phone className="h-2.5 w-2.5" /> {member.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                type="button"
                onClick={() => toggleCheckIn(member.id)}
                className={`h-7 px-2 rounded-lg text-[9px] font-medium transition-colors ${
                  member.checkedIn
                    ? 'bg-primary/15 text-primary'
                    : 'bg-secondary/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {member.checkedIn ? translate('Safe', lang) : translate('Check In', lang)}
              </button>
              {member.id !== '1' && (
                <button
                  type="button"
                  onClick={() => removeMember(member.id)}
                  className="h-7 w-7 rounded-lg bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-red-400 transition-colors"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Emergency Meeting Point */}
      <div className="glass-emerald rounded-xl p-3">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="h-3.5 w-3.5 text-primary" />
          <p className="text-[10px] font-semibold text-primary tracking-wider uppercase">{translate('Emergency Meeting Point', lang)}</p>
        </div>
        <p className="text-xs text-foreground/70">
          {translate('Set a family meeting point in case of evacuation. Choose a visible landmark at least 500m from home on high ground.', lang)}
        </p>
      </div>
    </div>
  )
}
