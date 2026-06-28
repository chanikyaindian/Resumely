# Resumely — AI Resume Analyzer

A clean, demo-friendly MVP that:

1. Accepts a resume (PDF / DOCX / paste) and a job description.
2. Returns an explainable **Job Fit Score** with sub-scores.
3. Suggests prioritized improvements.
4. Generates interview questions grouped by type.
5. Drafts a tailored, ATS-friendly resume and exports it as **DOCX**.

Built on TanStack Start (React + TypeScript) with Tailwind + shadcn/ui. AI calls go through a TanStack server function to Google's Gemini API.
