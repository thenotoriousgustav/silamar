import { describe, expect, it } from "vitest";

import { jobLinkKey, parseJobExtensionDraft } from "./job-extension-draft";

function hash(data: object) {
  return "#" + new URLSearchParams({ "silamar-job": JSON.stringify(data) });
}

describe("job extension handoff", () => {
  it("imports the selected description as plain text", () => {
    const draft = {
      jobUrl: "https://id.jobstreet.com/job/123",
      title: "Pengembang",
      description: "Tulis TypeScript & uji API.\nSyarat: pengalaman.",
    };
    expect(parseJobExtensionDraft(hash(draft))).toEqual(draft);
  });

  it("rejects invalid URLs and ignores unrelated fragments", () => {
    expect(
      parseJobExtensionDraft(hash({ jobUrl: "javascript:alert(1)" })),
    ).toBeNull();
    expect(parseJobExtensionDraft("#faq")).toBeNull();
    expect(parseJobExtensionDraft("#silamar-job=%7B")).toBeNull();
  });

  it("matches the same posting across different tracking links", () => {
    expect(jobLinkKey("https://id.indeed.com/viewjob?jk=abc")).toBe(
      jobLinkKey("https://www.indeed.com/jobs?q=test&vjk=abc"),
    );
    expect(jobLinkKey("https://id.jobstreet.com/job/123?ref=search")).toBe(
      jobLinkKey("https://id.jobstreet.com/id/job/123#details"),
    );
    expect(
      jobLinkKey("https://www.linkedin.com/jobs/view/frontend-1234567890"),
    ).toBe(
      jobLinkKey(
        "https://www.linkedin.com/jobs/search/?currentJobId=1234567890",
      ),
    );
    expect(jobLinkKey("https://example.com/jobs/1?utm_source=board")).toBe(
      jobLinkKey("https://example.com/jobs/1"),
    );
    expect(jobLinkKey("https://example.com/jobs/one")).not.toBe(
      jobLinkKey("https://example.com/jobs/two"),
    );
  });
});
