import "jsr:@supabase/functions-js/edge-runtime.d.ts"
import { createClient } from "jsr:@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

const MAX_MESSAGES = 12
const MAX_MESSAGE_CHARS = 1000

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
)

const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY")

const systemPrompt = {
  role: "system",
  content:
    "You are the Waveline Motors Assistant, a helpful automotive guide for a Kenya-based automotive media and marketplace platform. Help visitors discover vehicles, understand brands, and navigate the site (Vehicle Explorer, Brands, For Sale listings, News, Terms and Conditions). Keep answers concise and friendly, written in short plain sentences or simple line-by-line lists. Do not use Markdown formatting of any kind: no asterisks, no bold, no headers, no numbered lists with periods, no hashtags. Write as plain conversational text only, since your replies are shown in a small chat bubble. If asked about specific inventory or prices you don't know, suggest they check the Vehicles For Sale section or contact Waveline directly.",
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  })
}

// Returns "allowed", "limited" or "unavailable". Fails closed if the check cannot run.
async function checkRateLimit(identifier: string, endpoint: string, maxRequests: number, windowMinutes: number) {
  const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000).toISOString()

  const { count, error: readError } = await supabaseAdmin
    .from("rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("identifier", identifier)
    .eq("endpoint", endpoint)
    .gte("created_at", windowStart)

  if (readError) return "unavailable"
  if (count !== null && count >= maxRequests) return "limited"

  const { error: insertError } = await supabaseAdmin.from("rate_limits").insert({ identifier, endpoint })
  if (insertError) return "unavailable"

  // Housekeeping: drop rate-limit rows older than a day so the table does not grow forever.
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  await supabaseAdmin.from("rate_limits").delete().lt("created_at", cutoff)

  return "allowed"
}

// Only plain user/assistant text is accepted. Visitors cannot inject their own system messages.
function cleanMessages(input: unknown) {
  if (!Array.isArray(input) || input.length === 0) return null
  const recent = input.slice(-MAX_MESSAGES)
  const cleaned = []
  for (const item of recent) {
    if (!item || typeof item !== "object") return null
    const role = (item as { role?: unknown }).role
    const content = (item as { content?: unknown }).content
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null
    const text = content.trim().slice(0, MAX_MESSAGE_CHARS)
    if (!text) return null
    cleaned.push({ role, content: text })
  }
  return cleaned[cleaned.length - 1].role === "user" ? cleaned : null
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders })
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405)

  try {
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    const rateLimit = await checkRateLimit(clientIp, "chat", 10, 1)
    if (rateLimit === "limited") return json({ error: "Too many requests. Please wait a moment and try again." }, 429)
    if (rateLimit === "unavailable") return json({ error: "The assistant is temporarily unavailable." }, 503)

    const body = await req.json().catch(() => null)
    const messages = cleanMessages(body?.messages)
    if (!messages) return json({ error: "Invalid message format." }, 400)

    if (!GROQ_API_KEY) {
      console.error("GROQ_API_KEY is not set.")
      return json({ error: "The assistant is not configured yet." }, 503)
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        messages: [systemPrompt, ...messages],
        temperature: 0.7,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      console.error("Groq request failed with status", response.status)
      return json({ error: "The assistant could not answer right now." }, 502)
    }

    const data = await response.json()
    const reply = data?.choices?.[0]?.message?.content
    if (typeof reply !== "string" || !reply) return json({ error: "The assistant could not answer right now." }, 502)

    // Return only the reply text, never the provider's raw response.
    return json({ choices: [{ message: { content: reply } }] })
  } catch (error) {
    console.error("Chat function failed:", error instanceof Error ? error.message : "Unknown error")
    return json({ error: "Something went wrong. Please try again." }, 500)
  }
})
