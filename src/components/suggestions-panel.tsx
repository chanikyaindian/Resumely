import type { AnalysisResult } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";

const PRIORITY_STYLES = {
  high: {
    label: "High impact",
    badge: "bg-destructive/10 text-destructive border-destructive/20",
    icon: AlertTriangle,
  },
  medium: {
    label: "Medium impact",
    badge: "bg-warning/15 text-warning-foreground border-warning/30",
    icon: Info,
  },
  low: {
    label: "Polish",
    badge: "bg-success/10 text-success border-success/20",
    icon: CheckCircle2,
  },
} as const;

export function SuggestionsPanel({ result }: { result: AnalysisResult }) {
  const sorted = [...result.suggestions].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 } as const;
    return order[a.priority] - order[b.priority];
  });

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {sorted.length} actionable improvements, prioritized by impact.
      </p>
      <ul className="space-y-3">
        {sorted.map((s, i) => {
          const meta = PRIORITY_STYLES[s.priority];
          const Icon = meta.icon;
          return (
            <li key={i} className="surface-card p-4">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${meta.badge}`}>
                  <Icon className="h-3 w-3" /> {meta.label}
                </span>
                <Badge variant="outline" className="text-xs font-normal">
                  {s.category}
                </Badge>
              </div>
              <h4 className="text-sm font-semibold">{s.title}</h4>
              <p className="mt-1 text-sm leading-relaxed text-foreground/80">{s.description}</p>
            </li>
          );
        })}
      </ul>

      <div className="surface-card mt-6 p-4">
        <h4 className="mb-3 text-sm font-semibold">JD signals we extracted</h4>
        <div className="space-y-3 text-sm">
          <KeywordRow label="Top skills" items={result.jdInsights.topSkills} />
          <KeywordRow label="Top keywords" items={result.jdInsights.topKeywords} />
          <KeywordRow label="Tools" items={result.jdInsights.tools} />
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Key responsibilities
            </p>
            <ul className="ml-4 list-disc space-y-1 text-foreground/85">
              {result.jdInsights.keyResponsibilities.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function KeywordRow({ label, items }: { label: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((k) => (
          <span
            key={k}
            className="rounded-md border border-border bg-background px-2 py-0.5 text-xs"
          >
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}
