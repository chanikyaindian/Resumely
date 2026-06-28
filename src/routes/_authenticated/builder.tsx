import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader } from "@/components/site-header";
import { JdInput } from "@/components/jd-input";
import { TailoredResumePanel } from "@/components/tailored-resume-panel";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Sparkles, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { buildResumeFromProfile, type BuilderResult } from "@/lib/builder.functions";
import type { AnalysisResult } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/builder")({
  head: () => ({
    meta: [
      { title: "Resume builder — Resumely" },
      { name: "description", content: "Generate a JD-tailored resume from your saved profile." },
    ],
  }),
  component: BuilderPage,
});

function BuilderPage() {
  const build = useServerFn(buildResumeFromProfile);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<BuilderResult | null>(null);

  const canBuild = jd.trim().length >= 50 && !loading;

  const onBuild = async () => {
    if (!canBuild) return;
    setLoading(true);
    setResult(null);
    try {
      const r = await build({ data: { jobDescription: jd } });
      setResult(r);
      setTimeout(() => {
        document.getElementById("builder-output")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      if (r.isDemo) {
        toast.message("Used profile data directly", {
          description: "AI tailoring unavailable — showing your profile as a baseline resume.",
        });
      }
    } catch (e) {
      toast.error("Build failed", {
        description: e instanceof Error ? e.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Adapt BuilderResult to TailoredResumePanel's expected shape
  const adapted: AnalysisResult | null = result
    ? ({
        fitScore: 0,
        subScores: {
          skillMatch: 0,
          keywordMatch: 0,
          experienceRelevance: 0,
          roleAlignment: 0,
          atsReadability: 0,
        },
        scoreRationale: "",
        jdInsights: {
          role: "",
          seniority: "",
          domain: "",
          topSkills: [],
          topKeywords: [],
          keyResponsibilities: [],
          tools: [],
        },
        suggestions: [],
        interviewQuestions: {
          technical: [],
          behavioral: [],
          project: [],
          roleSpecific: [],
          resumeClarification: [],
        },
        tailoredResume: result.resume,
        isDemo: result.isDemo,
      } as AnalysisResult)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Build a tailored resume</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Paste the job description. We pull from your{" "}
              <Link to="/profile" className="underline">profile</Link> and emphasize what matters
              for this role.
            </p>
          </div>
        </div>

        <Card className="p-5">
          <JdInput value={jd} onChange={setJd} />
        </Card>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {jd.trim().length < 50
              ? "Paste a longer job description to continue."
              : "Ready to build."}
          </p>
          <Button
            size="lg"
            disabled={!canBuild}
            onClick={onBuild}
            className="bg-brand text-brand-foreground hover:bg-brand/90"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Building…
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" /> Generate resume
              </>
            )}
          </Button>
        </div>

        {loading && (
          <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-lg border border-border p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
            <p className="text-sm font-medium">Selecting JD-relevant items from your profile…</p>
          </div>
        )}

        {adapted && !loading && (
          <section id="builder-output" className="mt-10 space-y-4">
            {result?.isDemo && (
              <div className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 text-warning-foreground" />
                <div>
                  <p className="font-medium">Showing profile as baseline (no AI tailoring)</p>
                  <p className="text-xs text-muted-foreground">
                    {result?.error
                      ? `Gemini call failed: ${result.error}`
                      : "GOOGLE_API_KEY is missing — configure it to enable JD tailoring."}
                  </p>
                </div>
              </div>
            )}
            <TailoredResumePanel result={adapted} />
          </section>
        )}
      </main>
    </div>
  );
}
