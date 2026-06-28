import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireAuth } from "./auth-middleware";
import { getDb } from "./mongo.server";
import { emptyProfile, type Profile } from "./types-profile";
import type { TailoredResume } from "./types";
import { generateJson, GeminiUnavailableError } from "./gemini.server";

const inputSchema = z.object({
  jobDescription: z.string().min(20).max(20000),
});

const MAX_PROJECTS = 2;

const SYS = `You are an expert resume writer producing ATS-friendly, JD-tailored resumes.
Output STRICT JSON matching the schema. No markdown, no commentary.

Hard rules:
- Use ONLY facts present in PROFILE. Never invent employers, dates, titles, schools, metrics, or skills.
- Do NOT copy profile text verbatim. REWRITE every bullet and the summary to be punchy, quantified, and aligned with the JOB DESCRIPTION's language, keywords, and priorities.
- Bullet format: strong action verb + what was done + impact/metric + tech used. Keep each bullet under 220 chars.
- Pick AT MOST ${MAX_PROJECTS} projects — the two most relevant to the JD. Drop everything else.
- For experience: keep dates/employers/titles exact, but rewrite bullets to emphasize JD-relevant work.
- Skills: only include skills the PROFILE supports AND that match or relate to the JD. Group into 3-5 clean categories.
- Summary: 2-3 sentences, role-targeted, no buzzword soup.`;

const SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string" },
    summary: { type: "string" },
    skillCategories: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          items: { type: "array", items: { type: "string" } },
        },
        required: ["label", "items"],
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
        required: ["title", "company", "dates", "bullets"],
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
        required: ["degree", "school"],
      },
    },
    projects: {
      type: "array",
      maxItems: MAX_PROJECTS,
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          tech: { type: "string" },
          description: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
        },
        required: ["name", "bullets"],
      },
    },
    leadership: { type: "array", items: { type: "string" } },
  },
  required: ["summary", "skillCategories", "education", "projects"],
};

function buildContact(p: Profile["personal"]) {
  return [p.location, p.email, p.phone, p.linkedin, p.github, p.portfolio]
    .filter(Boolean)
    .join(" | ");
}

// Slim profile to the bare minimum we send to Gemini (saves tokens, lowers latency).
function slimProfile(p: Profile) {
  const trim = (s: string, n = 280) => (s && s.length > n ? s.slice(0, n) : s || "");
  return {
    name: p.personal.name,
    headline: p.personal.headline,
    summary: trim(p.personal.summary, 400),
    skills: p.skillCategories.map((c) => ({ label: c.label, items: c.items.slice(0, 30) })),
    education: p.education.map((e) => ({
      degree: e.degree,
      school: e.school,
      dates: e.dates,
      details: trim(e.details, 120),
    })),
    experience: p.experience.map((e) => ({
      title: e.title,
      company: e.company,
      location: e.location,
      dates: e.dates,
      bullets: e.bullets.slice(-6).map((b) => trim(b)),
    })),
    projects: p.projects.map((pr) => ({
      name: pr.name,
      tech: pr.tech,
      description: trim(pr.description, 220),
      bullets: pr.bullets.slice(-5).map((b) => trim(b)),
    })),
    activities: p.activities.map((a) => trim(a.text, 180)),
  };
}

export type BuilderResult = {
  resume: TailoredResume;
  isDemo: boolean;
  error?: string;
};

export const buildResumeFromProfile = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data, context }): Promise<BuilderResult> => {
    const db = await getDb();
    const doc = await db.collection("profiles").findOne({ userId: context.user.id });
    const empty = emptyProfile();
    const profile: Profile = doc
      ? {
          personal: { ...empty.personal, ...(doc.personal ?? {}) },
          education: doc.education ?? [],
          experience: doc.experience ?? [],
          projects: doc.projects ?? [],
          skillCategories: doc.skillCategories ?? [],
          activities: doc.activities ?? [],
        }
      : empty;

    const contact = buildContact(profile.personal);
    const fallback: TailoredResume = {
      name: profile.personal.name || context.user.name,
      headline: profile.personal.headline,
      contact,
      summary: profile.personal.summary,
      skills: profile.skillCategories.flatMap((c) => c.items),
      skillCategories: profile.skillCategories.map(({ label, items }) => ({ label, items })),
      experience: profile.experience.map((e) => ({
        title: e.title,
        company: e.company,
        location: e.location,
        dates: e.dates,
        bullets: e.bullets,
      })),
      education: profile.education.map((e) => ({
        degree: e.degree,
        school: e.school,
        dates: e.dates,
        details: e.details,
      })),
      projects: profile.projects.slice(0, MAX_PROJECTS).map((p) => ({
        name: p.name,
        tech: p.tech,
        description: p.description,
        bullets: p.bullets,
      })),
      leadership: profile.activities.map((a) => a.text),
    };

    try {
      const slim = slimProfile(profile);
      const userPrompt = `PROFILE (source of truth — do not copy verbatim, rewrite to match the JD):
${JSON.stringify(slim)}

JOB DESCRIPTION:
${data.jobDescription}

Task:
1. Choose the ${MAX_PROJECTS} projects most relevant to the JD. Rewrite their bullets to highlight JD-matching tech, outcomes, and metrics.
2. For each experience entry, rewrite bullets to surface JD-relevant work (keep titles, employers, dates exact).
3. Build a focused skills list grouped by category — only PROFILE skills that align with the JD.
4. Write a 2-3 sentence summary targeted at this role.
Return JSON only.`;

      const parsed = await generateJson<Partial<TailoredResume>>({
        systemPrompt: SYS,
        userPrompt,
        schema: SCHEMA,
        temperature: 0.4,
        maxOutputTokens: 6144,
      });

      const skillCategories = (parsed.skillCategories?.length ? parsed.skillCategories : fallback.skillCategories) ?? [];
      const projects = (parsed.projects ?? []).slice(0, MAX_PROJECTS);

      const resume: TailoredResume = {
        name: profile.personal.name || context.user.name,
        headline: parsed.headline || profile.personal.headline,
        contact,
        summary: parsed.summary || profile.personal.summary,
        skills: skillCategories.flatMap((c) => c.items),
        skillCategories,
        experience: parsed.experience?.length ? parsed.experience : fallback.experience,
        education: parsed.education?.length ? parsed.education : fallback.education,
        projects,
        leadership: parsed.leadership ?? fallback.leadership,
      };

      // Persist to recent resumes (best-effort)
      db.collection("resumes")
        .insertOne({
          userId: context.user.id,
          jdSnippet: data.jobDescription.slice(0, 200),
          resume,
          createdAt: new Date(),
        })
        .catch(() => {});
      return { resume, isDemo: false };
    } catch (err) {
      const isMissing = err instanceof GeminiUnavailableError;
      console.error("buildResumeFromProfile failed:", err);
      return {
        resume: fallback,
        isDemo: true,
        error: isMissing ? "AI key missing" : err instanceof Error ? err.message : String(err),
      };
    }
  });
