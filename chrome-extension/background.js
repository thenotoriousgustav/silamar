import { captureJob } from "./job.js";

const menu = "silamar-save-selection";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: menu,
    title: "Simpan teks pilihan ke SiLamar",
    contexts: ["selection"],
    documentUrlPatterns: ["http://*/*", "https://*/*"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== menu) return;
  const job = captureJob(info.pageUrl, "", info.selectionText);
  if (job) await chrome.storage.local.set({ ["job:" + job.jobUrl]: job });
});
