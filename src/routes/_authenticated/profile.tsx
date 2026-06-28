import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getMyProfile, updateProfileSection } from "@/lib/profile.functions";
import { parseResumeText } from "@/lib/parser.functions";
import { extractTextFromFile } from "@/lib/parse-resume";
import type {
  Profile,
  ProfileEducation,
  ProfileExperience,
  ProfileProject,
  ProfileSkillCategory,
  ProfileActivity,
  ProfilePersonal,
} from "@/lib/types-profile";
import { emptyProfile } from "@/lib/types-profile";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, Save, Trash2, Sparkles, Upload } from "lucide-react";
import { TagInput } from "@/components/ui/tag-input";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — Resumely" },
      { name: "description", content: "Your reusable career profile. Edit once, generate JD-tailored resumes anytime." },
    ],
  }),
  component: ProfilePage,
});

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

function ProfilePage() {
  const fetchProfile = useServerFn(getMyProfile);
  const save = useServerFn(updateProfileSection);
  const [profile, setProfile] = useState<Profile>(emptyProfile());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile()
      .then(setProfile)
      .catch((e) => toast.error("Couldn't load profile", { description: String(e) }))
      .finally(() => setLoading(false));
  }, [fetchProfile]);

  const saveSection = async <K extends keyof Profile>(section: K, data: Profile[K]) => {
    try {
      await save({ data: { section, data } as never });
      toast.success("Saved");
      setProfile((p) => ({ ...p, [section]: data }));
    } catch (e) {
      toast.error("Save failed", { description: String(e) });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your profile</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Fill this once. Update whenever you ship a new project, role, or activity.
            </p>
          </div>
          <Link to="/builder">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Sparkles className="mr-2 h-4 w-4" />
              Build tailored resume
            </Button>
          </Link>
        </div>

        <ImportResumeCard
          onImported={(p) => setProfile((prev) => mergeProfile(prev, p))}
        />

        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading…
          </div>
        ) : (
          <Tabs defaultValue="personal">
            <TabsList className="flex w-full flex-wrap">
              <TabsTrigger value="personal">Personal</TabsTrigger>
              <TabsTrigger value="education">Education</TabsTrigger>
              <TabsTrigger value="experience">Experience</TabsTrigger>
              <TabsTrigger value="projects">Projects</TabsTrigger>
              <TabsTrigger value="skills">Skills</TabsTrigger>
              <TabsTrigger value="activities">Activities</TabsTrigger>
            </TabsList>

            <TabsContent value="personal" className="mt-5">
              <PersonalEditor
                value={profile.personal}
                onSave={(v) => saveSection("personal", v)}
              />
            </TabsContent>
            <TabsContent value="education" className="mt-5">
              <EducationEditor
                value={profile.education}
                onSave={(v) => saveSection("education", v)}
              />
            </TabsContent>
            <TabsContent value="experience" className="mt-5">
              <ExperienceEditor
                value={profile.experience}
                onSave={(v) => saveSection("experience", v)}
              />
            </TabsContent>
            <TabsContent value="projects" className="mt-5">
              <ProjectsEditor
                value={profile.projects}
                onSave={(v) => saveSection("projects", v)}
              />
            </TabsContent>
            <TabsContent value="skills" className="mt-5">
              <SkillsEditor
                value={profile.skillCategories}
                onSave={(v) => saveSection("skillCategories", v)}
              />
            </TabsContent>
            <TabsContent value="activities" className="mt-5">
              <ActivitiesEditor
                value={profile.activities}
                onSave={(v) => saveSection("activities", v)}
              />
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}

function SectionShell({
  title,
  description,
  onSave,
  children,
  onAdd,
}: {
  title: string;
  description: string;
  onSave: () => void;
  children: React.ReactNode;
  onAdd?: () => void;
}) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="flex gap-2">
          {onAdd && (
            <Button variant="outline" size="sm" onClick={onAdd}>
              <Plus className="mr-1 h-4 w-4" /> Add
            </Button>
          )}
          <Button size="sm" onClick={onSave}>
            <Save className="mr-1 h-4 w-4" /> Save
          </Button>
        </div>
      </div>
      {children}
    </Card>
  );
}

function PersonalEditor({
  value,
  onSave,
}: {
  value: ProfilePersonal;
  onSave: (v: ProfilePersonal) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const set = (k: keyof ProfilePersonal, val: string) => setV({ ...v, [k]: val });

  return (
    <SectionShell
      title="Personal info"
      description="Header + objective. Pulled into every resume."
      onSave={() => onSave(v)}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name"><Input value={v.name} onChange={(e) => set("name", e.target.value)} /></Field>
        <Field label="Headline / role"><Input value={v.headline} onChange={(e) => set("headline", e.target.value)} placeholder="e.g. Software Engineer" /></Field>
        <Field label="Email"><Input value={v.email} onChange={(e) => set("email", e.target.value)} /></Field>
        <Field label="Phone"><Input value={v.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
        <Field label="Location"><Input value={v.location} onChange={(e) => set("location", e.target.value)} /></Field>
        <Field label="LinkedIn"><Input value={v.linkedin} onChange={(e) => set("linkedin", e.target.value)} /></Field>
        <Field label="GitHub"><Input value={v.github} onChange={(e) => set("github", e.target.value)} /></Field>
        <Field label="Portfolio"><Input value={v.portfolio} onChange={(e) => set("portfolio", e.target.value)} /></Field>
      </div>
      <div className="mt-4">
        <Field label="Summary / Objective (default fallback)">
          <Textarea
            rows={4}
            value={v.summary}
            onChange={(e) => set("summary", e.target.value)}
            placeholder="2-3 sentence professional summary. The builder will tailor this per JD."
          />
        </Field>
      </div>
    </SectionShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function ListItemCard({
  onRemove,
  children,
}: {
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative rounded-lg border border-border p-4">
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-7 w-7 text-muted-foreground hover:text-destructive"
        onClick={onRemove}
        aria-label="Remove"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
      {children}
    </div>
  );
}

function BulletsEditor({
  bullets,
  onChange,
}: {
  bullets: string[];
  onChange: (b: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">Bullets (one per line)</Label>
      <Textarea
        rows={Math.max(3, bullets.length + 1)}
        value={bullets.join("\n")}
        onChange={(e) =>
          onChange(
            e.target.value
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          )
        }
        placeholder="Built X using Y, delivering Z metric"
      />
    </div>
  );
}

function EducationEditor({
  value,
  onSave,
}: {
  value: ProfileEducation[];
  onSave: (v: ProfileEducation[]) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const update = (id: string, patch: Partial<ProfileEducation>) =>
    setV(v.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <SectionShell
      title="Education"
      description="Degrees, schools, dates, CGPA/percentage."
      onSave={() => onSave(v)}
      onAdd={() =>
        setV([
          ...v,
          { id: uid(), degree: "", school: "", dates: "", details: "" },
        ])
      }
    >
      <div className="space-y-3">
        {v.length === 0 && <Empty text="No education yet. Click Add." />}
        {v.map((e) => (
          <ListItemCard key={e.id} onRemove={() => setV(v.filter((x) => x.id !== e.id))}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Degree"><Input value={e.degree} onChange={(ev) => update(e.id, { degree: ev.target.value })} /></Field>
              <Field label="School"><Input value={e.school} onChange={(ev) => update(e.id, { school: ev.target.value })} /></Field>
              <Field label="Dates"><Input value={e.dates} onChange={(ev) => update(e.id, { dates: ev.target.value })} placeholder="2020 — 2024" /></Field>
              <Field label="Details (CGPA, honors)"><Input value={e.details} onChange={(ev) => update(e.id, { details: ev.target.value })} /></Field>
            </div>
          </ListItemCard>
        ))}
      </div>
    </SectionShell>
  );
}

function ExperienceEditor({
  value,
  onSave,
}: {
  value: ProfileExperience[];
  onSave: (v: ProfileExperience[]) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const update = (id: string, patch: Partial<ProfileExperience>) =>
    setV(v.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <SectionShell
      title="Experience"
      description="Jobs, internships, contract work."
      onSave={() => onSave(v)}
      onAdd={() =>
        setV([
          ...v,
          { id: uid(), title: "", company: "", location: "", dates: "", bullets: [] },
        ])
      }
    >
      <div className="space-y-3">
        {v.length === 0 && <Empty text="No experience yet. Click Add." />}
        {v.map((e) => (
          <ListItemCard key={e.id} onRemove={() => setV(v.filter((x) => x.id !== e.id))}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title"><Input value={e.title} onChange={(ev) => update(e.id, { title: ev.target.value })} /></Field>
              <Field label="Company"><Input value={e.company} onChange={(ev) => update(e.id, { company: ev.target.value })} /></Field>
              <Field label="Location"><Input value={e.location} onChange={(ev) => update(e.id, { location: ev.target.value })} /></Field>
              <Field label="Dates"><Input value={e.dates} onChange={(ev) => update(e.id, { dates: ev.target.value })} placeholder="Jan 2024 — Present" /></Field>
            </div>
            <div className="mt-3">
              <BulletsEditor bullets={e.bullets} onChange={(b) => update(e.id, { bullets: b })} />
            </div>
          </ListItemCard>
        ))}
      </div>
    </SectionShell>
  );
}

function ProjectsEditor({
  value,
  onSave,
}: {
  value: ProfileProject[];
  onSave: (v: ProfileProject[]) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const update = (id: string, patch: Partial<ProfileProject>) =>
    setV(v.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  return (
    <SectionShell
      title="Projects"
      description="Side projects, open-source, coursework. Add new ones as you ship."
      onSave={() => onSave(v)}
      onAdd={() =>
        setV([
          ...v,
          { id: uid(), name: "", tech: "", description: "", link: "", bullets: [] },
        ])
      }
    >
      <div className="space-y-3">
        {v.length === 0 && <Empty text="No projects yet. Click Add." />}
        {v.map((p) => (
          <ListItemCard key={p.id} onRemove={() => setV(v.filter((x) => x.id !== p.id))}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name"><Input value={p.name} onChange={(ev) => update(p.id, { name: ev.target.value })} /></Field>
              <Field label="Tech (comma-separated)"><Input value={p.tech} onChange={(ev) => update(p.id, { tech: ev.target.value })} placeholder="React, Node, Postgres" /></Field>
              <Field label="Link"><Input value={p.link} onChange={(ev) => update(p.id, { link: ev.target.value })} /></Field>
              <Field label="Short description"><Input value={p.description} onChange={(ev) => update(p.id, { description: ev.target.value })} /></Field>
            </div>
            <div className="mt-3">
              <BulletsEditor bullets={p.bullets} onChange={(b) => update(p.id, { bullets: b })} />
            </div>
          </ListItemCard>
        ))}
      </div>
    </SectionShell>
  );
}

function SkillsEditor({
  value,
  onSave,
}: {
  value: ProfileSkillCategory[];
  onSave: (v: ProfileSkillCategory[]) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  const update = (id: string, patch: Partial<ProfileSkillCategory>) =>
    setV(v.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const presetLabels = useMemo(
    () => ["AI & Tech", "Languages & Frameworks", "Tools", "Concepts", "Soft Skills"],
    [],
  );

  return (
    <SectionShell
      title="Skills"
      description="Grouped categories. The builder picks the JD-relevant ones."
      onSave={() => onSave(v)}
      onAdd={() => {
        const usedLabels = new Set(v.map((c) => c.label));
        const next = presetLabels.find((l) => !usedLabels.has(l)) ?? "New Category";
        setV([...v, { id: uid(), label: next, items: [] }]);
      }}
    >
      <div className="space-y-3">
        {v.length === 0 && <Empty text="No skill categories yet. Click Add." />}
        {v.map((c) => (
          <ListItemCard key={c.id} onRemove={() => setV(v.filter((x) => x.id !== c.id))}>
            <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
              <Field label="Category"><Input value={c.label} onChange={(ev) => update(c.id, { label: ev.target.value })} /></Field>
              <Field label="Skills">
                <TagInput
                  value={c.items}
                  onChange={(items) => update(c.id, { items })}
                  placeholder="Type a skill, press Enter or , to add"
                  ariaLabel={`${c.label} skills`}
                />
              </Field>
            </div>
          </ListItemCard>
        ))}
      </div>
    </SectionShell>
  );
}

function ActivitiesEditor({
  value,
  onSave,
}: {
  value: ProfileActivity[];
  onSave: (v: ProfileActivity[]) => void;
}) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);

  return (
    <SectionShell
      title="Activities & Leadership"
      description="Awards, club roles, extracurriculars."
      onSave={() => onSave(v)}
      onAdd={() => setV([...v, { id: uid(), text: "" }])}
    >
      <div className="space-y-3">
        {v.length === 0 && <Empty text="No activities yet. Click Add." />}
        {v.map((a) => (
          <ListItemCard key={a.id} onRemove={() => setV(v.filter((x) => x.id !== a.id))}>
            <Textarea
              rows={2}
              value={a.text}
              onChange={(ev) =>
                setV(v.map((x) => (x.id === a.id ? { ...x, text: ev.target.value } : x)))
              }
              placeholder="Led a team of 5 to win the regional hackathon"
            />
          </ListItemCard>
        ))}
      </div>
    </SectionShell>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function mergeProfile(prev: Profile, incoming: Profile): Profile {
  // Replace sections that came back non-empty; keep existing fields otherwise.
  const personal = { ...prev.personal };
  for (const k of Object.keys(incoming.personal) as (keyof ProfilePersonal)[]) {
    if (incoming.personal[k]) personal[k] = incoming.personal[k];
  }
  return {
    personal,
    education: incoming.education.length ? incoming.education : prev.education,
    experience: incoming.experience.length ? incoming.experience : prev.experience,
    projects: incoming.projects.length ? incoming.projects : prev.projects,
    skillCategories: incoming.skillCategories.length ? incoming.skillCategories : prev.skillCategories,
    activities: incoming.activities.length ? incoming.activities : prev.activities,
  };
}

async function sha256Hex(text: string): Promise<string> {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function ImportResumeCard({ onImported }: { onImported: (p: Profile) => void }) {
  const parse = useServerFn(parseResumeText);
  const [busy, setBusy] = useState<null | string>(null);

  const handleFile = async (file: File) => {
    try {
      setBusy("Extracting text…");
      const text = await extractTextFromFile(file);
      if (!text || text.length < 40) throw new Error("Couldn't read meaningful text.");
      setBusy("Structuring with AI…");
      const hash = await sha256Hex(text);
      const r = await parse({ data: { text, hash } });
      if (r.isDemo) {
        toast.message("Imported (no AI)", { description: r.error ?? "Filled what we could from the text." });
      } else {
        toast.success(r.cached ? "Imported from cache" : "Imported & structured");
      }
      onImported(r.profile);
    } catch (e) {
      toast.error("Import failed", { description: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="mb-6 flex flex-wrap items-center justify-between gap-3 border-dashed bg-muted/30 p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-md bg-primary/10 text-primary">
          <Upload className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-medium">Start from an existing resume</p>
          <p className="text-xs text-muted-foreground">
            Upload PDF or DOCX. We extract locally, then structure with AI. Cached so re-uploads are free.
          </p>
        </div>
      </div>
      <label className="cursor-pointer">
        <input
          type="file"
          accept=".pdf,.docx,.txt"
          className="hidden"
          disabled={!!busy}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleFile(f);
            e.target.value = "";
          }}
        />
        <span className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium shadow-sm transition hover:bg-muted">
          {busy ? (<><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {busy}</>) : "Upload resume"}
        </span>
      </label>
    </Card>
  );
}
