# Resumely — AI Resume Analyzer

A clean, demo-friendly MVP that:

1. Accepts a resume (PDF / DOCX / paste) and a job description.
2. Returns an explainable **Job Fit Score** with sub-scores.
3. Suggests prioritized improvements.
4. Generates interview questions grouped by type.
5. Drafts a tailored, ATS-friendly resume and exports it as **DOCX**.

Built on TanStack Start (React + TypeScript) with Tailwind + shadcn/ui. AI calls go through a TanStack server function to Google's Gemini API.

## Setup

The app reads `GOOGLE_API_KEY` from server-side environment variables (already configured via Lovable's secrets manager).

Optional:
- `GEMINI_MODEL` — Gemini model name. Defaults to `gemini-2.5-flash-lite`.
  - Set to `gemini-3.1-flash-lite-preview` (or similar) once available on the direct Google API.

## Demo Mode

If `GOOGLE_API_KEY` is missing or the API call fails, the app returns a canned `demoAnalysis` so the UI/UX stays functional. A banner is shown so it's clear.

## Privacy

- PDF/DOCX parsing runs entirely in the browser (pdfjs-dist, mammoth).
- Resume + JD text are sent to the server function only when you click **Run analysis**.
- No database. No persistence. No accounts.
