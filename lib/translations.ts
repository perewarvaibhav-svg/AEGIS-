// Aegis Sentinel - Translation Engine
// Client-side translation using LibreTranslate-compatible endpoint
// with in-memory caching for performance

export interface LanguageOption {
  name: string
  code: string
  region: 'india' | 'global'
}

export const LANGUAGES: LanguageOption[] = [
  // Indian Languages
  { name: 'English (Indian)', code: 'en', region: 'india' },
  { name: 'Hindi', code: 'hi', region: 'india' },
  { name: 'Bengali', code: 'bn', region: 'india' },
  { name: 'Telugu', code: 'te', region: 'india' },
  { name: 'Marathi', code: 'mr', region: 'india' },
  { name: 'Tamil', code: 'ta', region: 'india' },
  { name: 'Urdu', code: 'ur', region: 'india' },
  { name: 'Gujarati', code: 'gu', region: 'india' },
  { name: 'Kannada', code: 'kn', region: 'india' },
  { name: 'Malayalam', code: 'ml', region: 'india' },
  { name: 'Punjabi', code: 'pa', region: 'india' },
  { name: 'Nepali', code: 'ne', region: 'india' },
  // Global Languages
  { name: 'English (International)', code: 'en', region: 'global' },
  { name: 'Spanish', code: 'es', region: 'global' },
  { name: 'French', code: 'fr', region: 'global' },
  { name: 'German', code: 'de', region: 'global' },
  { name: 'Chinese (Simplified)', code: 'zh', region: 'global' },
  { name: 'Japanese', code: 'ja', region: 'global' },
  { name: 'Russian', code: 'ru', region: 'global' },
  { name: 'Arabic', code: 'ar', region: 'global' },
  { name: 'Portuguese', code: 'pt', region: 'global' },
  { name: 'Italian', code: 'it', region: 'global' },
  { name: 'Korean', code: 'ko', region: 'global' },
  { name: 'Turkish', code: 'tr', region: 'global' },
  { name: 'Dutch', code: 'nl', region: 'global' },
  { name: 'Indonesian', code: 'id', region: 'global' },
  { name: 'Vietnamese', code: 'vi', region: 'global' },
  { name: 'Thai', code: 'th', region: 'global' },
  { name: 'Polish', code: 'pl', region: 'global' },
  { name: 'Ukrainian', code: 'uk', region: 'global' },
  { name: 'Swahili', code: 'sw', region: 'global' },
]

// Embedded translation dictionaries for common UI strings
// This provides instant offline translation for critical UI elements
const STATIC_TRANSLATIONS: Record<string, Record<string, string>> = {
  hi: {
    'Weather Telemetry': 'मौसम टेलीमेट्री',
    'Satellite Risk Scan': 'उपग्रह जोखिम स्कैन',
    'TEMP': 'तापमान',
    'PRESSURE': 'दबाव',
    'HUMIDITY': 'आर्द्रता',
    'WIND': 'हवा',
    'VISIBILITY': 'दृश्यता',
    'AQI': 'वायु गुणवत्ता',
    'UV': 'यूवी',
    'SUNRISE': 'सूर्योदय',
    'SUNSET': 'सूर्यास्त',
    'LOCAL TIME': 'स्थानीय समय',
    'Overview': 'अवलोकन',
    'Forecast': 'पूर्वानुमान',
    'Threat Map': 'खतरे का नक्शा',
    'Cascade': 'श्रृंखला',
    'Aegis-1': 'एजिस-1',
    'Community': 'समुदाय',
    'Family': 'परिवार',
    'History': 'इतिहास',
    'Supplies': 'आपूर्ति',
    'MISSION ACTIVE': 'मिशन सक्रिय',
    'STANDBY': 'प्रतीक्षा',
    'Analyze Risk': 'जोखिम विश्लेषण',
    'Safety Protocols': 'सुरक्षा प्रोटोकॉल',
    'SOS Guidance': 'SOS मार्गदर्शन',
    'Survival Kit': 'उत्तरजीविता किट',
    'Emergency Locator': 'आपातकालीन स्थान',
    'Escape Route': 'भागने का रास्ता',
    'Flood': 'बाढ़',
    'Heatwave': 'लू',
    'Cyclone': 'चक्रवात',
    'Drought': 'सूखा',
    'Landslide': 'भूस्खलन',
    'Wildfire': 'जंगल की आग',
    'Avalanche': 'हिमस्खलन',
    'Seismic': 'भूकंपीय',
    'Tsunami': 'सुनामी',
    'Volcano': 'ज्वालामुखी',
    'Select Language': 'भाषा चुनें',
    'Export PDF Report': 'पीडीएफ रिपोर्ट निर्यात',
    'Dark Mode': 'डार्क मोड',
    'Light Mode': 'लाइट मोड',
  },
  es: {
    'Weather Telemetry': 'Telemetria Meteorologica',
    'Satellite Risk Scan': 'Escaneo de Riesgo Satelital',
    'TEMP': 'TEMP',
    'PRESSURE': 'PRESION',
    'HUMIDITY': 'HUMEDAD',
    'WIND': 'VIENTO',
    'VISIBILITY': 'VISIBILIDAD',
    'Overview': 'Vista General',
    'Forecast': 'Pronostico',
    'Threat Map': 'Mapa de Amenazas',
    'Cascade': 'Cascada',
    'Community': 'Comunidad',
    'Family': 'Familia',
    'History': 'Historia',
    'Supplies': 'Suministros',
    'Flood': 'Inundacion',
    'Heatwave': 'Ola de Calor',
    'Cyclone': 'Ciclon',
    'Drought': 'Sequia',
    'Landslide': 'Deslizamiento',
    'Wildfire': 'Incendio Forestal',
    'Avalanche': 'Avalancha',
    'Seismic': 'Sismico',
    'Tsunami': 'Tsunami',
    'Volcano': 'Volcan',
    'Select Language': 'Seleccionar Idioma',
    'Export PDF Report': 'Exportar Informe PDF',
  },
  fr: {
    'Weather Telemetry': 'Telemetrie Meteorologique',
    'Satellite Risk Scan': 'Analyse de Risque Satellite',
    'Overview': 'Vue d\'ensemble',
    'Forecast': 'Previsions',
    'Threat Map': 'Carte des Menaces',
    'Cascade': 'Cascade',
    'Community': 'Communaute',
    'Family': 'Famille',
    'History': 'Histoire',
    'Supplies': 'Fournitures',
    'Flood': 'Inondation',
    'Heatwave': 'Canicule',
    'Cyclone': 'Cyclone',
    'Drought': 'Secheresse',
    'Landslide': 'Glissement de terrain',
    'Wildfire': 'Feu de foret',
    'Select Language': 'Choisir la Langue',
    'Export PDF Report': 'Exporter le Rapport PDF',
  },
  de: {
    'Weather Telemetry': 'Wetter-Telemetrie',
    'Satellite Risk Scan': 'Satelliten-Risiko-Scan',
    'Overview': 'Ubersicht',
    'Forecast': 'Vorhersage',
    'Threat Map': 'Bedrohungskarte',
    'Flood': 'Uberschwemmung',
    'Heatwave': 'Hitzewelle',
    'Cyclone': 'Zyklon',
    'Select Language': 'Sprache wahlen',
  },
  ja: {
    'Weather Telemetry': '気象テレメトリ',
    'Satellite Risk Scan': '衛星リスクスキャン',
    'Overview': '概要',
    'Forecast': '予測',
    'Threat Map': '脅威マップ',
    'Flood': '洪水',
    'Heatwave': '熱波',
    'Cyclone': 'サイクロン',
    'Earthquake': '地震',
    'Select Language': '言語を選択',
  },
  ar: {
    'Weather Telemetry': 'قياس الطقس عن بعد',
    'Satellite Risk Scan': 'مسح المخاطر بالأقمار الصناعية',
    'Overview': 'نظرة عامة',
    'Forecast': 'التوقعات',
    'Flood': 'فيضان',
    'Heatwave': 'موجة حر',
    'Select Language': 'اختر اللغة',
  },
  bn: {
    'Weather Telemetry': 'আবহাওয়া টেলিমেট্রি',
    'Satellite Risk Scan': 'স্যাটেলাইট ঝুঁকি স্ক্যান',
    'Overview': 'সংক্ষিপ্ত বিবরণ',
    'Forecast': 'পূর্বাভাস',
    'Flood': 'বন্যা',
    'Heatwave': 'তাপপ্রবাহ',
    'Cyclone': 'ঘূর্ণিঝড়',
    'Select Language': 'ভাষা নির্বাচন করুন',
  },
  ta: {
    'Weather Telemetry': 'வானிலை டெலிமெட்ரி',
    'Satellite Risk Scan': 'செயற்கைக்கோள் ஆபத்து ஸ்கேன்',
    'Overview': 'மேலோட்டம்',
    'Forecast': 'முன்னறிவிப்பு',
    'Flood': 'வெள்ளம்',
    'Heatwave': 'வெப்ப அலை',
    'Select Language': 'மொழியை தேர்வு செய்',
  },
  te: {
    'Weather Telemetry': 'వాతావరణ టెలిమెట్రీ',
    'Satellite Risk Scan': 'ఉపగ్రహ ప్రమాద స్కాన్',
    'Flood': 'వరద',
    'Heatwave': 'ఉష్ణ తరంగం',
    'Select Language': 'భాషను ఎంచుకోండి',
  },
  mr: {
    'Weather Telemetry': 'हवामान टेलिमेट्री',
    'Satellite Risk Scan': 'उपग्रह धोका स्कॅन',
    'Flood': 'पूर',
    'Heatwave': 'उष्णतेची लाट',
    'Select Language': 'भाषा निवडा',
  },
}

// In-memory cache for dynamic translations
const translationCache = new Map<string, string>()

/**
 * Translate text using static dictionary (instant) with API fallback
 */
export function translate(text: string, targetLang: string): string {
  if (!text || targetLang === 'en') return text

  // Check static dictionary first
  const staticDict = STATIC_TRANSLATIONS[targetLang]
  if (staticDict?.[text]) return staticDict[text]

  // Check cache
  const cacheKey = `${targetLang}:${text}`
  const cached = translationCache.get(cacheKey)
  if (cached) return cached

  // Return original for now - async translation happens via API
  return text
}

/**
 * Async translation via API route for longer/dynamic text
 */
export async function translateAsync(text: string, targetLang: string): Promise<string> {
  if (!text || targetLang === 'en') return text

  // Check static first
  const staticDict = STATIC_TRANSLATIONS[targetLang]
  if (staticDict?.[text]) return staticDict[text]

  // Check cache
  const cacheKey = `${targetLang}:${text}`
  const cached = translationCache.get(cacheKey)
  if (cached) return cached

  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLang }),
    })
    if (res.ok) {
      const data = await res.json()
      if (data.translated) {
        translationCache.set(cacheKey, data.translated)
        return data.translated
      }
    }
  } catch {
    // Silently fail - return original
  }

  return text
}

/**
 * Batch translate multiple strings at once
 */
export function translateBatch(texts: string[], targetLang: string): string[] {
  if (targetLang === 'en') return texts
  return texts.map((t) => translate(t, targetLang))
}

/**
 * Get emergency numbers by country code
 */
export const COUNTRY_EMERGENCY_NUMBERS: Record<string, { police: string; ambulance: string; fire: string }> = {
  IN: { police: '100', ambulance: '108', fire: '101' },
  US: { police: '911', ambulance: '911', fire: '911' },
  UK: { police: '999', ambulance: '999', fire: '999' },
  AU: { police: '000', ambulance: '000', fire: '000' },
  JP: { police: '110', ambulance: '119', fire: '119' },
  DE: { police: '110', ambulance: '112', fire: '112' },
  FR: { police: '17', ambulance: '15', fire: '18' },
  BR: { police: '190', ambulance: '192', fire: '193' },
  CN: { police: '110', ambulance: '120', fire: '119' },
  RU: { police: '102', ambulance: '103', fire: '101' },
}
