import OpenAI from "openai";
import { SYSTEM_PROMPT } from "@/lib/prompt";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1", // OpenAI-compatible; swap for any provider
});

// Basic in-memory rate limit (use Upstash/Redis on serverless for real limits)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10; // 10 requests/min/IP
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (limited(ip)) return new Response("Too many requests. Try again in a minute.", { status: 429 });

  let body: any;
  try { body = await req.json(); } catch { return new Response("Bad request", { status: 400 }); }
  if (!Array.isArray(body?.messages)) return new Response("Bad request", { status: 400 });

  // Only user/assistant roles, capped length, last 12 turns: the client can never inject a system message.
  const messages = body.messages
    .filter((m: any) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-12)
    .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  if (!messages.length) return new Response("Bad request", { status: 400 });

  const completion = await client.chat.completions.create({
    model: process.env.LLM_MODEL ?? "llama-3.3-70b-versatile",
    temperature: 0.2, // low = fewer inventions
    max_tokens: 500,
    stream: true,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
  });

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const part of completion) {
          const t = part.choices[0]?.delta?.content;
          if (t) controller.enqueue(enc.encode(t));
        }
      } catch {
        controller.enqueue(enc.encode("\n\n_Connection interrupted. Please retry._"));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache, no-transform" },
  });
}
