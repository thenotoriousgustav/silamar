import { load } from "cheerio";
import { z } from "zod";

import type { JobType } from "../types";

const greenhouseJob = z.object({
  title: z.string().trim().min(1),
  company_name: z.string().nullish(),
  location: z.object({ name: z.string().nullish() }).nullish(),
  content: z.string().nullish(),
});

const leverJob = z.object({
  text: z.string().trim().min(1),
  categories: z
    .object({
      location: z.string().nullish(),
      commitment: z.string().nullish(),
    })
    .nullish(),
  descriptionPlain: z.string().nullish(),
  lists: z.array(z.object({ text: z.string(), content: z.string() })).nullish(),
  additionalPlain: z.string().nullish(),
  salaryDescriptionPlain: z.string().nullish(),
});

const jobTypes: Record<string, JobType> = {
  fulltime: "full-time",
  parttime: "part-time",
  intern: "internship",
  internship: "internship",
  contract: "contract",
  freelance: "freelance",
};

export function normalizeJobType(value?: string | null): JobType | undefined {
  const key = value?.toLowerCase().replace(/[\s_-]/g, "") ?? "";
  return Object.hasOwn(jobTypes, key) ? jobTypes[key] : undefined;
}

function htmlToText(html: string) {
  const $ = load(html, undefined, false);
  $("script, style, template").remove();
  $("br").replaceWith("\n");
  $("p, div, li, h1, h2, h3, h4").append("\n");
  return $.root().text().trim();
}

export function parsePublicJob(
  source: "Greenhouse" | "Lever",
  payload: unknown,
) {
  if (source === "Greenhouse") {
    const result = greenhouseJob.safeParse(payload);
    if (!result.success) return null;
    const data = result.data;
    // Greenhouse delivers job description markup as escaped HTML.
    const content = data.content ?? "";
    const html =
      content.includes("&lt;") && !content.includes("<")
        ? load(content, undefined, false).root().text()
        : content;
    return {
      position: data.title,
      company: data.company_name ?? undefined,
      location: data.location?.name ?? undefined,
      description: htmlToText(html),
    };
  }

  const result = leverJob.safeParse(payload);
  if (!result.success) return null;
  const data = result.data;
  return {
    position: data.text,
    location: data.categories?.location ?? undefined,
    type: normalizeJobType(data.categories?.commitment),
    description: [
      data.descriptionPlain,
      ...(data.lists ?? []).map(
        ({ text, content }) => `${text}\n${htmlToText(content)}`,
      ),
      data.additionalPlain,
    ]
      .filter(Boolean)
      .join("\n\n"),
    salary: data.salaryDescriptionPlain ?? undefined,
  };
}
