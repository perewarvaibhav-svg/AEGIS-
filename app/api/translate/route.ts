export async function POST(req: Request) {
  try {
    const { text, targetLang } = await req.json()

    if (!text || !targetLang || targetLang === 'en') {
      return Response.json({ translated: text })
    }

    // Use MyMemory free translation API (no key required, 5000 chars/day)
    const encodedText = encodeURIComponent(text.slice(0, 500))
    const url = `https://api.mymemory.translated.net/get?q=${encodedText}&langpair=en|${targetLang}`

    const res = await fetch(url, { signal: AbortSignal.timeout(5000) })

    if (res.ok) {
      const data = await res.json()
      const translated = data?.responseData?.translatedText
      if (translated && translated !== text) {
        return Response.json({ translated })
      }
    }

    return Response.json({ translated: text })
  } catch {
    return Response.json({ translated: '' })
  }
}
