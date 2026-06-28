import { useEffect, useState } from "react";
import type { AnalysisResult, TailoredResume } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/ui/tag-input";
import { Download, Copy, RotateCcw, Printer } from "lucide-react";
import { exportResumeToDocx } from "@/lib/export-docx";
import { toast } from "sonner";

export function TailoredResumePanel({ result }: { result: AnalysisResult }) {
  const [resume, setResume] = useState<TailoredResume>(result.tailoredResume);

  useEffect(() => {
    setResume(result.tailoredResume);
  }, [result]);

  const update = <K extends keyof TailoredResume>(key: K, value: TailoredResume[K]) =>
    setResume((r) => ({ ...r, [key]: value }));

  const handleExport = async () => {
    try {
      const safeName = (resume.name || "resume")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      await exportResumeToDocx(resume, `${safeName || "resume"}.docx`);
      toast.success("Downloaded DOCX");
    } catch (e) {
      toast.error("Export failed", {
        description: e instanceof Error ? e.message : "Please try again.",
      });
    }
  };

  const copyText = async () => {
    const lines: string[] = [];
    lines.push(resume.name, resume.headline, resume.contact, "");
    if (resume.summary) lines.push("OBJECTIVE", resume.summary, "");
    if (resume.education?.length) {
      lines.push("EDUCATION");
      for (const e of resume.education) {
        lines.push(`${e.school}${e.dates ? "  " + e.dates : ""}`);
        lines.push(`${e.degree}${e.details ? "  |  " + e.details : ""}`);
      }
      lines.push("");
    }
    if (resume.skillCategories?.length) {
      lines.push("SKILLS");
      for (const c of resume.skillCategories) lines.push(`${c.label}: ${c.items.join(", ")}`);
      lines.push("");
    } else if (resume.skills?.length) {
      lines.push("SKILLS", resume.skills.join(", "), "");
    }
    if (resume.projects?.length) {
      lines.push("PROJECTS");
      for (const p of resume.projects) {
        lines.push(`${p.name}${p.tech ? "  " + p.tech : ""}`);
        if (p.description) lines.push(p.description);
        for (const b of p.bullets || []) lines.push(`  • ${b}`);
        lines.push("");
      }
    }
    if (resume.experience?.length) {
      lines.push("EXPERIENCE");
      for (const exp of resume.experience) {
        lines.push(`${exp.title} — ${exp.company}  (${exp.dates})`);
        for (const b of exp.bullets) lines.push(`  • ${b}`);
        lines.push("");
      }
    }
    if (resume.leadership?.length) {
      lines.push("LEADERSHIP & ACTIVITIES");
      for (const b of resume.leadership) lines.push(`  • ${b}`);
    }
    await navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Copied resume text");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      {/* Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold">Edit your tailored resume</h4>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setResume(result.tailoredResume)}
            title="Reset to AI output"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name">
            <Input value={resume.name} onChange={(e) => update("name", e.target.value)} />
          </Field>
          <Field label="Headline (optional)">
            <Input
              value={resume.headline}
              onChange={(e) => update("headline", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Contact (city | email | phone | linkedin | github)">
          <Input value={resume.contact} onChange={(e) => update("contact", e.target.value)} />
        </Field>
        <Field label="Objective">
          <Textarea
            value={resume.summary}
            onChange={(e) => update("summary", e.target.value)}
            className="min-h-[90px]"
          />
        </Field>

        {resume.skillCategories && resume.skillCategories.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Skills (by category)
            </p>
            {resume.skillCategories.map((cat, i) => (
              <div key={i} className="grid gap-2 sm:grid-cols-[160px_1fr]">
                <Input
                  value={cat.label}
                  onChange={(e) => {
                    const next = [...resume.skillCategories!];
                    next[i] = { ...cat, label: e.target.value };
                    update("skillCategories", next);
                  }}
                />
                <TagInput
                  value={cat.items}
                  onChange={(items) => {
                    const next = [...resume.skillCategories!];
                    next[i] = { ...cat, items };
                    update("skillCategories", next);
                  }}
                />
              </div>
            ))}
          </div>
        ) : (
          <Field label="Skills">
            <TagInput value={resume.skills} onChange={(items) => update("skills", items)} />
          </Field>
        )}

        {resume.projects && resume.projects.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Projects
            </p>
            {resume.projects.map((p, i) => (
              <div key={i} className="surface-card space-y-2 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={p.name}
                    onChange={(e) => {
                      const next = [...resume.projects!];
                      next[i] = { ...p, name: e.target.value };
                      update("projects", next);
                    }}
                    placeholder="Project name"
                  />
                  <Input
                    value={p.tech || ""}
                    onChange={(e) => {
                      const next = [...resume.projects!];
                      next[i] = { ...p, tech: e.target.value };
                      update("projects", next);
                    }}
                    placeholder="Tech stack"
                  />
                </div>
                <Textarea
                  value={(p.bullets || []).join("\n")}
                  onChange={(e) => {
                    const next = [...resume.projects!];
                    next[i] = {
                      ...p,
                      bullets: e.target.value
                        .split("\n")
                        .map((s) => s.replace(/^[•\-\s]+/, ""))
                        .filter(Boolean),
                    };
                    update("projects", next);
                  }}
                  className="min-h-[90px] font-mono text-xs"
                  placeholder="One bullet per line"
                />
              </div>
            ))}
          </div>
        )}

        {resume.experience?.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Experience
            </p>
            {resume.experience.map((exp, i) => (
              <div key={i} className="surface-card space-y-2 p-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={exp.title}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[i] = { ...exp, title: e.target.value };
                      update("experience", next);
                    }}
                    placeholder="Title"
                  />
                  <Input
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[i] = { ...exp, company: e.target.value };
                      update("experience", next);
                    }}
                    placeholder="Company"
                  />
                  <Input
                    value={exp.dates}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[i] = { ...exp, dates: e.target.value };
                      update("experience", next);
                    }}
                    placeholder="Dates"
                  />
                  <Input
                    value={exp.location || ""}
                    onChange={(e) => {
                      const next = [...resume.experience];
                      next[i] = { ...exp, location: e.target.value };
                      update("experience", next);
                    }}
                    placeholder="Location"
                  />
                </div>
                <Textarea
                  value={exp.bullets.join("\n")}
                  onChange={(e) => {
                    const next = [...resume.experience];
                    next[i] = {
                      ...exp,
                      bullets: e.target.value.split("\n").map((s) => s.replace(/^[•\-\s]+/, "")),
                    };
                    update("experience", next);
                  }}
                  className="min-h-[100px] font-mono text-xs"
                  placeholder="One bullet per line"
                />
              </div>
            ))}
          </div>
        )}

        <Field label="Leadership & Activities (one bullet per line)">
          <Textarea
            value={(resume.leadership || []).join("\n")}
            onChange={(e) =>
              update(
                "leadership",
                e.target.value
                  .split("\n")
                  .map((s) => s.replace(/^[•\-\s]+/, ""))
                  .filter(Boolean),
              )
            }
            className="min-h-[80px] font-mono text-xs"
          />
        </Field>

        <div className="flex flex-wrap gap-2 pt-2">
          <Button onClick={handleExport} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Download className="mr-1.5 h-4 w-4" /> Export DOCX
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-4 w-4" /> Print / PDF
          </Button>
          <Button variant="outline" onClick={copyText}>
            <Copy className="mr-1.5 h-4 w-4" /> Copy text
          </Button>
        </div>
      </div>

      {/* Preview — mirrors the template layout. .print-resume = ATS-safe print target */}
      <div className="surface-card p-6 print-resume">
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Preview
        </p>
        <div className="rounded-md border border-border bg-white p-6 text-black shadow-sm">
          <div className="pb-3 text-center">
            <h1 className="text-2xl font-bold uppercase tracking-wide">{resume.name}</h1>
            {resume.headline && (
              <p className="text-sm text-gray-600">{resume.headline}</p>
            )}
            <p className="mt-1 text-xs text-gray-700">{resume.contact}</p>
          </div>

          {resume.summary && (
            <Section title="Objective">
              <p className="text-sm">{resume.summary}</p>
            </Section>
          )}

          {resume.education?.length > 0 && (
            <Section title="Education">
              {resume.education.map((ed, i) => (
                <div key={i} className="mb-2 text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{ed.school}</span>
                    {ed.dates && <span className="text-xs text-gray-600">{ed.dates}</span>}
                  </div>
                  <div className="text-sm">
                    {ed.degree}
                    {ed.details && <span className="text-gray-700"> | {ed.details}</span>}
                  </div>
                </div>
              ))}
            </Section>
          )}

          {(resume.skillCategories?.length || resume.skills?.length) ? (
            <Section title="Skills">
              {resume.skillCategories && resume.skillCategories.length > 0 ? (
                resume.skillCategories.map((c, i) => (
                  <p key={i} className="text-sm">
                    <span className="font-semibold">{c.label}:</span> {c.items.join(", ")}
                  </p>
                ))
              ) : (
                <p className="text-sm">{resume.skills.join(" • ")}</p>
              )}
            </Section>
          ) : null}

          {resume.projects && resume.projects.length > 0 && (
            <Section title="Projects">
              {resume.projects.map((p, i) => (
                <div key={i} className="mb-3 last:mb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold">{p.name}</p>
                    {p.tech && <p className="text-xs italic text-gray-600">{p.tech}</p>}
                  </div>
                  {p.description && <p className="text-sm">{p.description}</p>}
                  {p.bullets && p.bullets.length > 0 && (
                    <ul className="ml-4 mt-1 list-disc text-sm">
                      {p.bullets.map((b, j) => (
                        <li key={j} className="mb-0.5">
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </Section>
          )}

          {resume.experience?.length > 0 && (
            <Section title="Experience">
              {resume.experience.map((e, i) => (
                <div key={i} className="mb-3 last:mb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-semibold">
                      {e.title} <span className="font-normal text-gray-600">— {e.company}</span>
                    </p>
                    <p className="text-xs text-gray-500">{e.dates}</p>
                  </div>
                  <ul className="ml-4 mt-1 list-disc text-sm">
                    {e.bullets.map((b, j) => (
                      <li key={j} className="mb-0.5">
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Section>
          )}

          {resume.leadership && resume.leadership.length > 0 && (
            <Section title="Leadership & Activities">
              <ul className="ml-4 list-disc text-sm">
                {resume.leadership.map((b, i) => (
                  <li key={i} className="mb-0.5">
                    {b}
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <h2 className="mb-2 border-b border-gray-800 pb-1 text-xs font-bold uppercase tracking-widest text-gray-900">
        {title}
      </h2>
      {children}
    </div>
  );
}
