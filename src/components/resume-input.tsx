import { useCallback, useRef, useState } from "react";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { extractTextFromFile } from "@/lib/parse-resume";
import { toast } from "sonner";

type Props = {
  value: string;
  onChange: (text: string) => void;
};

export function ResumeInput({ value, onChange }: Props) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setIsParsing(true);
      try {
        const text = await extractTextFromFile(file);
        if (!text || text.length < 20) {
          throw new Error("We couldn't read meaningful text from this file.");
        }
        onChange(text);
        setFileName(file.name);
        toast.success("Resume parsed", {
          description: `${file.name} — ${text.length.toLocaleString()} characters extracted.`,
        });
      } catch (e) {
        toast.error("Couldn't read that file", {
          description: e instanceof Error ? e.message : "Try a different PDF, DOCX, or TXT.",
        });
      } finally {
        setIsParsing(false);
      }
    },
    [onChange],
  );

  return (
    <Tabs defaultValue="upload" className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium">Your Resume</label>
        <TabsList className="h-8">
          <TabsTrigger value="upload" className="text-xs">Upload</TabsTrigger>
          <TabsTrigger value="paste" className="text-xs">Paste text</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="upload" className="mt-0">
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
          className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
            dragOver ? "border-brand bg-brand-soft" : "border-border bg-muted/40"
          }`}
        >
          {isParsing ? (
            <>
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-brand" />
              <p className="text-sm text-muted-foreground">Reading your resume…</p>
            </>
          ) : fileName ? (
            <>
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-md bg-brand/10 text-brand">
                <FileText className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium">{fileName}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {value.length.toLocaleString()} characters parsed
              </p>
              <div className="mt-3 flex gap-2">
                <Button variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
                  Replace
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setFileName(null);
                    onChange("");
                  }}
                >
                  <X className="mr-1 h-3 w-3" /> Clear
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-md bg-background text-muted-foreground shadow-sm">
                <Upload className="h-5 w-5" />
              </div>
              <p className="text-sm font-medium">Drop your resume here</p>
              <p className="mt-1 text-xs text-muted-foreground">PDF, DOCX, or TXT — up to 10MB</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => inputRef.current?.click()}
              >
                Choose file
              </Button>
            </>
          )}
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

        {value && (
          <details className="mt-3 rounded-md border border-border bg-card">
            <summary className="cursor-pointer px-3 py-2 text-xs font-medium text-muted-foreground">
              Preview parsed text
            </summary>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap px-3 pb-3 text-xs text-foreground/80">
              {value}
            </pre>
          </details>
        )}
      </TabsContent>

      <TabsContent value="paste" className="mt-0">
        <Textarea
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setFileName(null);
          }}
          placeholder="Paste the full text of your resume here…"
          className="min-h-[220px] resize-y font-mono text-sm"
        />
        <p className="mt-2 text-xs text-muted-foreground">
          {value.length.toLocaleString()} characters
        </p>
      </TabsContent>
    </Tabs>
  );
}
