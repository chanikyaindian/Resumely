import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSessionUser } from "./session.server";
import { requireAuth } from "./auth-middleware";
import { getDb } from "./mongo.server";
import {
  emptyProfile,
  type Profile,
  type ProfilePersonal,
  type ProfileEducation,
  type ProfileExperience,
  type ProfileProject,
  type ProfileSkillCategory,
  type ProfileActivity,
  type SessionUser,
} from "./types-profile";

export const getMe = createServerFn({ method: "GET" }).handler(
  async (): Promise<SessionUser | null> => {
    return getSessionUser();
  },
);

async function loadProfile(userId: string): Promise<Profile> {
  const db = await getDb();
  const doc = await db.collection("profiles").findOne({ userId });
  if (!doc) return emptyProfile();
  const empty = emptyProfile();
  return {
    personal: { ...empty.personal, ...(doc.personal ?? {}) },
    education: doc.education ?? [],
    experience: doc.experience ?? [],
    projects: doc.projects ?? [],
    skillCategories: doc.skillCategories ?? [],
    activities: doc.activities ?? [],
  };
}

export const getMyProfile = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .handler(async ({ context }): Promise<Profile> => {
    return loadProfile(context.user.id);
  });

const personalSchema = z.object({
  name: z.string().max(120),
  headline: z.string().max(160),
  email: z.string().max(160),
  phone: z.string().max(60),
  location: z.string().max(120),
  linkedin: z.string().max(200),
  github: z.string().max(200),
  portfolio: z.string().max(200),
  summary: z.string().max(2000),
});

const educationSchema = z.object({
  id: z.string(),
  degree: z.string().max(200),
  school: z.string().max(200),
  dates: z.string().max(80),
  details: z.string().max(400),
});

const experienceSchema = z.object({
  id: z.string(),
  title: z.string().max(160),
  company: z.string().max(160),
  location: z.string().max(120),
  dates: z.string().max(80),
  bullets: z.array(z.string().max(500)).max(20),
});

const projectSchema = z.object({
  id: z.string(),
  name: z.string().max(160),
  tech: z.string().max(300),
  description: z.string().max(600),
  link: z.string().max(300),
  bullets: z.array(z.string().max(500)).max(20),
});

const skillCategorySchema = z.object({
  id: z.string(),
  label: z.string().max(80),
  items: z.array(z.string().max(80)).max(50),
});

const activitySchema = z.object({
  id: z.string(),
  text: z.string().max(500),
});

const sectionPayload = z.discriminatedUnion("section", [
  z.object({ section: z.literal("personal"), data: personalSchema }),
  z.object({ section: z.literal("education"), data: z.array(educationSchema).max(20) }),
  z.object({ section: z.literal("experience"), data: z.array(experienceSchema).max(20) }),
  z.object({ section: z.literal("projects"), data: z.array(projectSchema).max(30) }),
  z.object({
    section: z.literal("skillCategories"),
    data: z.array(skillCategorySchema).max(15),
  }),
  z.object({ section: z.literal("activities"), data: z.array(activitySchema).max(20) }),
]);

export type SectionPayload = z.infer<typeof sectionPayload>;

export const updateProfileSection = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .inputValidator((input: unknown) => sectionPayload.parse(input))
  .handler(async ({ data, context }) => {
    const db = await getDb();
    await db.collection("profiles").updateOne(
      { userId: context.user.id },
      {
        $set: { [data.section]: data.data, updatedAt: new Date() },
        $setOnInsert: { userId: context.user.id, createdAt: new Date() },
      },
      { upsert: true },
    );
    return { ok: true };
  });

export type {
  Profile,
  ProfilePersonal,
  ProfileEducation,
  ProfileExperience,
  ProfileProject,
  ProfileSkillCategory,
  ProfileActivity,
};
