import { NextRequest } from "next/server";
import { successResponse } from "@/lib/api-response";
import { prisma } from "@/lib/prisma";

const correctionCache = new Map<string, { corrected: string; isCorrected: boolean }>();

export async function POST(req: NextRequest) {
  try {
    const text = await req.text();
    if (!text || text.trim() === "") {
      return successResponse({ original: "", corrected: "", isCorrected: false, suggestions: [] });
    }

    const { query } = JSON.parse(text);
    console.log("🔥 [SPELL-CHECK API] Received search query:", query);

    if (!query || typeof query !== "string" || query.trim().length < 4) {
      return successResponse({ original: query, corrected: query, isCorrected: false, suggestions: [] });
    }

    const normalized = query.trim().toLowerCase();

    // Serve from cache
    if (correctionCache.has(normalized)) {
      const cached = correctionCache.get(normalized)!;
      return successResponse({
        original: query, corrected: cached.corrected,
        isCorrected: cached.isCorrected, suggestions: [],
      });
    }

    // Call Groq
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "qwen/qwen3.8-27b",
        max_tokens: 50,
        temperature: 0,
        messages: [
          {
            role: "system",
            content: `You are a spell-checker for a Pakistani e-commerce search bar.
Fix ALL clear English spelling mistakes.
Common categories: past papers,notes,resources,SLOs,slos,practical,notebook.
Do NOT change brand names, slang, or abbreviations (mic, cam, earbuds).
Return ONLY a raw JSON object, no markdown, no explanation.
Format: {"corrected":"fixed query","isCorrected":true|false}

Examples:
"buckit" → {"corrected":"bucket","isCorrected":true}
"scisors" → {"corrected":"scissors","isCorrected":true}
"samsng" → {"corrected":"samsung","isCorrected":true}
"iphone" → {"corrected":"iphone","isCorrected":false}
"mic" → {"corrected":"mic","isCorrected":false}`
          },
          {
            role: "user",
            content: `Spell-check: "${query}"`
          }
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error("Groq error:", response.status, errBody); 
      return successResponse({ 
        original: query, 
        corrected: query, 
        isCorrected: false, 
        suggestions: [],
        debug: { groqStatus: response.status, groqError: errBody }
      });
    }

    const data = await response.json();
    const rawText = data.choices?.[0]?.message?.content?.trim() || "";

    // Strip markdown fences if present
    const cleanText = rawText.replace(/```json\n?|```\n?/g, "").trim();

    let corrected = query;
    let isCorrected = false;

    try {
      const parsed = JSON.parse(cleanText);
      corrected   = parsed.corrected || query;
      isCorrected = parsed.isCorrected === true && corrected.toLowerCase() !== normalized;
    } catch {
      console.error("JSON parse failed:", rawText);
    }

    // Only cache successful results
    if (cleanText) {
      correctionCache.set(normalized, { corrected, isCorrected });
      if (correctionCache.size > 500) {
        const firstKey = correctionCache.keys().next().value;
        if (firstKey) correctionCache.delete(firstKey);
      }
    }

    // Fetch related suggestions from search logs
    const related = await prisma.searchLog.findMany({
      where: {
        query: { contains: corrected.split(" ")[0], mode: "insensitive" },
        NOT:   { query: normalized },
      },
      orderBy: { resultsCount: "desc" },
      take: 5,
      select: { query: true },
      distinct: ["query"],
    });

    const suggestions = related.map((r) => r.query).filter(Boolean).slice(0, 4);

    return successResponse({ 
      original: query, 
      corrected, 
      isCorrected, 
      suggestions,
      debug: { rawText, parsedError: false } 
    });

  } catch (error: any) {
    console.error("Spell check error:", error);
    return successResponse({ 
      original: "", 
      corrected: "", 
      isCorrected: false, 
      suggestions: [],
      debug: { error: error.message }
    });
  }
}

