"use server";

import { and, desc, eq, isNotNull } from "drizzle-orm";

import { db } from "@/db";
import { jobApplications } from "@/db/schema";
import { getSessionUser } from "@/lib/auth/session";
import { jobLinkKey } from "@/lib/job-extension-draft";

export async function getJobLinkStatus(jobUrl: string) {
  const user = await getSessionUser();
  if (!user) return { state: "login" } as const;

  const key = typeof jobUrl === "string" ? jobLinkKey(jobUrl) : null;
  if (!key) return { state: "unknown" } as const;

  const jobs = await db
    .select({ url: jobApplications.jobUrl, status: jobApplications.status })
    .from(jobApplications)
    .where(
      and(
        eq(jobApplications.userId, user.id),
        isNotNull(jobApplications.jobUrl),
      ),
    )
    .orderBy(desc(jobApplications.updatedAt));

  const job = jobs.find(({ url }) => url && jobLinkKey(url) === key);
  return job
    ? ({ state: "tracked", status: job.status } as const)
    : ({ state: "new" } as const);
}
