const loadDemoBtn = document.getElementById("loadDemo");
const clearBtn = document.getElementById("clear");
const layoutEl = document.getElementById("layout");

const msgEl = document.getElementById("msg");
const refListEl = document.getElementById("refList");
const refChipsEl = document.getElementById("refChips");

const popoverEl = document.getElementById("popover");
const popTitleEl = document.getElementById("popTitle");
const popMetaEl = document.getElementById("popMeta");
const popDescEl = document.getElementById("popDesc");
const popOpenEl = document.getElementById("popOpen");
const popCopyBtn = document.getElementById("popCopy");

const toastEl = document.getElementById("toast");

const references = [
  {
    id: 1,
    title: "Retrieval-Augmented Generation (RAG) overview",
    url: "https://example.com/rag-overview",
    domain: "example.com",
    type: "Article",
    desc: "High-level explanation of RAG and why it improves factuality and grounding."
  },
  {
    id: 2,
    title: "Indexing strategies for faster retrieval",
    url: "https://example.com/indexing-strategies",
    domain: "example.com",
    type: "Documentation",
    desc: "Practical indexing patterns for improving query performance and UX latency."
  },
  {
    id: 3,
    title: "UX patterns for sources in AI chat interfaces",
    url: "https://example.com/ai-sources-ux",
    domain: "example.com",
    type: "UX",
    desc: "Design approaches: inline citations, collapsible reference blocks, and hover previews."
  }
];

const demoMessage = `
In our tests, adding retrieval + indexing improved perceived response speed and trust
<button class="refBadge" data-ref="1" type="button">1</button>
<button class="refBadge" data-ref="2" type="button">2</button>.
We recommend showing sources in a subtle way that doesn’t break reading flow
<button class="refBadge" data-ref="3" type="button">3</button>.
Also, you can include direct inline links like
<a class="inlineLink" href="https://example.com/docs" target="_blank" rel="noopener">this documentation</a>.
`;

function toast(text){
  toastEl.textContent = text;
  toastEl.style.opacity = "1";
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => (toastEl.style.opacity = "0"), 1100);
}

async function copyToClipboard(text){
  try{
    await navigator.clipboard.writeText(text);
    toast("Link copied");
  } catch {
    toast("Couldn’t copy (clipboard blocked)");
  }
}

function findRef(id){
  return references.find(r => String(r.id) === String(id));
}

function clearUI(){
  msgEl.textContent = "Click “Load demo message” to test references UI.";
  refListEl.hidden = true;
  refChipsEl.hidden = true;
  refListEl.innerHTML = "";
  refChipsEl.innerHTML = "";
  hidePopover();
}

function setLayout(layout){
  document.body.dataset.layout = layout;
  render(layout);
}

function render(layout){
  hidePopover();

  refListEl.hidden = true;
  refChipsEl.hidden = true;

  if (!msgEl.dataset.loaded) return;

  if (layout === "inline" || layout === "collapse" || layout === "hover"){
    renderRefList({ collapsible: layout === "collapse" });

    if (layout === "hover") enableHoverPreviews();
    else disableHoverPreviews();

  } else if (layout === "chips"){
    disableHoverPreviews();
    renderChips();
  }
}

function renderRefList({ collapsible } = { collapsible: false }){
  refListEl.hidden = false;

  const titleRow = document.createElement("div");
  titleRow.className = "references__title";
  titleRow.innerHTML = `
    <h3>References</h3>
    ${collapsible ? `<button class="refToggle" id="refToggle" type="button">Hide</button>` : ``}
  `;

  const listWrap = document.createElement("div");
  listWrap.id = "refItems";

  references.forEach((r) => {
    const item = document.createElement("div");
    item.className = "refItem";
    item.dataset.ref = String(r.id);
    item.innerHTML = `
      <div class="refIndex">${r.id}</div>
      <div class="refBody">
        <a class="refLink" href="${r.url}" target="_blank" rel="noopener">${r.title}</a>
        <div class="refMeta">
          <span>${r.domain}</span>
          <span>${r.type}</span>
        </div>
      </div>
      <div class="refActions">
        <button class="refBtn" data-open="${r.id}" type="button">Open</button>
        <button class="refBtn" data-copy="${r.id}" type="button">Copy</button>
      </div>
    `;

    item.querySelector('[data-open]')?.addEventListener("click", () => {
      window.open(r.url, "_blank", "noopener");
    });
    item.querySelector('[data-copy]')?.addEventListener("click", () => {
      copyToClipboard(r.url);
    });

    listWrap.appendChild(item);
  });

  refListEl.innerHTML = "";
  refListEl.appendChild(titleRow);
  refListEl.appendChild(listWrap);

  if (collapsible){
    const toggleBtn = refListEl.querySelector("#refToggle");
    toggleBtn.addEventListener("click", () => {
      const isHidden = listWrap.style.display === "none";
      listWrap.style.display = isHidden ? "" : "none";
      toggleBtn.textContent = isHidden ? "Hide" : "Show";
    });
  }
}

function renderChips(){
  msgEl.innerHTML = `
    Here are the sources used for this answer. Tap a chip to open or hover to preview.
  `;

  refChipsEl.hidden = false;
  refChipsEl.innerHTML = "";

  references.forEach((r) => {
    const chip = document.createElement("a");
    chip.className = "refChip";
    chip.href = r.url;
    chip.target = "_blank";
    chip.rel = "noopener";
    chip.dataset.ref = String(r.id);
    chip.innerHTML = `
      <span class="refChip__dot" aria-hidden="true"></span>
      <span class="refChip__text">${r.title}</span>
      <span class="refChip__domain">${r.domain}</span>
    `;

    chip.addEventListener("mouseenter", (e) => showPopoverFor(r.id, e.currentTarget));
    chip.addEventListener("mouseleave", hidePopover);

    refChipsEl.appendChild(chip);
  });
}

let hoverEnabled = false;

function enableHoverPreviews(){
  if (hoverEnabled) return;
  hoverEnabled = true;

  msgEl.querySelectorAll(".refBadge").forEach((b) => {
    b.addEventListener("mouseenter", onBadgeEnter);
    b.addEventListener("mouseleave", hidePopover);
    b.addEventListener("focus", onBadgeFocus);
    b.addEventListener("blur", hidePopover);
    b.addEventListener("click", () => {
      const ref = findRef(b.dataset.ref);
      if (ref) window.open(ref.url, "_blank", "noopener");
    });
  });

  msgEl.querySelectorAll("a.inlineLink").forEach((a) => {
    a.addEventListener("mouseenter", (e) => {
      const url = a.href;
      const fake = {
        title: a.textContent.trim() || "Link",
        url,
        domain: new URL(url).hostname,
        type: "Link",
        desc: "External link referenced in the answer."
      };
      showPopover(fake, a);
    });
    a.addEventListener("mouseleave", hidePopover);
  });
}

function disableHoverPreviews(){
  if (!hoverEnabled) return;
  hoverEnabled = false;
  hidePopover();
}

function onBadgeEnter(e){
  const btn = e.currentTarget;
  showPopoverFor(btn.dataset.ref, btn);
}
function onBadgeFocus(e){
  const btn = e.currentTarget;
  showPopoverFor(btn.dataset.ref, btn);
}

function showPopoverFor(refId, anchorEl){
  const ref = findRef(refId);
  if (!ref) return;
  showPopover(ref, anchorEl);
}

function showPopover(ref, anchorEl){
  popTitleEl.textContent = ref.title;
  popMetaEl.textContent = `${ref.domain} • ${ref.type}`;
  popDescEl.textContent = ref.desc;
  popOpenEl.href = ref.url;

  const rect = anchorEl.getBoundingClientRect();
  const pad = 10;
  const width = 320;

  let left = rect.left + (rect.width / 2) - (width / 2);
  left = Math.max(pad, Math.min(left, window.innerWidth - width - pad));

  let top = rect.bottom + 10;
  const estimatedHeight = 190;
  if (top + estimatedHeight > window.innerHeight - pad){
    top = rect.top - estimatedHeight - 10;
  }

  popoverEl.style.left = `${left}px`;
  popoverEl.style.top = `${top}px`;
  popoverEl.setAttribute("aria-hidden", "false");

  popCopyBtn.onclick = () => copyToClipboard(ref.url);
}

function hidePopover(){
  popoverEl.setAttribute("aria-hidden", "true");
}

loadDemoBtn.addEventListener("click", () => {
  msgEl.innerHTML = demoMessage.trim();
  msgEl.dataset.loaded = "true";
  setLayout(layoutEl.value);
});

clearBtn.addEventListener("click", () => {
  msgEl.dataset.loaded = "";
  clearUI();
});

layoutEl.addEventListener("change", (e) => setLayout(e.target.value));

clearUI();