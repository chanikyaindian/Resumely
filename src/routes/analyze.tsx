import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader } from "@/components/site-header";
import { ResumeInput } from "@/components/resume-input";
import { JdInput } from "@/components/jd-input";
import { ScoreDisplay } from "@/components/score-display";
import { SuggestionsPanel } from "@/components/suggestions-panel";
import { InterviewPanel } from "@/components/interview-panel";
import { TailoredResumePanel } from "@/components/tailored-resume-panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Sparkles, AlertCircle } from "lucide-react";
import { analyzeResume } from "@/lib/ai.functions";
import { toast } from "sonner";
import type { AnalysisResult } from "@/lib/types";

export const Route = createFileRoute("/analyze")({
  head: () => ({
    meta: [
      { title: "Analyzer — Resumely" },
      {
        name: "description",
        content:
          "Analyze your resume against a specific job description. Get an explainable Job Fit Score, suggestions, interview questions, and a tailored resume.",
      },
    ],
  }),
  component: AnalyzePage,
});

function AnalyzePage() {
  const [resumeText, setResumeText] = useState("");
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const analyze = useServerFn(analyzeResume);

  const canAnalyze =
    resumeText.trim().length >= 50 && jd.trim().length >= 50 && !loading;

  const onAnalyze = async () => {
    if (!canAnalyze) return;
    setLoading(true);
    setResult(null);
    try {
      const r = await analyze({ data: { resumeText, jobDescription: jd } });
      setResult(r);
      // Smooth scroll to results
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 50);
      if (r.isDemo) {
        toast.message("Demo mode", {
          description:
            "AI key not configured or call failed. Showing sample analysis so you can preview the UX.",
        });
      }
    } catch (e) {
      toast.error("Analysis failed", {
        description: e instanceof Error ? e.message : "Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Analyze your resume</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Drop in your resume and the job description. We'll score the fit, suggest fixes,
            and draft a tailored version.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="surface-card p-5">
            <ResumeInput value={resumeText} onChange={setResumeText} />
          </div>
          <div className="surface-card p-5">
            <JdInput value={jd} onChange={setJd} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {resumeText.trim().length < 50
              ? "Add at least a few lines of resume text to continue."
              : jd.trim().length < 50
                ? "Paste a longer job description to continue."
                : "Ready to analyze."}
          </p>
          <Button
            size="lg"
            disabled={!canAnalyze}
            onClick={onAnalyze}
            className="bg-brand text-brand-foreground hover:bg-brand/90"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Run analysis
              </>
            )}
          </Button>
        </div>

        {loading && (
          <div className="surface-card mt-10 flex flex-col items-center justify-center gap-3 p-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
            <p className="text-sm font-medium">Reading resume & JD, scoring fit, drafting suggestions…</p>
            <p className="text-xs text-muted-foreground">Usually takes 10–30 seconds.</p>
          </div>
        )}

        {result && !loading && (
          <section id="results" className="mt-12 space-y-6">
            {result.isDemo && (
              <div className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/10 p-3 text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 text-warning-foreground" />
                <div>
                  <p className="font-medium">Showing demo analysis</p>
                  <p className="text-xs text-muted-foreground">
                    The Gemini API call did not return a result (missing key, quota, or model
                    error). Configure <code>GOOGLE_API_KEY</code> to run a real analysis.
                  </p>
                </div>
              </div>
            )}

            <ScoreDisplay result={result} />

            <Tabs defaultValue="suggestions" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                <TabsTrigger value="interview">Interview Prep</TabsTrigger>
                <TabsTrigger value="resume">Tailored Resume</TabsTrigger>
              </TabsList>
              <TabsContent value="suggestions" className="mt-5">
                <SuggestionsPanel result={result} />
              </TabsContent>
              <TabsContent value="interview" className="mt-5">
                <InterviewPanel result={result} />
              </TabsContent>
              <TabsContent value="resume" className="mt-5">
                <TailoredResumePanel result={result} />
              </TabsContent>
            </Tabs>
          </section>
        )}

        {!result && !loading && (
          <div className="mt-12 rounded-lg border border-dashed border-border p-10 text-center">
            <h3 className="text-sm font-semibold">No analysis yet</h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              Add your resume and a job description above, then run analysis. Your inputs
              never leave this session.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
