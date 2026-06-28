import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  LevelFormat,
  BorderStyle,
  PageOrientation,
} from "docx";
import { saveAs } from "file-saver";
import type { TailoredResume } from "./types";

// Section heading — bold, all caps, with a thin bottom rule (matches the template).
function sectionHeading(text: string) {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "111827", space: 4 },
    },
    children: [
      new TextRun({ text: text.toUpperCase(), bold: true, size: 24, color: "111827" }),
    ],
  });
}

function bullet(text: string) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 60 },
    children: [new TextRun({ text, size: 22 })],
  });
}

function line(text: string, opts?: { bold?: boolean; size?: number; color?: string }) {
  return new Paragraph({
    spacing: { after: 40 },
    children: [
      new TextRun({
        text,
        bold: opts?.bold,
        size: opts?.size ?? 22,
        color: opts?.color,
      }),
    ],
  });
}

export async function exportResumeToDocx(resume: TailoredResume, fileName = "resume.docx") {
  const children: Paragraph[] = [];

  // === Header (centered) ===
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [
        new TextRun({ text: (resume.name || "").toUpperCase(), bold: true, size: 40 }),
      ],
    }),
  );
  if (resume.headline) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 40 },
        children: [new TextRun({ text: resume.headline, size: 22, color: "4B5563" })],
      }),
    );
  }
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
      children: [new TextRun({ text: resume.contact, size: 20, color: "374151" })],
    }),
  );

  // === Objective ===
  if (resume.summary) {
    children.push(sectionHeading("Objective"), line(resume.summary));
  }

  // === Education ===
  if (resume.education?.length) {
    children.push(sectionHeading("Education"));
    for (const ed of resume.education) {
      children.push(
        new Paragraph({
          spacing: { after: 20 },
          children: [
            new TextRun({ text: ed.school, bold: true, size: 22 }),
            ed.dates
              ? new TextRun({ text: `   ${ed.dates}`, size: 20, color: "6B7280" })
              : new TextRun({ text: "" }),
          ],
        }),
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: ed.degree, size: 22 }),
            ed.details
              ? new TextRun({ text: `  |  ${ed.details}`, size: 22, color: "374151" })
              : new TextRun({ text: "" }),
          ],
        }),
      );
    }
  }

  // === Skills (categorized when available) ===
  const hasCategories = resume.skillCategories && resume.skillCategories.length > 0;
  if (hasCategories || resume.skills?.length) {
    children.push(sectionHeading("Skills"));
    if (hasCategories) {
      for (const cat of resume.skillCategories!) {
        children.push(
          new Paragraph({
            spacing: { after: 40 },
            children: [
              new TextRun({ text: `${cat.label}: `, bold: true, size: 22 }),
              new TextRun({ text: cat.items.join(", "), size: 22 }),
            ],
          }),
        );
      }
    } else {
      children.push(line(resume.skills.join(" • ")));
    }
  }

  // === Projects ===
  if (resume.projects?.length) {
    children.push(sectionHeading("Projects"));
    for (const p of resume.projects) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 20 },
          children: [
            new TextRun({ text: p.name, bold: true, size: 22 }),
            p.tech
              ? new TextRun({ text: `   ${p.tech}`, size: 20, color: "6B7280", italics: true })
              : new TextRun({ text: "" }),
          ],
        }),
      );
      if (p.description) children.push(line(p.description));
      for (const b of p.bullets || []) children.push(bullet(b));
    }
  }

  // === Experience ===
  if (resume.experience?.length) {
    children.push(sectionHeading("Experience"));
    for (const exp of resume.experience) {
      children.push(
        new Paragraph({
          spacing: { before: 120, after: 20 },
          children: [
            new TextRun({ text: `${exp.title}, `, bold: true, size: 22 }),
            new TextRun({ text: exp.company, bold: true, size: 22 }),
            new TextRun({
              text: `   ${exp.dates}${exp.location ? "  •  " + exp.location : ""}`,
              size: 20,
              color: "6B7280",
            }),
          ],
        }),
      );
      for (const b of exp.bullets) children.push(bullet(b));
    }
  }

  // === Leadership & Activities ===
  if (resume.leadership?.length) {
    children.push(sectionHeading("Leadership & Activities"));
    for (const b of resume.leadership) children.push(bullet(b));
  }

  const doc = new Document({
    creator: "AI Resume Analyzer",
    title: `${resume.name} — Resume`,
    styles: {
      default: { document: { run: { font: "Calibri", size: 22 } } },
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 240 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 12240,
              height: 15840,
              orientation: PageOrientation.PORTRAIT,
            },
            margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, fileName);
}
