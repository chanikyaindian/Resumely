import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getDb } from "./mongo.server";
import { generateJson, GeminiUnavailableError } from "./gemini.server";
import { emptyProfile, type Profile } from "./types-profile";

const inputSchema = z.object({
  text: z.string().min(40).max(60000),
  hash: z.string().min(8).max(128),
});

const SYS = `Extract a candidate resume into strict JSON. Never invent. Omit empty fields. Group skills into 3-5 categories.`;

const SCHEMA = {
  type: "object",
  properties: {
    personal: {
      type: "object",
      properties: {
        name: { type: "string" },
        headline: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        location: { type: "string" },
        linkedin: { type: "string" },
        github: { type: "string" },
        portfolio: { type: "string" },
        summary: { type: "string" },
      },
    },
    education: {
      type: "array",
      items: {
        type: "object",
        properties: {
          degree: { type: "string" },
          school: { type: "string" },
          dates: { type: "string" },
          details: { type: "string" },
        },
      },
    },
    experience: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          company: { type: "string" },
          location: { type: "string" },
          dates: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
        },
      },
    },
    projects: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          tech: { type: "string" },
          description: { type: "string" },
          link: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
        },
      },
    },
    skillCategories: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          items: { type: "array", items: { type: "string" } },
        },
      },
    },
    activities: { type: "array", items: { type: "string" } },
  },
};

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

function normalize(raw: any): Profile {
  const empty = emptyProfile();
  const p = raw?.personal ?? {};
  return {
    personal: { ...empty.personal, ...Object.fromEntries(
      Object.entries(p).filter(([, v]) => typeof v === "string"),
    ) },
    education: (raw?.education ?? []).map((e: any) => ({
      id: uid(),
      degree: e?.degree ?? "",
      school: e?.school ?? "",
      dates: e?.dates ?? "",
      details: e?.details ?? "",
    })),
    experience: (raw?.experience ?? []).map((e: any) => ({
      id: uid(),
      title: e?.title ?? "",
      company: e?.company ?? "",
      location: e?.location ?? "",
      dates: e?.dates ?? "",
      bullets: Array.isArray(e?.bullets) ? e.bullets.filter(Boolean).map(String) : [],
    })),
    projects: (raw?.projects ?? []).map((p: any) => ({
      id: uid(),
      name: p?.name ?? "",
      tech: p?.tech ?? "",
      description: p?.description ?? "",
      link: p?.link ?? "",
      bullets: Array.isArray(p?.bullets) ? p.bullets.filter(Boolean).map(String) : [],
    })),
    skillCategories: (raw?.skillCategories ?? []).map((c: any) => ({
      id: uid(),
      label: c?.label ?? "Skills",
      items: Array.isArray(c?.items)
        ? Array.from(new Set(c.items.filter(Boolean).map((s: any) => String(s).trim())))
        : [],
    })),
    activities: (raw?.activities ?? []).map((t: any) => ({
      id: uid(),
      text: typeof t === "string" ? t : t?.text ?? "",
    })).filter((a: any) => a.text),
  };
}

export type ParseResult = { profile: Profile; cached: boolean; isDemo: boolean; error?: string };

export const parseResumeText = createServerFn({ method: "POST" })
  .inputValidator((i: unknown) => inputSchema.parse(i))
  .handler(async ({ data }): Promise<ParseResult> => {
    try {
      const db = await getDb();
      const col = db.collection("parse_cache");
      const hit = await col.findOne({ hash: data.hash });
      if (hit?.profile) {
        return { profile: normalize(hit.profile), cached: true, isDemo: false };
      }
      let parsed: any;
      try {
        parsed = await generateJson({
          systemPrompt: SYS,
          userPrompt: `=== RESUME TEXT ===\n${data.text.slice(0, 24000)}\n\nReturn JSON.`,
          schema: SCHEMA,
          temperature: 0.1,
          maxOutputTokens: 8192,
        });
      } catch (e) {
        if (e instanceof GeminiUnavailableError) {
          return { profile: emptyProfile(), cached: false, isDemo: true, error: "AI key missing" };
        }
        throw e;
      }
      const profile = normalize(parsed);
      await col.updateOne(
        { hash: data.hash },
        { $set: { hash: data.hash, profile: parsed, createdAt: new Date() } },
        { upsert: true },
      );
      return { profile, cached: false, isDemo: false };
    } catch (err) {
      return {
        profile: emptyProfile(),
        cached: false,
        isDemo: true,
        error: err instanceof Error ? err.message : String(err),
      };
    }
  });
