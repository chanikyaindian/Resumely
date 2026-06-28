import type { AnalysisResult, InterviewQuestion } from "@/lib/types";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const SECTION_LABELS: Record<keyof AnalysisResult["interviewQuestions"], string> = {
  technical: "Technical",
  behavioral: "Behavioral",
  project: "Project-based",
  roleSpecific: "Role-specific",
  resumeClarification: "Resume clarification",
};

export function InterviewPanel({ result }: { result: AnalysisResult }) {
  const sections = Object.keys(result.interviewQuestions) as Array<
    keyof AnalysisResult["interviewQuestions"]
  >;
  const total = sections.reduce(
    (n, s) => n + result.interviewQuestions[s].length,
    0,
  );

  const copyAll = async () => {
    const text = sections
      .map((s) => {
        const items = result.interviewQuestions[s];
        if (!items.length) return "";
        return `# ${SECTION_LABELS[s]}\n${items
          .map((q, i) => `${i + 1}. ${q.question}\n   Why: ${q.why}`)
          .join("\n")}`;
      })
      .filter(Boolean)
      .join("\n\n");
    await navigator.clipboard.writeText(text);
    toast.success("Copied all questions");
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {total} likely questions, grouped by type.
        </p>
        <Button variant="outline" size="sm" onClick={copyAll}>
          <Copy className="mr-1.5 h-3.5 w-3.5" /> Copy all
        </Button>
      </div>
      {sections.map((s) => {
        const items = result.interviewQuestions[s];
        if (!items.length) return null;
        return (
          <section key={s} className="surface-card p-5">
            <h4 className="mb-3 text-sm font-semibold">{SECTION_LABELS[s]}</h4>
            <ul className="space-y-3">
              {items.map((q: InterviewQuestion, i: number) => (
                <li key={i} className="border-l-2 border-brand/40 pl-3">
                  <p className="text-sm font-medium leading-snug">{q.question}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground/70">Why: </span>
                    {q.why}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
