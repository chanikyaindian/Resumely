import type { AnalysisResult } from "@/lib/types";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

const SUB_LABELS: Record<keyof AnalysisResult["subScores"], string> = {
  skillMatch: "Skill match",
  keywordMatch: "Keyword match",
  experienceRelevance: "Experience relevance",
  roleAlignment: "Role alignment",
  atsReadability: "ATS readability",
};

function scoreColor(n: number) {
  if (n >= 80) return "text-success";
  if (n >= 60) return "text-brand";
  if (n >= 40) return "text-warning";
  return "text-destructive";
}

function ring(score: number) {
  const radius = 56;
  const c = 2 * Math.PI * radius;
  const offset = c - (score / 100) * c;
  return { c, offset, radius };
}

export function ScoreDisplay({ result }: { result: AnalysisResult }) {
  const { c, offset, radius } = ring(result.fitScore);
  return (
    <div className="grid gap-6 md:grid-cols-[260px_1fr]">
      <div className="surface-card flex flex-col items-center justify-center p-6">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              className="text-muted"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={c}
              strokeDashoffset={offset}
              className={scoreColor(result.fitScore)}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-4xl font-bold tracking-tight ${scoreColor(result.fitScore)}`}>
              {result.fitScore}
            </span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
        </div>
        <p className="mt-3 text-sm font-medium">Job Fit Score</p>
        <p className="text-center text-xs text-muted-foreground">
          Explainable estimate — not a real ATS score.
        </p>
      </div>

      <div className="surface-card p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{result.jdInsights.role}</Badge>
          <Badge variant="outline">{result.jdInsights.seniority}</Badge>
          <Badge variant="outline">{result.jdInsights.domain}</Badge>
        </div>
        <p className="mb-5 text-sm leading-relaxed text-foreground/85">
          {result.scoreRationale}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(result.subScores) as Array<keyof AnalysisResult["subScores"]>).map(
            (k) => (
              <div key={k}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium">{SUB_LABELS[k]}</span>
                  <span className={`tabular-nums ${scoreColor(result.subScores[k])}`}>
                    {result.subScores[k]}
                  </span>
                </div>
                <Progress value={result.subScores[k]} className="h-1.5" />
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
