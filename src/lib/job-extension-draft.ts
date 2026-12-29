export type JobExtensionDraft = {
  jobUrl: string;
  title: string;
  description: string;
};

function parseJobUrl(value: string) {
  if (value.length > 2048) return null;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}

export function jobLinkKey(value: string) {
  const url = parseJobUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^www\./, "");

  if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
    const id =
      url.searchParams.get("currentJobId") ??
      url.pathname.match(/\/jobs\/view\/(?:[^/]*-)?(\d+)\/?$/)?.[1];
    if (id && /^\d+$/.test(id)) return `linkedin:${id}`;
  }
  if (host === "indeed.com" || host.endsWith(".indeed.com")) {
    const id = url.searchParams.get("jk") ?? url.searchParams.get("vjk");
    if (id) return `indeed:${id}`;
  }
  if (host === "jobstreet.com" || host.endsWith(".jobstreet.com")) {
    const id = url.pathname.match(/\/job\/(\d+)(?:\/|$)/)?.[1];
    if (id) return `jobstreet:${id}`;
  }

  for (const key of [...url.searchParams.keys()]) {
    if (key.startsWith("utm_") || ["trk", "trackingId"].includes(key)) {
      url.searchParams.delete(key);
    }
  }
  url.searchParams.sort();
  return `${url.protocol}//${host}${url.port ? ":" + url.port : ""}${url.pathname.replace(/\/$/, "")}${url.search}`;
}

export function parseJobExtensionDraft(hash: string): JobExtensionDraft | null {
  if (!hash.startsWith("#silamar-job=") || hash.length > 100_000) return null;
  const raw = new URLSearchParams(hash.slice(1)).get("silamar-job");
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("jobUrl" in value) ||
      typeof value.jobUrl !== "string"
    )
      return null;
    const url = parseJobUrl(value.jobUrl);
    if (!url) return null;
    return {
      jobUrl: url.href,
      title:
        "title" in value && typeof value.title === "string"
          ? value.title.trim().slice(0, 200)
          : "",
      description:
        "description" in value && typeof value.description === "string"
          ? value.description.trim().slice(0, 5000)
          : "",
    };
  } catch {
    return null;
  }
}

export function consumeJobExtensionDraft() {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith("#silamar-job=")) return null;
  window.history.replaceState(null, "", pathname + search);
  return parseJobExtensionDraft(hash);
}
