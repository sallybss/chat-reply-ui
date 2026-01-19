const variantEl = document.getElementById("variant");
const textEl = document.getElementById("text");
const toggleEl = document.getElementById("toggle");
const indicator = document.getElementById("indicator");

const textNode = indicator.querySelector(".thinking__text");

let running = false;

const swapWords = ["Thinking", "Analyzing", "Composing", "Checking", "Finalizing"];
let swapTimer = null;

function setVariant(v) {
  indicator.classList.remove(
    "thinking--dots",
    "thinking--shimmer",
    "thinking--shimmer-soft",
    "thinking--bounce",
    "thinking--typing",
    "thinking--ellipsis",
    "thinking--wave",
    "thinking--fade",
    "thinking--swap",
    "thinking--pulse"
  );
  indicator.classList.add(`thinking--${v}`);

  // cleanup timers
  if (swapTimer) {
    clearInterval(swapTimer);
    swapTimer = null;
  }

  if (v === "swap") {
    let i = 0;
    swapTimer = setInterval(() => {
      if (!running) return;
      textNode.textContent = swapWords[i % swapWords.length];
      i++;
    }, 950);
  }

  if (v === "wave") {
    const raw = (textEl.value || "Thinking").trim() || "Thinking";
    textNode.innerHTML = "";
    [...raw].forEach((ch) => {
      const s = document.createElement("span");
      s.className = "thinking__char";
      s.textContent = ch === " " ? "\u00A0" : ch;
      textNode.appendChild(s);
    });
  } else {
    setText(textEl.value);
  }
}

function setText(t) {
  const clean = (t || "").trim() || "Thinking";
  if (indicator.classList.contains("thinking--wave")) {
    setVariant("wave");
    return;
  }
  textNode.textContent = clean;
}

function setRunning(isRunning) {
  running = isRunning;
  indicator.dataset.running = String(running);
  toggleEl.textContent = running ? "Stop" : "Start";

  if (!running && indicator.classList.contains("thinking--swap")) {
    textNode.textContent = (textEl.value || "Thinking").trim() || "Thinking";
  }
}

variantEl.addEventListener("change", (e) => {
  setVariant(e.target.value);
});

textEl.addEventListener("input", (e) => {
  setText(e.target.value);
});

toggleEl.addEventListener("click", () => {
  setRunning(!running);
});

// initial
setVariant(variantEl.value);
setText(textEl.value);
setRunning(false);