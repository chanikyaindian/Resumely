import { useCallback, useRef, useState } from "react";
import { Upload, FileText, Loader2, X } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { extractTextFromFile } from "@/lib/parse-resume";
import { toast } from "sonner";

type Props = {
  value: string;
  onChange: (text: string) => void;
};

export function JdInput({ value, onChange }: Props) {
  const [parsing, setParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setParsing(true);
      try {
        const text = await extractTextFromFile(file);
        if (!text || text.length < 20) throw new Error("Couldn't read text from this file.");
        onChange(text);
        setFileName(file.name);
        toast.success("JD loaded", {
          description: `${file.name} — ${text.length.toLocaleString()} chars extracted.`,
        });
      } catch (e) {
        toast.error("Couldn't read that file", {
          description: e instanceof Error ? e.message : "Try a PDF, DOCX, or TXT.",
        });
      } finally {
        setParsing(false);
      }
    },
    [onChange],
  );

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label className="text-sm font-medium">Job Description</label>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {value.length.toLocaleString()} chars
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7"
            onClick={() => inputRef.current?.click()}
            disabled={parsing}
          >
            {parsing ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Upload className="mr-1.5 h-3.5 w-3.5" />
            )}
            Upload file
          </Button>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {fileName && (
        <div className="mb-2 flex items-center justify-between rounded-md border border-border bg-muted/40 px-2.5 py-1.5 text-xs">
          <span className="flex items-center gap-1.5 truncate">
            <FileText className="h-3.5 w-3.5 text-brand" />
            <span className="truncate">{fileName}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setFileName(null);
              onChange("");
            }}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Clear JD"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files?.[0];
          if (f) void handleFile(f);
        }}
        className={dragOver ? "rounded-md ring-2 ring-brand/40" : ""}
      >
        <Textarea
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (fileName) setFileName(null);
          }}
          placeholder="Paste the full job description — or drop a PDF/DOCX/TXT here."
          className="min-h-65 resize-y text-sm"
        />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        Drop a file anywhere on the box, or use Upload. PDF / DOCX / TXT.
      </p>
    </div>
  );
}
