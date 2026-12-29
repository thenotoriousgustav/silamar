import { inspectApplication } from "./form.js";
import {
  allowsFormFill,
  captureJob,
  defaultOrigin,
  handoffUrl,
  webUrl,
} from "./job.js";

const byId = (id) => document.getElementById(id);
const setNotice = (text) => {
  byId("notice").textContent = text;
};
const profileKeys = [
  "name",
  "givenName",
  "familyName",
  "email",
  "phone",
  "location",
  "linkedin",
  "availability",
  "salary",
];
let origin = defaultOrigin;
let activeTab;
let job;
let preview;

async function loadSavedJobs() {
  const saved = Object.entries(await chrome.storage.local.get(null)).filter(
    ([key, value]) => key.startsWith("job:") && webUrl(value?.jobUrl),
  );
  const list = byId("saved-jobs");
  list.replaceChildren();
  if (!saved.length) {
    const empty = document.createElement("li");
    empty.textContent = "Belum ada lowongan tersimpan.";
    list.append(empty);
  }
  for (const [key, value] of saved.reverse()) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    link.href = value.jobUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = value.title || new URL(value.jobUrl).hostname;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary";
    remove.textContent = "Hapus";
    remove.addEventListener("click", async () => {
      await chrome.storage.local.remove(key);
      if (key === "job:" + job?.jobUrl)
        byId("save-job").textContent = "Simpan lowongan";
      await loadSavedJobs();
    });
    row.append(link, remove);
    list.append(row);
  }
}

function readProfile() {
  return Object.fromEntries(
    profileKeys.map((key) => [key, byId(key).value.trim()]),
  );
}

async function readPdf() {
  const file = byId("resume").files?.[0];
  if (!file) return null;
  if (
    file.size > 5 * 1024 * 1024 ||
    (await file.slice(0, 5).text()) !== "%PDF-"
  ) {
    throw new Error("Pilih CV berformat PDF dengan ukuran maksimal 5 MB.");
  }
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return { name: file.name, data };
}

async function inspect(values, pdf, approved = null) {
  const results = await chrome.scripting.executeScript({
    target: { tabId: activeTab.id },
    func: inspectApplication,
    args: [activeTab.url, values, pdf, approved],
  });
  return results[0].result;
}

function resetPreview() {
  preview = null;
  byId("preview-panel").hidden = true;
}

async function init() {
  const stored = await chrome.storage.local.get(["origin", "profile"]);
  origin = stored.origin || defaultOrigin;
  byId("origin").value = origin;
  for (const key of profileKeys) byId(key).value = stored.profile?.[key] ?? "";

  [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
  job = captureJob(activeTab?.url, activeTab?.title);
  byId("page-title").textContent =
    job?.title ||
    (job ? new URL(job.jobUrl).hostname : "Buka halaman lowongan di Chrome.");
  if (job) {
    const key = "job:" + job.jobUrl;
    const saved = (await chrome.storage.local.get(key))[key];
    byId("job-description").value = saved?.description || "";
    byId("save-job").textContent = saved
      ? "Perbarui lowongan"
      : "Simpan lowongan";
    byId("save-job").disabled = false;
    byId("check-status").disabled = false;
    byId("check-match").disabled = false;
  }

  if (activeTab?.id != null && allowsFormFill(webUrl(activeTab.url))) {
    byId("preview").disabled = false;
  } else {
    byId("fill-help").textContent =
      "Isi otomatis tidak tersedia di situs ini. Kamu masih bisa menyalin isian profil secara manual.";
  }
  await loadSavedJobs();
}

byId("save-origin").addEventListener("click", async () => {
  const url = webUrl(byId("origin").value.trim());
  if (
    !url ||
    (url.protocol !== "https:" &&
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))
  ) {
    setNotice("Masukkan alamat HTTPS SiLamar atau alamat localhost.");
    return;
  }
  origin = url.origin;
  byId("origin").value = origin;
  await chrome.storage.local.set({ origin });
  setNotice("Alamat SiLamar disimpan.");
});

byId("save-job").addEventListener("click", async () => {
  const saved = captureJob(
    job.jobUrl,
    job.title,
    byId("job-description").value,
  );
  await chrome.storage.local.set({ ["job:" + job.jobUrl]: saved });
  byId("save-job").textContent = "Perbarui lowongan";
  setNotice("Lowongan tersimpan di Chrome.");
  await loadSavedJobs();
});

for (const [id, path] of [
  ["check-status", "/job-tracker"],
  ["check-match", "/job-fit-analysis"],
]) {
  byId(id).addEventListener("click", () => {
    const draft = captureJob(
      job.jobUrl,
      job.title,
      byId("job-description").value,
    );
    void chrome.tabs.create({ url: handoffUrl(origin, path, draft) });
  });
}

byId("save-profile").addEventListener("click", async () => {
  const invalid = profileKeys.map(byId).find((input) => !input.checkValidity());
  if (invalid) {
    invalid.reportValidity();
    return;
  }
  await chrome.storage.local.set({ profile: readProfile() });
  setNotice("Profil disimpan di Chrome.");
});

byId("autofill").addEventListener("input", resetPreview);
byId("preview").addEventListener("click", async () => {
  resetPreview();
  const values = readProfile();
  const invalid = profileKeys.map(byId).find((input) => !input.checkValidity());
  if (invalid) {
    invalid.reportValidity();
    return;
  }

  try {
    const pdf = await readPdf();
    const result = await inspect(values, pdf ? { name: pdf.name } : null);
    if (result.changed || !result.fields.length) {
      setNotice(
        result.changed
          ? "Tab sudah berubah. Buka ulang ekstensi."
          : "Tidak ada kolom kosong yang cocok dengan data profil.",
      );
      return;
    }

    const list = byId("preview-fields");
    list.replaceChildren();
    for (const field of result.fields) {
      const row = document.createElement("li");
      row.textContent = field.label + " — " + field.value;
      list.append(row);
    }
    preview = { values, pdf, fields: result.fields };
    byId("preview-panel").hidden = false;
    setNotice(
      result.fields.some(({ key }) => key === "resume")
        ? "Periksa isian. Situs dapat mengunggah PDF saat kamu menerapkannya."
        : "Periksa nilai di atas sebelum menerapkan isian.",
    );
  } catch (error) {
    setNotice(
      error instanceof Error
        ? error.message
        : "Pratinjau tidak dapat dibuat di halaman ini.",
    );
  }
});

byId("apply").addEventListener("click", async () => {
  const current = preview;
  if (!current) return;
  resetPreview();
  try {
    const result = await inspect(current.values, current.pdf, current.fields);
    if (result.changed) {
      setNotice("Tab sudah berubah. Buka ulang ekstensi.");
    } else {
      setNotice(
        `${result.filled} dari ${current.fields.length} kolom terisi. Periksa formulir, lalu kirim sendiri.`,
      );
    }
  } catch {
    setNotice("Isian gagal diterapkan. Periksa formulir dan coba lagi.");
  }
});

void init().catch(() => setNotice("SiLamar tidak dapat membaca tab aktif."));
