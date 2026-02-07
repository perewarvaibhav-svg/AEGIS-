import React from "react"
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'

const _inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const _jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains' })

export const metadata: Metadata = {
  title: 'Aegis Sentinel - AI Disaster Mission Control',
  description: 'LLaMA-powered ML disaster risk prediction system with 12 intelligence modules: threat analysis, 72-hour forecasting, safety checklists, cascade chains, offline mode, and real-time satellite monitoring.',
  keywords: ['disaster', 'emergency', 'AI', 'LLaMA', 'risk prediction', 'safety', 'mission control'],
}

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${_inter.variable} ${_jetbrains.variable}`}>
      <body className="font-sans antialiased min-h-screen bg-background">{children}</body>
    </html>
  )
}
