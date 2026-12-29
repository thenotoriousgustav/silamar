export function inspectApplication(expectedUrl, values, pdf, approved) {
  if (location.href !== expectedUrl)
    return { changed: true, fields: [], filled: 0 };

  const labelKey = (value) =>
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const aliases = {
    name: ["name", "full name", "legal name", "nama", "nama lengkap"],
    givenName: ["first name", "given name", "nama depan"],
    familyName: ["last name", "family name", "surname", "nama belakang"],
    email: ["email", "email address", "alamat email"],
    phone: [
      "phone",
      "phone number",
      "mobile",
      "mobile phone",
      "nomor telepon",
      "nomor hp",
    ],
    location: [
      "city",
      "location",
      "current location",
      "lokasi",
      "kota domisili",
      "domisili",
      "kota",
    ],
    linkedin: [
      "linkedin",
      "linkedin url",
      "linkedin profile",
      "linkedin profile url",
      "profil linkedin",
    ],
    availability: [
      "notice period",
      "availability",
      "when can you start",
      "kapan bisa mulai",
      "kapan anda bisa mulai",
      "masa pemberitahuan",
    ],
    salary: [
      "salary expectation",
      "salary expectations",
      "expected salary",
      "desired salary",
      "ekspektasi gaji",
      "gaji yang diharapkan",
    ],
    resume: [
      "resume",
      "cv",
      "resume cv",
      "cv resume",
      "upload resume",
      "upload cv",
      "attach resume",
      "attach cv",
    ],
  };
  const autocomplete = {
    name: "name",
    "given-name": "givenName",
    "family-name": "familyName",
    email: "email",
    tel: "phone",
    "address-level2": "location",
  };
  const candidates = [];
  const controls = document.querySelectorAll("input, textarea");
  for (const [index, control] of controls.entries()) {
    if (
      control.matches(":disabled, [readonly], [aria-disabled=true]") ||
      control.closest("[hidden], [inert], [aria-hidden=true]") ||
      !control.getClientRects().length ||
      getComputedStyle(control).visibility !== "visible" ||
      control.value ||
      !["text", "textarea", "email", "tel", "url", "number", "file"].includes(
        control.type,
      )
    )
      continue;

    const label =
      [...control.labels]
        .map((element) => element.innerText.trim())
        .filter(Boolean)
        .join(" ") ||
      control.getAttribute("aria-label") ||
      control.placeholder ||
      control.name;
    const normalizedLabel = labelKey(label);
    const key =
      autocomplete[control.autocomplete.split(" ").at(-1)] ??
      Object.keys(aliases).find(
        (name) =>
          aliases[name].includes(normalizedLabel) ||
          aliases[name].includes(labelKey(control.name)),
      );

    if (control.type === "file") {
      const acceptsPdf =
        !control.accept ||
        control.accept
          .split(",")
          .some((value) =>
            [".pdf", "application/pdf", "application/*", "*/*"].includes(
              value.trim().toLowerCase(),
            ),
          );
      if (key === "resume" && pdf && acceptsPdf) {
        candidates.push({ control, index, key, label, value: pdf.name });
      }
    } else if (
      key &&
      key !== "resume" &&
      values[key] &&
      (control.type !== "number" || /^\d+(\.\d+)?$/.test(values[key]))
    ) {
      candidates.push({ control, index, key, label, value: values[key] });
    }
  }

  if (!approved) {
    return {
      changed: false,
      fields: candidates.map(({ index, key, label, value }) => ({
        index,
        key,
        label,
        value,
      })),
      filled: 0,
    };
  }

  let filled = 0;
  for (const { control, index, key, label, value } of candidates) {
    if (!control.isConnected || control.value) continue;
    if (
      !approved.some(
        (entry) =>
          entry.index === index &&
          entry.key === key &&
          entry.label === label &&
          entry.value === value,
      )
    )
      continue;
    if (control.type === "file") {
      const bytes = Uint8Array.from(atob(pdf.data), (character) =>
        character.charCodeAt(0),
      );
      const transfer = new DataTransfer();
      transfer.items.add(
        new File([bytes], pdf.name, { type: "application/pdf" }),
      );
      control.files = transfer.files;
    } else {
      // Use the native setter so frameworks can observe the subsequent input event.
      const prototype =
        control instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(prototype, "value").set.call(
        control,
        value,
      );
    }
    control.dispatchEvent(new Event("input", { bubbles: true }));
    control.dispatchEvent(new Event("change", { bubbles: true }));
    if (control.value) filled++;
  }
  return { changed: false, fields: [], filled };
}
