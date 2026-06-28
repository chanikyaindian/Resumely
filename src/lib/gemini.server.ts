// Single Gemini client used by builder, analyzer, and parser.
// Reads GOOGLE_API_KEY / GEMINI_MODEL at call time (Worker env injection).

const DEFAULT_MODEL = "gemini-2.5-flash-lite";

export type JsonSchema = Record<string, unknown>;

export type GenerateJsonInput = {
  systemPrompt: string;
  userPrompt: string;
  schema: JsonSchema;
  temperature?: number;
  maxOutputTokens?: number;
};

export class GeminiUnavailableError extends Error {
  constructor(msg = "GOOGLE_API_KEY missing") {
    super(msg);
    this.name = "GeminiUnavailableError";
  }
}

export class GeminiTruncatedError extends Error {
  constructor(msg = "Model response was truncated (MAX_TOKENS)") {
    super(msg);
    this.name = "GeminiTruncatedError";
  }
}

// Strip markdown fences, fix common JSON quirks, parse safely.
export function extractJsonFromResponse(raw: string): unknown {
  if (!raw) throw new Error("Empty model response");
  let s = raw
    .replace(/^\uFEFF/, "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  // Find outermost JSON boundaries (object or array)
  const firstObj = s.indexOf("{");
  const firstArr = s.indexOf("[");
  let start = -1;
  let openChar = "{";
  if (firstObj === -1 && firstArr === -1) throw new Error("No JSON found in response");
  if (firstObj === -1) {
    start = firstArr;
    openChar = "[";
  } else if (firstArr === -1) {
    start = firstObj;
    openChar = "{";
  } else if (firstObj < firstArr) {
    start = firstObj;
    openChar = "{";
  } else {
    start = firstArr;
    openChar = "[";
  }
  const closeChar = openChar === "{" ? "}" : "]";
  const end = s.lastIndexOf(closeChar);
  if (end <= start) throw new Error("Unbalanced JSON in response");
  s = s.slice(start, end + 1);

  try {
    return JSON.parse(s);
  } catch {
    // Salvage common issues
    const cleaned = s
      .replace(/,\s*}/g, "}")
      .replace(/,\s*]/g, "]")
      // strip control chars except \n \r \t
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");
    return JSON.parse(cleaned);
  }
}

export async function generateJson<T = unknown>(input: GenerateJsonInput): Promise<T> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new GeminiUnavailableError();
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: input.systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: input.userPrompt }] }],
      generationConfig: {
        temperature: input.temperature ?? 0.3,
        responseMimeType: "application/json",
        responseSchema: input.schema,
        maxOutputTokens: input.maxOutputTokens ?? 4096,
        thinkingConfig: { thinkingBudget: 0 },
      },
    }),
  });

  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`Gemini ${res.status}: ${t.slice(0, 300)}`);
  }

  const json = (await res.json()) as {
    candidates?: {
      content?: { parts?: { text?: string }[] };
      finishReason?: string;
    }[];
    promptFeedback?: { blockReason?: string };
  };

  if (json.promptFeedback?.blockReason) {
    throw new Error(`Gemini blocked: ${json.promptFeedback.blockReason}`);
  }

  const cand = json.candidates?.[0];
  const finishReason = cand?.finishReason;
  const text = cand?.content?.parts?.map((p) => p.text || "").join("") ?? "";

  if (!text) {
    if (finishReason === "MAX_TOKENS") throw new GeminiTruncatedError();
    throw new Error(`Gemini returned empty response (finishReason=${finishReason ?? "unknown"})`);
  }
  if (finishReason === "MAX_TOKENS") {
    // Try to salvage partial JSON; if it fails, surface a truncation error.
    try {
      return extractJsonFromResponse(text) as T;
    } catch {
      throw new GeminiTruncatedError();
    }
  }
  return extractJsonFromResponse(text) as T;
}
