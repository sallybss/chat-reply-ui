// ==========================
// Chat Attachments UI Playground
// attachments.js (paste-ready)
// ==========================

const attachmentsEl = document.getElementById("attachments");
const chipsEl = document.getElementById("chips");

const addOneBtn = document.getElementById("addOne");
const addManyBtn = document.getElementById("addMany");
const clearBtn = document.getElementById("clear");
const layoutEl = document.getElementById("layout");

const modalEl = document.getElementById("modal");
const modalTitleEl = document.getElementById("modalTitle");
const modalBodyEl = document.getElementById("modalBody");

// --------------------------
// Icons
// --------------------------
function iconFor(type) {
  if (type === "pdf") return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3h7l3 3v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" stroke="currentColor" opacity=".9"/>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" stroke="currentColor" opacity=".9"/>
      <path d="M7.6 16.8v-4h1.3c.9 0 1.5.6 1.5 1.4 0 .9-.6 1.4-1.5 1.4H8.5v1.2M12 12.8h1.1c1.2 0 2 .8 2 2s-.8 2-2 2H12v-4Zm5.1 4v-4H20" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
    </svg>`;

  if (type === "image") return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" stroke="currentColor" opacity=".9"/>
      <path d="M8.5 10.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z" fill="currentColor" opacity=".8"/>
      <path d="m4.8 18 6.2-6.2 3.2 3.2 2-2 3.8 3.8" stroke="currentColor" opacity=".9"/>
    </svg>`;

  return `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M7 3h7l3 3v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" stroke="currentColor" opacity=".9"/>
      <path d="M14 3v4a1 1 0 0 0 1 1h4" stroke="currentColor" opacity=".9"/>
    </svg>`;
}

// --------------------------
// Helpers
// --------------------------
function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function meta(file) {
  return [
    file.type?.toUpperCase(),
    file.size ? formatBytes(file.size) : null,
    file.pages ? `${file.pages} pages` : null,
  ].filter(Boolean);
}

function extFromName(name = "") {
  const m = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return m ? m[1] : "";
}

// --------------------------
// Renderers
// --------------------------
/* ===== STYLE 1 (Cards + chips) ===== */
function renderCard(file) {
  const card = document.createElement("div");
  card.className = "fileCard";
  card.innerHTML = `
    <div class="fileIcon" aria-hidden="true">${iconFor(file.kind)}</div>
    <div class="fileBody">
      <a class="fileName" href="${file.url}" target="_blank" rel="noopener">${file.name}</a>
      <div class="fileMeta">${meta(file).map((x) => `<span>${x}</span>`).join("")}</div>
    </div>
    <div class="fileActions">
      <button class="action" data-preview>Preview</button>
      <button class="action" data-open>Open</button>
      <button class="action" data-copy>Copy</button>
    </div>
  `;
  wireActions(card, file);
  return card;
}

function renderChip(file) {
  const chip = document.createElement("a");
  chip.className = "chip";
  chip.href = file.url;
  chip.target = "_blank";
  chip.rel = "noopener";
  chip.innerHTML = `<span aria-hidden="true">📎</span><span>${file.name}</span>`;
  return chip;
}

/* ===== STYLE 2 (Rows) ===== */
function renderRow(file) {
  const row = document.createElement("div");
  row.className = "fileRow";
  row.innerHTML = `
    <div class="fileRow__left" aria-hidden="true">${iconFor(file.kind)}</div>
    <div class="fileRow__main">
      <a class="fileRow__name" href="${file.url}" target="_blank" rel="noopener">${file.name}</a>
      <div class="fileRow__meta">${meta(file).map((x) => `<span>${x}</span>`).join("")}</div>
    </div>
    <div class="fileRow__right">
      <button class="iconBtn" title="Preview" aria-label="Preview" data-preview>👁</button>
      <button class="iconBtn" title="Open" aria-label="Open" data-open>↗</button>
      <button class="iconBtn" title="Copy link" aria-label="Copy link" data-copy>⧉</button>
    </div>
  `;
  wireActions(row, file);
  return row;
}

/* ===== STYLE 3 (Tiles) ===== */
function renderTile(file) {
  const tile = document.createElement("div");
  tile.className = "fileTile";
  tile.innerHTML = `
    <div class="fileTile__preview" aria-hidden="true">
      <span class="badge">
        ${iconFor(file.kind)}
        ${file.type?.toUpperCase() || "FILE"}
      </span>
    </div>
    <div class="fileTile__body">
      <a class="fileTile__name" href="${file.url}" target="_blank" rel="noopener">${file.name}</a>
      <div class="fileTile__meta">${meta(file).map((x) => `<span>${x}</span>`).join("")}</div>
      <div class="fileTile__actions">
        <button class="tileBtn" data-preview>Preview</button>
        <button class="tileBtn" data-open>Open</button>
        <button class="tileBtn" data-copy>Copy link</button>
      </div>
    </div>
  `;
  wireActions(tile, file);
  return tile;
}

/* ===== STYLE 4 (Inline preview cards) ===== */
function renderSideCard(file) {
  const card = document.createElement("div");
  card.className = "sideCard";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Open preview: ${file.name}`);

  const thumbHTML = file.thumb
    ? `<img src="${file.thumb}" alt="" />`
    : `<div class="fallback"><div>${(file.type || "file").toUpperCase()}</div></div>`;

  const badge = (file.type || extFromName(file.name) || "file").toUpperCase();

  card.innerHTML = `
    <div class="sideCard__thumb">${thumbHTML}</div>
    <div class="sideCard__footer">
      <div class="sideCard__fileicon" aria-hidden="true">${badge}</div>
      <div class="sideCard__name" title="${file.name}">${file.name}</div>
    </div>
  `;

  const open = () => openModal(file);

  card.addEventListener("click", open);
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });

  return card;
}

// --------------------------
// Preview Modal (smart preview)
// --------------------------
function openModal(file) {
  modalTitleEl.textContent = file.name || "Preview";
  modalBodyEl.innerHTML = "";

  const url = file.url;
  const ext = extFromName(file.name);
  const type = (file.type || ext || "").toLowerCase();

  // Images
  if (["png", "jpg", "jpeg", "webp", "gif", "svg"].includes(type)) {
    modalBodyEl.innerHTML = `<img src="${url}" alt="Preview of ${file.name}" />`;
  }
  else if (type === "pdf") {
    modalBodyEl.innerHTML = `
      <div class="pdfPlaceholder">
        <div class="pdfPlaceholder__title">Document preview will be displayed here</div>
        <div class="pdfPlaceholder__sub">
          In production, this area can render the PDF (iframe / PDF.js / server-rendered first page).
        </div>
        <div class="pdfPlaceholder__actions">
          <button class="action" data-open>Open</button>
          <button class="action" data-copy>Copy link</button>
        </div>
      </div>
    `;
    // wire the buttons inside the placeholder
    wireActions(modalBodyEl, file);
  }
  // Video
  else if (["mp4", "webm", "ogg"].includes(type)) {
    modalBodyEl.innerHTML = `
      <video class="previewMedia" controls>
        <source src="${url}" />
        Your browser can’t preview this video.
      </video>
    `;
  }
  // Audio
  else if (["mp3", "wav", "ogg"].includes(type)) {
    modalBodyEl.innerHTML = `
      <audio class="previewMedia" controls>
        <source src="${url}" />
        Your browser can’t preview this audio.
      </audio>
    `;
  }
  // Text/code (fetch)
  else if (["txt", "md", "json", "csv", "log"].includes(type)) {
    modalBodyEl.innerHTML = `<div class="previewText">Loading…</div>`;
    fetch(url)
      .then((r) => r.text())
      .then((t) => {
        modalBodyEl.innerHTML = `<pre class="previewText"></pre>`;
        modalBodyEl.querySelector("pre").textContent = t;
      })
      .catch(() => {
        modalBodyEl.innerHTML = fallbackPreview(url);
      });
  }
  // Fallback
  else {
    modalBodyEl.innerHTML = fallbackPreview(url);
  }

  modalEl.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function fallbackPreview(url) {
  return `
    <div class="previewFallback">
      <div class="previewFallback__title">Preview not available</div>
      <div class="previewFallback__text">
        This file type can’t be previewed here. You can open it in a new tab.
      </div>
      <div class="previewFallback__actions">
        <a class="previewLinkBtn" href="${url}" target="_blank" rel="noopener">Open in new tab</a>
        <a class="previewLinkBtn previewLinkBtn--ghost" href="${url}" download>Download</a>
      </div>
    </div>
  `;
}

function closeModal() {
  modalEl.setAttribute("aria-hidden", "true");
  modalBodyEl.innerHTML = "";
  document.body.style.overflow = "";
}

// Close handlers
modalEl.addEventListener("click", (e) => {
  if (e.target.matches("[data-close]")) closeModal();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalEl.getAttribute("aria-hidden") === "false") {
    closeModal();
  }
});

// --------------------------
// Actions wiring
// --------------------------
function wireActions(container, file) {
  container.querySelector("[data-open]")?.addEventListener("click", (e) => {
    e.preventDefault();
    window.open(file.url, "_blank", "noopener");
  });

  container.querySelector("[data-preview]")?.addEventListener("click", (e) => {
    e.preventDefault();
    openModal(file);
  });

  container.querySelector("[data-copy]")?.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(file.url);
      toast("Link copied");
    } catch {
      toast("Couldn’t copy (clipboard blocked)");
    }
  });
}

// --------------------------
// Layout management
// --------------------------
let currentLayout = "cards";
let files = [];

function setLayout(layout) {
  currentLayout = layout;

  attachmentsEl.classList.remove(
    "attachments--cards",
    "attachments--rows",
    "attachments--tiles",
    "attachments--sidecards"
  );
  attachmentsEl.classList.add(`attachments--${layout}`);

  document.body.classList.remove(
    "layout-cards",
    "layout-rows",
    "layout-tiles",
    "layout-sidecards"
  );
  document.body.classList.add(`layout-${layout}`);

  renderAll();
}

function renderAll() {
  attachmentsEl.innerHTML = "";
  chipsEl.innerHTML = "";

  if (currentLayout === "cards") {
    files.forEach((f) => {
      attachmentsEl.appendChild(renderCard(f));
      chipsEl.appendChild(renderChip(f));
    });
  } else if (currentLayout === "rows") {
    files.forEach((f) => attachmentsEl.appendChild(renderRow(f)));
  } else if (currentLayout === "tiles") {
    files.forEach((f) => attachmentsEl.appendChild(renderTile(f)));
  } else if (currentLayout === "sidecards") {
    files.slice(0, 4).forEach((f) => attachmentsEl.appendChild(renderSideCard(f)));
  }
}

function addFiles(newFiles) {
  files = [...files, ...newFiles];
  renderAll();
}

function clearAll() {
  files = [];
  renderAll();
}

// --------------------------
// Tiny toast
// --------------------------
let toastTimer = null;
function toast(text) {
  let el = document.getElementById("toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "toast";
    el.style.position = "fixed";
    el.style.left = "50%";
    el.style.bottom = "26px";
    el.style.transform = "translateX(-50%)";
    el.style.padding = "10px 12px";
    el.style.borderRadius = "999px";
    el.style.background = "rgba(17,19,26,.92)";
    el.style.border = "1px solid rgba(255,255,255,.16)";
    el.style.color = "rgba(232,234,242,.92)";
    el.style.fontFamily = "ui-sans-serif, system-ui, -apple-system";
    el.style.fontSize = ".92rem";
    el.style.boxShadow = "0 12px 40px rgba(0,0,0,.35)";
    el.style.zIndex = "9999";
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = "1";

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = "0";
  }, 1100);
}

// --------------------------
// Demo buttons
// --------------------------
addOneBtn.addEventListener("click", () => {
  addFiles([
    {
      kind: "pdf",
      type: "pdf",
      name: "Project_Specification.pdf",
      size: 842_120,
      pages: 12,
      url: "https://example.com/Project_Specification.pdf",
    },
  ]);
});

addManyBtn.addEventListener("click", () => {
  addFiles([
    {
      kind: "image",
      type: "png",
      name: "diagram2.png",
      size: 412_201,
      url: "./assets/diagram2.png",
      thumb: "./assets/diagram2.png",
      previewImage: "./assets/diagram2.png",
    },
    {
      kind: "image",
      type: "png",
      name: "example1.png",
      size: 512_401,
      url: "./assets/example1.png",
      thumb: "./assets/example1.png",
      previewImage: "./assets/example1.png",
    },
    {
      kind: "pdf",
      type: "pdf",
      name: "Report.pdf",
      size: 1_942_332,
      pages: 28,
      url: "https://example.com/Report.pdf",
    },
  ]);
});

clearBtn.addEventListener("click", clearAll);

layoutEl.addEventListener("change", (e) => setLayout(e.target.value));

// initial
setLayout(layoutEl.value || "cards");