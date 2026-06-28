# Resumely v2 — Architecture & UX Overhaul

One coherent pass across backend, AI, data, parsing, builder, and UI. Direction locked in: **clean/bright productivity tool** (white + slate `#0F172A`, blue `#2563EB`, green `#22C55E` accents), Notion-like.

---

## 1. AI & Prompt Optimization

**Goals:** less tokens in, less tokens out, faster, cheaper.

- Shrink `SYSTEM_INSTRUCTION` in `builder.functions.ts` (~60% reduction). Move boilerplate ("ATS-friendly", "no markdown") into terse rules.
- Send a **slimmed Profile** to Gemini: drop empty fields, drop IDs, truncate long bullets to last 5, cap at ~6KB.
- Tighten `responseSchema`: remove redundant `skills` flat array (derive client-side from `skillCategories`), make `experience`/`projects` items lean.
- Set `thinkingBudget: 0` (already done) + `maxOutputTokens: 4096` (down from 8192 — measured plenty).
- Centralize Gemini call into `src/lib/gemini.server.ts` with one `generateJson({systemPrompt, userPrompt, schema, maxTokens})` helper. Reused by builder + parser.
- Default model: `gemini-2.5-flash-lite` everywhere (env-overridable).

## 2. Parsing — Hybrid + Cache

**Pipeline:** client extracts text (existing `parse-resume.ts`) → SHA-256 hash → server checks `parse_cache` Mongo collection → if miss, single Gemini structured call → store result keyed by hash.

- New `src/lib/parser.functions.ts` `parseResumeText({ text, hash })`.
- New `parse_cache` collection: `{ hash, profile, createdAt, ttl }` — TTL index 30 days.
- Tight Gemini schema returning the full `Profile` shape directly (no second pass).
- Client shows progress: "Extracting text → Understanding sections → Mapping to profile".
- Server validates output with zod, fills empty arrays, normalizes (trim, dedup skills).

## 3. User Data Storage Optimization

- One `users` collection (already), one `profiles` (already), one `parse_cache` (new), one `resumes` (new — store last N generated resumes per user for instant reload, max 10).
- Add indexes:
  - `profiles.userId` (unique)
  - `parse_cache.hash` (unique) + TTL on `createdAt`
  - `resumes.userId + createdAt desc`
- Stop writing `updatedAt: new Date()` on every keystroke section save — debounce client-side 1.2s.
- Store `skillCategories` items as deduplicated trimmed arrays at write time.

## 4. Compute Optimization

- Memoize `getMongoClient()` Promise (already) — verify single instance per worker.
- Move heavy `buildPrompt` JSON.stringify off hot path — only do it once per call.
- Add `Cache-Control: private, max-age=30` on `getMe` response headers.
- Lazy-load PDF.js/mammoth only when user opens the upload modal (dynamic import — already done, audit it).
- Drop unused shadcn components from initial bundle (sidebar, carousel, chart, drawer if unused) — tree-shake check.

## 5. Skills Input — Chip Tag Editor

New component `src/components/ui/tag-input.tsx`:
- Type + Enter / comma / blur → adds chip
- Backspace on empty input → removes last chip
- Paste comma/newline-separated → bulk add
- Max 50 per group, max 80 chars per chip, auto-trim, case-preserved dedupe
- Used in profile **per skill category** (label + chip group) and inline category add/remove

Fixes the current "commas not working" bug entirely.

## 6. Resume Builder / Template

- Single template polished: clean serif headline + sans body, tight spacing, subtle dividers, ATS-safe (no columns, no tables).
- Add "Copy as text" + "Export DOCX" (existing) + "Export PDF" via `window.print()` with `@media print` stylesheet (no extra dep, ATS-friendly).
- Store last generation in `resumes` collection; "Recent resumes" list on builder page.
- Show **fit highlights**: top JD keywords matched (computed client-side by intersecting JD keywords with resume text — no extra AI call).

## 7. Brand New Landing Page

Notion-like clean+bright. Structure:
1. **Hero** — bold serif headline ("Resumes that get read."), subhead, primary CTA "Try free", subtle dot-pattern background, animated typed JD → tailored resume preview card on the right.
2. **Logo strip** — "Trained on patterns from 10k+ JDs" (text-only, no fake logos).
3. **3-step how-it-works** — Upload → Tailor → Apply, with mini illustrations.
4. **Bento grid** of features (MagicUI BentoGrid): AI tailoring, ATS-safe, multi-template, parse any resume, JD insights, interview prep.
5. **Side-by-side compare** — "Generic resume" vs "Resumely resume" with keyword highlights.
6. **FAQ accordion** (6 items).
7. **Final CTA** band.
8. **Footer**.

All copy in sync with actual product features (no hallucinated capabilities).

## 8. Cross-Page Sync & UX Polish

- Unified `SiteHeader` with active-link styles, mobile sheet nav, user avatar dropdown.
- Consistent page shell: `max-w-5xl px-4 py-10`, page title + lede pattern.
- Sonner toasts standardized (success/error/info variants).
- Empty states everywhere with single CTA.
- Form fields: 44px touch targets, `aria-invalid`, error helper text under inputs.
- Loading states use shared `<PageLoader>` (spinner + line) not ad-hoc.
- 404 + error boundaries themed.
- Update all `head()` meta per route (title/description/og).

## 9. Design Tokens

Update `src/styles.css`:
- `--background: #FFFFFF`, `--foreground: #0F172A`
- `--primary: #2563EB`, `--primary-foreground: #FFFFFF`
- `--accent: #22C55E`
- `--muted: #F1F5F9`, `--border: #E2E8F0`
- Radius 10px, shadow soft `0 1px 2px rgba(15,23,42,.06), 0 8px 24px -8px rgba(15,23,42,.08)`
- Font: Inter (body) + Instrument Serif (display) loaded via `<link>` in `__root.tsx`.

---

## Technical Details

**New files**
- `src/lib/gemini.server.ts` — single Gemini client
- `src/lib/parser.functions.ts` — server fn for structured parsing + cache
- `src/lib/resumes.functions.ts` — save/list recent resumes
- `src/components/ui/tag-input.tsx` — chip editor
- `src/components/page-shell.tsx`, `src/components/page-loader.tsx`
- `src/components/landing/*` — Hero, HowItWorks, FeaturesBento, Compare, FAQ, CtaBand, Footer

**Modified**
- `src/lib/builder.functions.ts` — slim prompt, use shared gemini helper
- `src/lib/profile.functions.ts` — normalize on save
- `src/routes/index.tsx` — replaced entirely with new landing
- `src/routes/_authenticated/profile.tsx` — chip skills, debounced save
- `src/routes/_authenticated/builder.tsx` — recents, fit highlights, print-export
- `src/routes/auth.tsx` — match new design
- `src/components/site-header.tsx`, all shared UI
- `src/styles.css` — new tokens + print styles
- `src/routes/__root.tsx` — font links, updated meta

**Out of scope (will note if hit):** authentication provider changes, payments, i18n.

---

## Order of execution
1. Tokens + fonts + shared shell components
2. Skills chip input + profile page polish (fixes the blocking bug)
3. Gemini helper + slimmed builder
4. Hybrid parser + cache + resumes collection
5. New landing page
6. Auth + builder + cross-page sync pass
7. Print/PDF export
8. Verify build + smoke test routes

This will produce a noticeably faster, cleaner, more reliable Resumely in one shipped pass.