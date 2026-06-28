import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  maxLen?: number;
  className?: string;
  ariaLabel?: string;
};

/**
 * Chip-style tag input.
 * - Enter, comma, or Tab adds the current draft
 * - Paste multiple tags separated by commas / newlines / semicolons
 * - Backspace on empty input removes the last chip
 * - Trims, dedupes case-insensitively, enforces max length / max count
 */
export function TagInput({
  value,
  onChange,
  placeholder = "Type and press Enter or , to add",
  maxTags = 50,
  maxLen = 80,
  className,
  ariaLabel,
}: Props) {
  const [draft, setDraft] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const commit = (raw: string) => {
    const parts = raw
      .split(/[,;\n\r\t]+/g)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => s.slice(0, maxLen));
    if (!parts.length) return;
    const seen = new Set(value.map((v) => v.toLowerCase()));
    const next = [...value];
    for (const p of parts) {
      const key = p.toLowerCase();
      if (seen.has(key)) continue;
      if (next.length >= maxTags) break;
      seen.add(key);
      next.push(p);
    }
    if (next.length !== value.length) onChange(next);
    setDraft("");
  };

  const remove = (i: number) => {
    const next = value.slice();
    next.splice(i, 1);
    onChange(next);
  };

  return (
    <div
      className={cn(
        "flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 text-sm shadow-sm transition focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
        className,
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag, i) => (
        <span
          key={`${tag}-${i}`}
          className="group inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              remove(i);
            }}
            className="rounded-full p-0.5 text-primary/60 hover:bg-primary/15 hover:text-primary"
            aria-label={`Remove ${tag}`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={draft}
        aria-label={ariaLabel ?? "Add tag"}
        placeholder={value.length === 0 ? placeholder : ""}
        onChange={(e) => {
          const v = e.target.value;
          // If user typed a comma in the middle, commit immediately
          if (/[,\n]/.test(v)) {
            commit(v);
            return;
          }
          setDraft(v.slice(0, maxLen));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === "Tab") {
            if (draft.trim()) {
              e.preventDefault();
              commit(draft);
            }
          } else if (e.key === "Backspace" && !draft && value.length) {
            e.preventDefault();
            remove(value.length - 1);
          }
        }}
        onBlur={() => draft.trim() && commit(draft)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (/[,;\n\r\t]/.test(text)) {
            e.preventDefault();
            commit(text);
          }
        }}
        className="min-w-[8ch] flex-1 border-0 bg-transparent px-1 py-0.5 text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}
