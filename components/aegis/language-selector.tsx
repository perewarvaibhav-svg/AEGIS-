'use client'

import { useState } from 'react'
import { Globe, ChevronDown, Check } from 'lucide-react'
import { LANGUAGES, type LanguageOption } from '@/lib/translations'

interface LanguageSelectorProps {
  currentLang: string
  onChangeLang: (code: string) => void
}

export function LanguageSelector({ currentLang, onChangeLang }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false)
  const [region, setRegion] = useState<'india' | 'global'>('india')

  const filteredLangs = LANGUAGES.filter((l) => l.region === region)
  const currentName = LANGUAGES.find((l) => l.code === currentLang)?.name ?? 'English'

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground bg-secondary/50 hover:bg-secondary transition-all"
      >
        <Globe className="h-3.5 w-3.5 text-primary" />
        <span className="max-w-[80px] truncate">{currentName}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-56 glass rounded-xl overflow-hidden shadow-2xl border border-border/30">
            {/* Region Tabs */}
            <div className="flex border-b border-border/30">
              <button
                type="button"
                onClick={() => setRegion('india')}
                className={`flex-1 text-[10px] font-mono py-2 tracking-wider transition-colors ${
                  region === 'india' ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                INDIA
              </button>
              <button
                type="button"
                onClick={() => setRegion('global')}
                className={`flex-1 text-[10px] font-mono py-2 tracking-wider transition-colors ${
                  region === 'global' ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                GLOBAL
              </button>
            </div>

            {/* Language List */}
            <div className="max-h-56 overflow-y-auto p-1">
              {filteredLangs.map((lang) => (
                <button
                  key={`${lang.region}-${lang.code}-${lang.name}`}
                  type="button"
                  onClick={() => {
                    onChangeLang(lang.code)
                    setOpen(false)
                  }}
                  className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors ${
                    currentLang === lang.code
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground/80 hover:bg-secondary/80'
                  }`}
                >
                  <span>{lang.name}</span>
                  {currentLang === lang.code && <Check className="h-3 w-3 text-primary" />}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
