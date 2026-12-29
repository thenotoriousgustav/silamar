type ImportLink =
  | { source: "LinkedIn"; jobUrl: string }
  | { source: "Greenhouse" | "Lever"; jobUrl: string; endpoint: string }
  | { source: "Indeed" | "JobStreet" | "other"; jobUrl: string };

export function resolveImportLink(input: unknown): ImportLink | null {
  if (typeof input !== "string" || input.length > 2048) return null;

  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    return null;
  }

  const jobUrl = url.href;
  const host = url.hostname;
  if (url.protocol === "https:" && !url.port) {
    if (
      ["linkedin.com", "www.linkedin.com", "id.linkedin.com"].includes(host)
    ) {
      return { source: "LinkedIn", jobUrl };
    }

    const greenhouse = url.pathname.match(/^\/([\w-]+)\/jobs\/(\d+)\/?$/);
    if (
      greenhouse &&
      [
        "boards.greenhouse.io",
        "job-boards.greenhouse.io",
        "boards.eu.greenhouse.io",
        "job-boards.eu.greenhouse.io",
      ].includes(host)
    ) {
      const [, board, id] = greenhouse;
      const api = host.endsWith(".eu.greenhouse.io")
        ? "boards-api.eu.greenhouse.io"
        : "boards-api.greenhouse.io";
      return {
        source: "Greenhouse",
        jobUrl,
        endpoint: `https://${api}/v1/boards/${board}/jobs/${id}`,
      };
    }

    const lever = url.pathname.match(
      /^\/([\w-]+)\/([\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})(?:\/apply)?\/?$/i,
    );
    if (lever && ["jobs.lever.co", "jobs.eu.lever.co"].includes(host)) {
      const [, site, id] = lever;
      const api =
        host === "jobs.eu.lever.co" ? "api.eu.lever.co" : "api.lever.co";
      return {
        source: "Lever",
        jobUrl,
        endpoint: `https://${api}/v0/postings/${site}/${id}`,
      };
    }
  }

  if (/(^|\.)indeed\.com$/.test(host)) return { source: "Indeed", jobUrl };
  if (/(^|\.)jobstreet\.com(?:\.[a-z]{2})?$/.test(host))
    return { source: "JobStreet", jobUrl };
  return { source: "other", jobUrl };
}
