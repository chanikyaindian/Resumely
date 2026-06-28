import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import {
  ArrowRight,
  Check,
  FileText,
  Sparkles,
  Target,
  Zap,
  ShieldCheck,
  MessageSquare,
  Upload,
  Wand2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Resumely — Resumes that get read." },
      {
        name: "description",
        content:
          "Paste a job description. Resumely tailors your resume from your real experience in seconds — ATS-friendly, no hallucinations, ready to send.",
      },
      { property: "og:title", content: "Resumely — Resumes that get read." },
      {
        property: "og:description",
        content: "Save your profile once. Apply faster forever.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <Trust />
        <HowItWorks />
        <Features />
        <Compare />
        <FAQ />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="dot-bg absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-20 pb-20 sm:pt-28 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Powered by Gemini · ATS-safe output
          </span>
          <h1 className="mt-5 text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Resumes that{" "}
            <span className="font-display italic text-primary">get read.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Save your career profile once. Paste any job description.
            Get a tailored, ATS-friendly resume in seconds — built from your real work, never invented.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/auth">
              <Button size="lg" className="h-11 bg-primary px-5 text-primary-foreground hover:bg-primary/90">
                Start free <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/analyze">
              <Button size="lg" variant="outline" className="h-11 px-5">
                Try the analyzer
              </Button>
            </Link>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
            {["No credit card", "Your data stays yours", "DOCX & PDF export"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-success" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <ResumePreviewCard />
      </div>
    </section>
  );
}

function ResumePreviewCard() {
  return (
    <div className="relative">
      <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-primary/10 via-transparent to-success/10 blur-2xl" />
      <div className="surface-card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border bg-muted/60 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
          <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
          <span className="ml-2 text-xs text-muted-foreground">tailored-resume.pdf</span>
        </div>
        <div className="space-y-3 p-6 text-sm">
          <div>
            <p className="font-display text-2xl leading-tight">Alex Rivera</p>
            <p className="text-xs text-muted-foreground">
              Berlin · alex@rivera.dev · linkedin.com/in/arivera
            </p>
          </div>
          <ChipRow label="Skills" items={["React", "TypeScript", "Node", "Postgres", "AWS"]} />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Objective
            </p>
            <p className="mt-1 text-sm leading-relaxed">
              <span className="rounded bg-primary/10 px-1 text-primary">Full-stack engineer</span>{" "}
              with 4 years building{" "}
              <span className="rounded bg-primary/10 px-1 text-primary">React + Node</span>{" "}
              platforms. Shipped features used by{" "}
              <span className="rounded bg-success/15 px-1 text-success">50k+ users</span>.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Experience
            </p>
            <p className="mt-1 text-sm font-medium">Senior Engineer · Linear</p>
            <ul className="ml-4 mt-1 list-disc space-y-0.5 text-xs text-foreground/80">
              <li>Cut p95 API latency by 38% via query batching</li>
              <li>Led migration of billing service to Postgres 16</li>
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border bg-muted/60 px-4 py-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-primary" /> Tailored to: Frontend Engineer, Stripe
          </span>
          <span className="rounded-full bg-success/15 px-2 py-0.5 font-medium text-success">
            92% match
          </span>
        </div>
      </div>
    </div>
  );
}

function ChipRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        {label}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {items.map((i) => (
          <span key={i} className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}

function Trust() {
  return (
    <section className="border-y border-border bg-muted/30">
      <div className="mx-auto max-w-6xl px-4 py-8 text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Tuned on patterns from thousands of job descriptions across tech, design & product
        </p>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Upload, title: "Build your profile", body: "Paste once or upload a resume. Resumely structures it into reusable sections." },
    { icon: Target, title: "Paste a JD", body: "Drop in any role. We pick the most relevant projects, bullets, and skills." },
    { icon: Wand2, title: "Get a tailored resume", body: "ATS-friendly output in seconds. Export DOCX or PDF and send." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-4xl tracking-tight">Three steps. About a minute.</h2>
        <p className="mt-3 text-muted-foreground">
          Built so you can apply to ten roles in the time it usually takes to tailor one.
        </p>
      </div>
      <ol className="mt-14 grid gap-5 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="surface-card p-6">
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-medium text-muted-foreground">0{i + 1}</span>
            </div>
            <h3 className="mt-4 text-base font-semibold">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Features() {
  const items = [
    { icon: Sparkles, title: "JD-aware tailoring", body: "Bullets, summary, and skill order shift to match the role — based on real evidence in your profile." },
    { icon: ShieldCheck, title: "No hallucinations", body: "We never invent employers, dates, or skills. Outputs cite your actual content." },
    { icon: FileText, title: "ATS-safe template", body: "Single column, standard headings, no exotic glyphs. Designed for parser-friendly screening." },
    { icon: Zap, title: "Fast, cheap, cached", body: "Gemini Flash + content hashing. Repeat parses are free; new ones land in seconds." },
    { icon: Target, title: "Fit score & gaps", body: "Optional analyzer surfaces missing keywords and skill gaps before you submit." },
    { icon: MessageSquare, title: "Interview prep", body: "Likely technical, behavioral, and project questions — with the 'why' behind each." },
  ];
  return (
    <section className="border-t border-border bg-muted/20">
      <div className="mx-auto max-w-6xl px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-4xl tracking-tight">Everything you need before you hit submit</h2>
          <p className="mt-3 text-muted-foreground">A focused toolkit — not another LLM toy.</p>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f) => (
            <div key={f.title} className="surface-card p-5 transition hover:border-primary/40 hover:shadow-md">
              <div className="mb-3 grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const generic = [
    "Same resume sent to every role",
    "Vague 'team player' bullets",
    "Buried relevant projects",
    "Keyword gaps invisible to you",
  ];
  const resumely = [
    "Bullets emphasize JD keywords",
    "Top-relevant projects pulled forward",
    "Clear, quantified impact",
    "Match score before you apply",
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-4xl tracking-tight">One resume can't do every job</h2>
        <p className="mt-3 text-muted-foreground">Tailoring isn't optional anymore — it's the difference between read and skipped.</p>
      </div>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <div className="surface-card border-dashed p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Generic resume</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {generic.map((g) => (
              <li key={g} className="flex items-start gap-2 text-muted-foreground">
                <span className="mt-1.5 inline-block h-1 w-3 rounded-full bg-muted-foreground/40" />
                {g}
              </li>
            ))}
          </ul>
        </div>
        <div className="surface-card border-primary/30 bg-primary/[0.02] p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">With Resumely</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {resumely.map((g) => (
              <li key={g} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {g}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const items = [
    { q: "Will it invent things on my resume?", a: "No. Resumely only rewrites, reorders, and emphasizes content already in your profile. It never adds employers, dates, or skills." },
    { q: "Is the output ATS-friendly?", a: "Yes. Single-column layout, standard section headings, plain bullets, and no exotic characters or images." },
    { q: "Do I have to redo my resume for each application?", a: "Save your profile once. After that, every new JD gets a tailored resume in seconds." },
    { q: "What file formats can I export?", a: "DOCX for direct upload to ATS systems, and print-to-PDF for clean shareable files." },
    { q: "Is my data private?", a: "Your profile is stored privately under your account. We never share or sell your data." },
    { q: "What does it cost?", a: "Free to try. You can build and export resumes without a credit card." },
  ];
  return (
    <section className="border-t border-border bg-muted/20">
      <div className="mx-auto max-w-3xl px-4 py-24">
        <h2 className="text-center font-display text-4xl tracking-tight">Questions, answered</h2>
        <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-card">
          {items.map((f) => (
            <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium">
                {f.q}
                <span className="text-muted-foreground transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24">
      <div className="surface-card overflow-hidden p-10 text-center sm:p-14">
        <h2 className="font-display text-4xl tracking-tight sm:text-5xl">
          Apply to ten roles before lunch.
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Set up your profile in five minutes. Every JD afterwards becomes a tailored resume in seconds.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/auth">
            <Button size="lg" className="h-11 bg-primary px-5 text-primary-foreground hover:bg-primary/90">
              Get started free <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/analyze">
            <Button size="lg" variant="outline" className="h-11 px-5">
              Try the analyzer
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-8 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} Resumely. Built for fast applications.</p>
        <p>Not affiliated with any ATS. Outputs are guidance — review before sending.</p>
      </div>
    </footer>
  );
}
