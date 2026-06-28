export type ProfilePersonal = {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
};

export type ProfileEducation = {
  id: string;
  degree: string;
  school: string;
  dates: string;
  details: string;
};

export type ProfileExperience = {
  id: string;
  title: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
};

export type ProfileProject = {
  id: string;
  name: string;
  tech: string;
  description: string;
  link: string;
  bullets: string[];
};

export type ProfileSkillCategory = {
  id: string;
  label: string;
  items: string[];
};

export type ProfileActivity = {
  id: string;
  text: string;
};

export type Profile = {
  personal: ProfilePersonal;
  education: ProfileEducation[];
  experience: ProfileExperience[];
  projects: ProfileProject[];
  skillCategories: ProfileSkillCategory[];
  activities: ProfileActivity[];
};

export const emptyProfile = (): Profile => ({
  personal: {
    name: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    github: "",
    portfolio: "",
    summary: "",
  },
  education: [],
  experience: [],
  projects: [],
  skillCategories: [],
  activities: [],
});

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  avatar: string;
};
