'use client'

import { User, ShieldCheck } from 'lucide-react'

export type ViewMode = 'citizen' | 'admin'

interface ViewToggleProps {
  mode: ViewMode
  onToggle: (mode: ViewMode) => void
}

export function ViewToggle({ mode, onToggle }: ViewToggleProps) {
  return (
    <div className="flex items-center glass rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => onToggle('citizen')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium transition-all ${
          mode === 'citizen'
            ? 'bg-primary/15 text-primary'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <User className="h-3 w-3" />
        Citizen
      </button>
      <div className="w-px h-5 bg-border/30" />
      <button
        type="button"
        onClick={() => onToggle('admin')}
        className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium transition-all ${
          mode === 'admin'
            ? 'bg-primary/15 text-primary'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        <ShieldCheck className="h-3 w-3" />
        Admin
      </button>
    </div>
  )
}
