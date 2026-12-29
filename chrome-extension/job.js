export const defaultOrigin = "http://localhost:3000";

export function webUrl(value) {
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

export function allowsFormFill(url) {
  return (
    url !== null &&
    !/(^|\.)(indeed\.(?:com(?:\.[a-z]{2})?|co\.[a-z]{2})|jobstreet\.com(?:\.[a-z]{2})?|linkedin\.com|seek\.(?:com\.au|co\.nz))$/.test(
      url.hostname,
    )
  );
}

export function captureJob(url, title, description = "") {
  const link = webUrl(url);
  if (!link || link.href.length > 2048) return null;
  link.hash = "";
  for (const key of [...link.searchParams.keys()]) {
    if (key.startsWith("utm_") || ["trk", "trackingId"].includes(key)) {
      link.searchParams.delete(key);
    }
  }
  link.searchParams.sort();
  return {
    jobUrl: link.href,
    title: (title || "").trim().slice(0, 200),
    description: description.trim().slice(0, 5000),
  };
}

export function handoffUrl(origin, path, job) {
  const url = new URL(path, origin);
  url.hash = new URLSearchParams({
    "silamar-job": JSON.stringify(job),
  }).toString();
  return url.href;
}
