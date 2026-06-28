export type SubScores = {
  skillMatch: number;
  keywordMatch: number;
  experienceRelevance: number;
  roleAlignment: number;
  atsReadability: number;
};

export type Suggestion = {
  priority: "high" | "medium" | "low";
  category:
    | "Missing Skills"
    | "Summary"
    | "Bullet Points"
    | "Metrics"
    | "Section Gaps"
    | "Formatting"
    | "Keyword Gaps";
  title: string;
  description: string;
};

export type InterviewQuestion = { question: string; why: string };

export type InterviewQuestions = {
  technical: InterviewQuestion[];
  behavioral: InterviewQuestion[];
  project: InterviewQuestion[];
  roleSpecific: InterviewQuestion[];
  resumeClarification: InterviewQuestion[];
};

export type ResumeExperience = {
  title: string;
  company: string;
  location?: string;
  dates: string;
  bullets: string[];
};

export type ResumeEducation = {
  degree: string;
  school: string;
  dates?: string;
  details?: string;
};

export type ResumeProject = {
  name: string;
  tech?: string;
  description?: string;
  bullets?: string[];
};

export type SkillCategory = {
  label: string;
  items: string[];
};

export type TailoredResume = {
  name: string;
  headline: string;
  contact: string;
  /** Maps to OBJECTIVE section in the template. */
  summary: string;
  /** Flat skills (fallback / used by exporters when categories are empty). */
  skills: string[];
  /** Grouped skills as in the template, e.g. "AI & Tech", "Tools", "Concepts", "Soft Skills". */
  skillCategories?: SkillCategory[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  projects?: ResumeProject[];
  /** Leadership & Activities bullets. */
  leadership?: string[];
};

export type JDInsights = {
  role: string;
  seniority: string;
  domain: string;
  topSkills: string[];
  topKeywords: string[];
  keyResponsibilities: string[];
  tools: string[];
};

export type AnalysisResult = {
  fitScore: number;
  subScores: SubScores;
  scoreRationale: string;
  jdInsights: JDInsights;
  suggestions: Suggestion[];
  interviewQuestions: InterviewQuestions;
  tailoredResume: TailoredResume;
  isDemo: boolean;
};
