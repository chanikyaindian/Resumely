import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AnalysisResult } from "./types";
import { demoAnalysis } from "./demo-data";
import { generateJson, GeminiUnavailableError } from "./gemini.server";

const inputSchema = z.object({
  resumeText: z.string().min(20).max(40000),
  jobDescription: z.string().min(20).max(20000),
});

const SYSTEM_INSTRUCTION = `You are an expert technical recruiter and resume coach. You analyze a candidate's resume against a job description and produce honest, specific, actionable output.
Rules:
- NEVER invent skills, employers, dates, or experience the resume does not contain.
- When tailoring the resume, only rephrase, reorder, or emphasize content supported by the original resume. You may add a concise professional summary based on existing content.
- Scores must be explainable and based on the evidence in the resume and JD.
- Output STRICT JSON matching the schema. No commentary. No markdown fences.
- Pick AT MOST 2 projects for the tailored resume — the two most JD-relevant.
- Rewrite bullets (don't copy-paste) to match the JD's language and surface impact.`;

function questionSchema() {
  return {
    type: "object",
    properties: { question: { type: "string" }, why: { type: "string" } },
    required: ["question", "why"],
  };
}

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    fitScore: { type: "integer", minimum: 0, maximum: 100 },
    subScores: {
      type: "object",
      properties: {
        skillMatch: { type: "integer", minimum: 0, maximum: 100 },
        keywordMatch: { type: "integer", minimum: 0, maximum: 100 },
        experienceRelevance: { type: "integer", minimum: 0, maximum: 100 },
        roleAlignment: { type: "integer", minimum: 0, maximum: 100 },
        atsReadability: { type: "integer", minimum: 0, maximum: 100 },
      },
      required: ["skillMatch", "keywordMatch", "experienceRelevance", "roleAlignment", "atsReadability"],
    },
    scoreRationale: { type: "string" },
    jdInsights: {
      type: "object",
      properties: {
        role: { type: "string" },
        seniority: { type: "string" },
        domain: { type: "string" },
        topSkills: { type: "array", items: { type: "string" } },
        topKeywords: { type: "array", items: { type: "string" } },
        keyResponsibilities: { type: "array", items: { type: "string" } },
        tools: { type: "array", items: { type: "string" } },
      },
      required: ["role", "seniority", "domain", "topSkills", "topKeywords", "keyResponsibilities", "tools"],
    },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          priority: { type: "string", enum: ["high", "medium", "low"] },
          category: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
        },
        required: ["priority", "category", "title", "description"],
      },
    },
    interviewQuestions: {
      type: "object",
      properties: {
        technical: { type: "array", items: questionSchema() },
        behavioral: { type: "array", items: questionSchema() },
        project: { type: "array", items: questionSchema() },
        roleSpecific: { type: "array", items: questionSchema() },
        resumeClarification: { type: "array", items: questionSchema() },
      },
      required: ["technical", "behavioral", "project", "roleSpecific", "resumeClarification"],
    },
    tailoredResume: {
      type: "object",
      properties: {
        name: { type: "string" },
        headline: { type: "string" },
        contact: { type: "string" },
        summary: { type: "string" },
        skills: { type: "array", items: { type: "string" } },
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
          maxItems: 2,
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              tech: { type: "string" },
              description: { type: "string" },
              bullets: { type: "array", items: { type: "string" } },
            },
            required: ["name"],
          },
        },
        leadership: { type: "array", items: { type: "string" } },
      },
      required: ["name", "headline", "contact", "summary", "skills", "experience", "education"],
    },
  },
  required: ["fitScore", "subScores", "scoreRationale", "jdInsights", "suggestions", "interviewQuestions", "tailoredResume"],
};

function buildPrompt(resumeText: string, jobDescription: string) {
  return `Analyze the resume against the job description.

=== RESUME ===
${resumeText}

=== JOB DESCRIPTION ===
${jobDescription}

Return ONE JSON object with:
- fitScore (0-100), subScores, scoreRationale (2-3 sentences)
- jdInsights (role, seniority, domain, topSkills 5-10, topKeywords 5-12, keyResponsibilities 3-6, tools)
- suggestions: 5-8 items, priority + category from: Missing Skills, Summary, Bullet Points, Metrics, Section Gaps, Formatting, Keyword Gaps
- interviewQuestions: 2-4 in each of technical, behavioral, project, roleSpecific, resumeClarification — each with "why"
- tailoredResume: ATS-friendly rewrite using ONLY resume content. REWRITE bullets (don't copy). Max 2 projects (most JD-relevant). Keep dates/employers/titles exact.

tailoredResume sections in order: Header, OBJECTIVE (summary), EDUCATION, SKILLS (skillCategories grouped + flat skills array), PROJECTS (max 2), EXPERIENCE (only if real), LEADERSHIP & ACTIVITIES.
Omit empty sections.`;
}

export const analyzeResume = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inputSchema.parse(data))
  .handler(async ({ data }): Promise<AnalysisResult> => {
    try {
      const parsed = await generateJson<AnalysisResult>({
        systemPrompt: SYSTEM_INSTRUCTION,
        userPrompt: buildPrompt(data.resumeText, data.jobDescription),
        schema: RESPONSE_SCHEMA,
        temperature: 0.3,
        maxOutputTokens: 8192,
      });
      // Enforce max 2 projects defensively
      if (parsed.tailoredResume?.projects) {
        parsed.tailoredResume.projects = parsed.tailoredResume.projects.slice(0, 2);
      }
      return { ...parsed, isDemo: false };
    } catch (err) {
      if (err instanceof GeminiUnavailableError) {
        return { ...demoAnalysis, isDemo: true };
      }
      console.error("analyzeResume failed:", err);
      return { ...demoAnalysis, isDemo: true };
    }
  });
