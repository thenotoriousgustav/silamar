import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { importJobLink } from "./import-job-link";

const { getSessionUser, scrapeLinkedInJob } = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  scrapeLinkedInJob: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ getSessionUser }));
vi.mock("./scrape-linkedin-job", () => ({ scrapeLinkedInJob }));

const fetchJob = vi.fn<typeof fetch>();

beforeEach(() => {
  getSessionUser.mockReset().mockResolvedValue({ id: "test-user" });
  scrapeLinkedInJob.mockReset();
  fetchJob.mockReset();
  vi.stubGlobal("fetch", fetchJob);
});

afterEach(() => vi.unstubAllGlobals());

it("requires a session before making a provider request", async () => {
  getSessionUser.mockResolvedValue(null);
  await expect(
    importJobLink("https://job-boards.greenhouse.io/example/jobs/123"),
  ).resolves.toMatchObject({ success: false });
  expect(fetchJob).not.toHaveBeenCalled();
});

it.each([
  ["https://id.indeed.com/viewjob?jk=example", "Indeed"],
  ["https://id.jobstreet.com/job/123", "JobStreet"],
  [
    "https://job-boards.greenhouse.io.example.com/example/jobs/123",
    "detail lowongan",
  ],
])("keeps %s for manual entry without fetching it", async (url, message) => {
  const result = await importJobLink(url);
  expect(result).toMatchObject({
    success: true,
    data: { jobUrl: url, message: expect.stringContaining(message) },
  });
  expect(fetchJob).not.toHaveBeenCalled();
  expect(scrapeLinkedInJob).not.toHaveBeenCalled();
});

it.each(["javascript:alert(1)", "https://user:pass@jobs.lever.co/example"])(
  "rejects %s",
  async (url) => {
    await expect(importJobLink(url)).resolves.toMatchObject({
      success: false,
    });
    expect(fetchJob).not.toHaveBeenCalled();
  },
);

it("maps the Greenhouse job and decodes its description", async () => {
  fetchJob.mockResolvedValue(
    Response.json({
      title: "Software Engineer",
      company_name: "Example",
      location: { name: "Jakarta" },
      content: "&lt;p&gt;Build APIs.&lt;/p&gt;&lt;p&gt;Write tests.&lt;/p&gt;",
    }),
  );

  const result = await importJobLink(
    "https://job-boards.greenhouse.io/example/jobs/123?source=tracker",
  );
  expect(fetchJob).toHaveBeenCalledWith(
    "https://boards-api.greenhouse.io/v1/boards/example/jobs/123",
    expect.objectContaining({ redirect: "error" }),
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      fields: {
        position: "Software Engineer",
        company: "Example",
        location: "Jakarta",
        description: "Build APIs.\nWrite tests.",
      },
    },
  });
});

it("maps the Lever posting and leaves missing fields for manual entry", async () => {
  fetchJob.mockResolvedValue(
    Response.json({
      text: "Design Intern",
      descriptionPlain: "Design accessible forms.",
      categories: { commitment: "Intern", location: "Remote" },
      lists: [{ text: "Requirements", content: "<li>Figma</li>" }],
    }),
  );
  const url =
    "https://jobs.eu.lever.co/example/12345678-1234-1234-1234-1234567890ab/apply";
  const result = await importJobLink(url);
  expect(fetchJob).toHaveBeenCalledWith(
    "https://api.eu.lever.co/v0/postings/example/12345678-1234-1234-1234-1234567890ab",
    expect.objectContaining({ redirect: "error" }),
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      fields: {
        position: "Design Intern",
        location: "Remote",
        type: "internship",
        description: "Design accessible forms.\n\nRequirements\nFigma",
      },
    },
  });
  expect(result.success && result.data.fields).not.toHaveProperty("company");
});

it("reuses the LinkedIn importer", async () => {
  const url = "https://www.linkedin.com/jobs/view/1234567890";
  scrapeLinkedInJob.mockResolvedValue({
    success: true,
    data: {
      jobUrl: url,
      company: "Example",
      position: "Engineer",
      type: "Full-time",
    },
  });

  await expect(importJobLink(url)).resolves.toMatchObject({
    success: true,
    data: {
      jobUrl: url,
      fields: { company: "Example", position: "Engineer", type: "full-time" },
    },
  });
  expect(scrapeLinkedInJob).toHaveBeenCalledWith(url);
});

it("keeps the original link when the provider is unavailable", async () => {
  const url = "https://boards.greenhouse.io/example/jobs/123";
  fetchJob.mockResolvedValue(new Response(null, { status: 404 }));
  await expect(importJobLink(url)).resolves.toMatchObject({
    success: true,
    data: { jobUrl: url, message: expect.any(String) },
  });
});
