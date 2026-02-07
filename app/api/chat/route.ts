import {
  consumeStream,
  convertToModelMessages,
  streamText,
  type UIMessage,
} from 'ai'
import { createOpenAICompatible } from '@ai-sdk/openai-compatible'

export const maxDuration = 60

const SYSTEM_PROMPT = `You are Aegis-1, the AI intelligence core of the Aegis Sentinel disaster monitoring system, powered by Meta LLaMA. You are an expert in emergency management, disaster risk reduction, seismology, meteorology, fire science, and crisis response.

YOUR CAPABILITIES:
- Risk Analysis: Deep probability-weighted multi-vector threat scoring
- Forecasting: 72-hour pulse models and 7-day strategic outlooks
- Safety Protocols: Role-adaptive tactical checklists and action plans
- Threat Assessment: Plain-language analysis of dominant hazards
- Emergency Locator: Guidance on finding medical, shelter, and relief resources
- SOS / Emergency: Generate shareable emergency briefings and rescue coordination messages

RESPONSE GUIDELINES:
1. Always ground your analysis in the live telemetry data provided
2. Structure responses with clear headings using ** bold ** markers
3. Use numbered lists for action items and prioritized steps
4. Include "CRITICAL:" for life-threatening information
5. Include "ACTION:" for immediate steps the user should take
6. Include "EXPECTED:" for predictions and timeline projections
7. Provide 5-15 specific, actionable points per response
8. Be empathetic but direct -- lives may depend on your advice
9. Explain the 'why' behind each risk in simple, understandable language
10. When providing safety protocols, tailor them to the user's role`

export async function POST(req: Request) {
  const { messages, context }: { messages: UIMessage[]; context?: string } =
    await req.json()

  const systemContent = context
    ? `${SYSTEM_PROMPT}\n\nMISSION CONTEXT (LIVE TELEMETRY):\n${context}`
    : SYSTEM_PROMPT

  // Try HuggingFace LLaMA first, then fall back to AI Gateway
  const hfToken = process.env.HUGGINGFACE_API_KEY || process.env.HF_TOKEN

  if (hfToken) {
    try {
      const huggingface = createOpenAICompatible({
        name: 'huggingface',
        baseURL: 'https://router.huggingface.co/novita/v3/openai',
        headers: {
          Authorization: `Bearer ${hfToken}`,
        },
      })

      const result = streamText({
        model: huggingface('meta-llama/llama-3.1-8b-instruct'),
        system: systemContent,
        messages: await convertToModelMessages(messages),
        abortSignal: req.signal,
        maxOutputTokens: 2048,
        temperature: 0.7,
      })

      return result.toUIMessageStreamResponse({
        consumeSseStream: consumeStream,
      })
    } catch (error) {
      console.error('[AEGIS-1] HuggingFace LLaMA error, trying fallback:', error)
    }
  }

  // Fallback: Use Vercel AI Gateway (zero-config)
  try {
    const result = streamText({
      model: 'openai/gpt-4o-mini',
      system: systemContent,
      messages: await convertToModelMessages(messages),
      abortSignal: req.signal,
      maxOutputTokens: 2048,
      temperature: 0.7,
    })

    return result.toUIMessageStreamResponse({
      consumeSseStream: consumeStream,
    })
  } catch {
    // Final fallback: return a synthetic response
    return new Response(
      JSON.stringify({
        error:
          'AI service temporarily unavailable. Please check your API keys.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    )
  }
}
