"use server";

import { getSessionUser } from "@/lib/auth/session";
import type { ActionResult } from "@/types/action-result";

import type { JobApplicationFormValues } from "../schemas";
import { normalizeJobType, parsePublicJob } from "../utils/parse-public-job";
import { resolveImportLink } from "../utils/resolve-import-link";

import { scrapeLinkedInJob } from "./scrape-linkedin-job";

type ImportedFields = Partial<
  Pick<
    JobApplicationFormValues,
    "company" | "position" | "location" | "type" | "salary" | "description"
  >
> & { logoUrl?: string };
type ImportedJobLink = {
  jobUrl: string;
  fields?: ImportedFields;
  message?: string;
};

export async function importJobLink(
  input: string,
): Promise<ActionResult<ImportedJobLink>> {
  if (!(await getSessionUser())) {
    return { success: false, error: "Masuk untuk mengimpor lowongan." };
  }

  const link = resolveImportLink(input);
  if (!link)
    return { success: false, error: "Masukkan tautan lowongan yang valid." };

  const { source, jobUrl } = link;
  if (source === "LinkedIn") {
    const result = await scrapeLinkedInJob(jobUrl);
    if (result.success) {
      const {
        company,
        position,
        location,
        salary,
        description,
        type,
        logoUrl,
      } = result.data;
      return {
        success: true,
        data: {
          jobUrl: result.data.jobUrl,
          fields: {
            company,
            position,
            location: location ?? undefined,
            salary: salary ?? undefined,
            description,
            type: normalizeJobType(type),
            logoUrl: logoUrl ?? undefined,
          },
        },
      };
    }
  } else if ("endpoint" in link) {
    const fields = await fetchPublicJob(link.source, link.endpoint);
    if (fields) return { success: true, data: { jobUrl, fields } };
  }

  const message =
    source === "Indeed" || source === "JobStreet"
      ? `Tautan ${source} sudah ditambahkan. Salin detail lowongan dari situs tersebut ke formulir ini.`
      : "Tautan sudah ditambahkan. Isi detail lowongan secara manual jika data tidak tersedia.";

  return { success: true, data: { jobUrl, message } };
}

async function fetchPublicJob(
  source: "Greenhouse" | "Lever",
  endpoint: string,
) {
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "application/json" },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    return response.ok ? parsePublicJob(source, await response.json()) : null;
  } catch {
    return null;
  }
}
