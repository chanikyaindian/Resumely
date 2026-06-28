import type { AnalysisResult } from "./types";

export const demoAnalysis: AnalysisResult = {
  isDemo: true,
  fitScore: 72,
  subScores: {
    skillMatch: 78,
    keywordMatch: 65,
    experienceRelevance: 80,
    roleAlignment: 74,
    atsReadability: 82,
  },
  scoreRationale:
    "Strong overlap on core engineering skills and relevant product experience, but the resume is missing several specific keywords from the job description (e.g. 'distributed systems', 'observability') and lacks quantified impact in recent bullets. Formatting is clean and ATS-friendly.",
  jdInsights: {
    role: "Senior Software Engineer",
    seniority: "Senior",
    domain: "B2B SaaS / Developer Tools",
    topSkills: ["TypeScript", "Node.js", "PostgreSQL", "AWS", "System Design"],
    topKeywords: [
      "distributed systems",
      "observability",
      "API design",
      "scalability",
      "code review",
      "mentorship",
    ],
    keyResponsibilities: [
      "Design and ship customer-facing features end-to-end",
      "Improve reliability and performance of core services",
      "Mentor mid-level engineers and lead code reviews",
    ],
    tools: ["TypeScript", "Node.js", "PostgreSQL", "Docker", "AWS", "Datadog"],
  },
  suggestions: [
    {
      priority: "high",
      category: "Keyword Gaps",
      title: "Add missing JD keywords",
      description:
        "The JD repeatedly mentions 'distributed systems', 'observability', and 'API design'. Weave them naturally into your summary and the most relevant role's bullets.",
    },
    {
      priority: "high",
      category: "Metrics",
      title: "Quantify recent impact",
      description:
        "Top three bullets in your current role lack numbers. Add metrics like throughput, latency, % adoption, or revenue impact to demonstrate scale.",
    },
    {
      priority: "medium",
      category: "Summary",
      title: "Tighten the summary",
      description:
        "Lead with the role you're targeting and 1–2 differentiators (e.g. systems you scaled, teams you mentored). Aim for 2–3 sentences.",
    },
    {
      priority: "medium",
      category: "Bullet Points",
      title: "Use action + impact + tech pattern",
      description:
        "Rewrite bullets as 'Did X (action) resulting in Y (impact) using Z (tech)'. Front-load strong verbs.",
    },
    {
      priority: "low",
      category: "Formatting",
      title: "Keep formatting ATS-safe",
      description:
        "Avoid tables, multi-column layouts, headers/footers, and graphics. Standard section names (Summary, Experience, Skills, Education) parse best.",
    },
  ],
  interviewQuestions: {
    technical: [
      {
        question:
          "Walk me through how you would design a rate limiter for a multi-tenant API.",
        why: "JD emphasizes API design and scalability — expect a system-design probe.",
      },
      {
        question: "How do you decide between a relational DB and a key-value store for a new service?",
        why: "Postgres and broader datastore choice show up in the responsibilities.",
      },
      {
        question: "Describe how you'd add observability to an existing microservice.",
        why: "Observability is a recurring keyword in the JD.",
      },
    ],
    behavioral: [
      {
        question: "Tell me about a time you mentored an engineer through a difficult project.",
        why: "Mentorship is called out explicitly in the responsibilities.",
      },
      {
        question: "Describe a disagreement you had with a teammate on technical direction.",
        why: "Senior roles assess collaboration and influence.",
      },
    ],
    project: [
      {
        question:
          "Pick a project on your resume — what was the hardest engineering decision and how did you make it?",
        why: "Probes depth on a concrete deliverable from your resume.",
      },
    ],
    roleSpecific: [
      {
        question: "How do you balance shipping speed with long-term reliability?",
        why: "Reflects the JD focus on shipping features and improving reliability.",
      },
    ],
    resumeClarification: [
      {
        question: "Your last role mentions 'led platform redesign' — what was your specific scope?",
        why: "Generic phrasing on the resume invites clarification.",
      },
    ],
  },
  tailoredResume: {
    name: "B Chanikya",
    headline: "Computer Science (AI/ML) Student • Aspiring AI Engineer",
    contact:
      "Hyderabad, Telangana | chanikyaindian@gmail.com | +91-6303560383 | linkedin.com/in/chanikyaindian | github.com/chanikyaindian",
    summary:
      "Computer Science (AI/ML) student with hands-on experience building AI-powered tools and leading team projects. Eager to apply structured thinking, requirement analysis, and AI domain knowledge to support proposal strategy and project documentation.",
    skills: [
      "Python",
      "LangChain",
      "Google Gemini API",
      "TensorFlow",
      "Git",
      "GitHub",
      "Postman",
      "Vercel",
      "Docker",
      "Requirement Analysis",
      "SDLC",
      "OOP",
      "Technical Writing",
      "Team Coordination",
    ],
    skillCategories: [
      {
        label: "AI & Tech",
        items: ["Python", "LangChain", "Google Gemini API", "TensorFlow (basics)"],
      },
      { label: "Tools", items: ["Git", "GitHub", "Postman", "Vercel", "Docker (basics)"] },
      {
        label: "Concepts",
        items: ["Requirement Analysis", "Structured Problem Solving", "SDLC", "OOP"],
      },
      {
        label: "Soft Skills",
        items: [
          "Technical Writing",
          "Team Coordination",
          "Stakeholder Communication",
        ],
      },
    ],
    experience: [],
    projects: [
      {
        name: "AI Resume Analyzer",
        tech: "JavaScript, LangChain, Google Gemini API, Node.js",
        bullets: [
          "Analyzed client requirements (job descriptions) and translated them into structured compatibility reports identifying skill gaps and actionable improvements.",
          "Designed a structured feedback system mapping candidate profiles to role expectations, producing clear, template-based output.",
          "Built and deployed a full working application independently; managed phases from requirement gathering to delivery.",
        ],
      },
      {
        name: "Food Detection Using CNN",
        tech: "Python, TensorFlow, Keras, OpenCV",
        bullets: [
          "Defined a clear problem statement and executed an end-to-end AI project from dataset design to a working classification model.",
          "Documented methodology, model decisions, and outcomes — developing structured written reporting throughout the project lifecycle.",
        ],
      },
    ],
    education: [
      {
        degree: "B.Tech, Computer Science & Engineering (AI/ML)",
        school: "Neil Gogte Institute of Technology, Hyderabad",
        dates: "2024 – 2027 (Ongoing)",
        details: "CGPA: 8.2 / 10.0",
      },
      {
        degree: "Diploma in Computer Science & Engineering",
        school: "Sree Dattha Institute of Engineering and Science",
        dates: "2021 – 2024",
        details: "CGPA: 9.2 / 10.0",
      },
    ],
    leadership: [
      "Team Lead for 3 college projects — coordinated task delegation, managed Git workflow, and ran code reviews to keep quality and delivery on track.",
      "Maintained strong academics (9.2 Diploma CGPA, 8.2 B.Tech CGPA) while independently building and deploying two AI projects.",
    ],
  },
};
