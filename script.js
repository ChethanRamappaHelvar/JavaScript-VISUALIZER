/* ---------------- THEME ---------------- */
const THEMES = [
  {
    name: "Amber",
    accent: "#f7d720",
    dark: "#c9ad12",
    active: "#2f6fed",
    bg: "#dfe3e8",
    code: "#fbf5e2",
  },
  {
    name: "Mint",
    accent: "#7fe3c0",
    dark: "#4bbf99",
    active: "#2f6fed",
    bg: "#e4f3ee",
    code: "#eefbf6",
  },
  {
    name: "Coral",
    accent: "#ff9d80",
    dark: "#e26f4c",
    active: "#2f6fed",
    bg: "#f3e6e1",
    code: "#fff1ea",
  },
  {
    name: "Violet",
    accent: "#c6a6f7",
    dark: "#9c6fe0",
    active: "#f7b733",
    bg: "#eae4f6",
    code: "#f6f0ff",
  },
  {
    name: "Sky",
    accent: "#8fc9f7",
    dark: "#4f9bda",
    active: "#e2564d",
    bg: "#e2edf5",
    code: "#eef7ff",
  },
  {
    name: "Slate",
    accent: "#b9c2cc",
    dark: "#8a95a1",
    active: "#f7b733",
    bg: "#e6e9ec",
    code: "#f3f5f6",
  },
];
const root = document.documentElement.style;
function applyTheme(t) {
  root.setProperty("--accent", t.accent);
  root.setProperty("--accent-dark", t.dark);
  root.setProperty("--panel", t.accent);
  root.setProperty("--bg", t.bg);
  root.setProperty("--code-bg", t.code);
  root.setProperty("--active", t.active);
}
const swatchesEl = document.getElementById("swatches");
THEMES.forEach((t, i) => {
  const b = document.createElement("button");
  b.className = "swatch" + (i === 0 ? " active" : "");
  b.style.background = t.accent;
  b.title = t.name;
  b.onclick = () => {
    applyTheme(t);
    [...swatchesEl.children].forEach((c) => c.classList.remove("active"));
    b.classList.add("active");
  };
  swatchesEl.appendChild(b);
});
applyTheme(THEMES[0]);

/* ---------------- SYNTAX HIGHLIGHT (very light) ---------------- */
function highlight(line) {
  let l = line
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  l = l.replace(/(\/\/.*$)/, '<span class="cm">$1</span>');
  l = l.replace(/'([^']*)'/g, `<span class="str">'$1'</span>`);
  l = l.replace(
    /\b(function|const|let|var|return)\b/g,
    '<span class="kw">$1</span>',
  );
  l = l.replace(
    /\b(console\.log|setTimeout|Promise\.resolve|Promise\.all|Promise\.race|then|catch)\b/g,
    '<span class="fn">$1</span>',
  );
  l = l.replace(/\b(\d+)\b/g, '<span class="num">$1</span>');
  return l;
}

/* ---------------- EXAMPLES ---------------- */
// each example: code (array of lines), steps (array of engine ops)
function s(type, payload, line) {
  return { type, payload, line };
}

const EXAMPLES = {
  "Call Stack": {
    code: [
      "function multiply(a, b) {",
      "  return a * b;",
      "}",
      "function square(n) {",
      "  return multiply(n, n);",
      "}",
      "function printSquare(n) {",
      "  const result = square(n);",
      "  console.log(result);",
      "}",
      "",
      "printSquare(5);",
    ],
    steps: [
      s("phase", 1, 12),
      s("push", "printSquare(5)", 12),
      s("push", "square(5)", 5),
      s("push", "multiply(5, 5)", 2),
      s("pop", null, 2),
      s("pop", null, 5),
      s("log", "25", 9),
      s("push", "console.log(25)", 9),
      s("pop", null, 9),
      s("pop", null, 9),
    ],
  },

  "Task Queue": {
    code: [
      "console.log('Start');",
      "",
      "setTimeout(() => {",
      "  console.log('Timeout 1');",
      "}, 0);",
      "",
      "setTimeout(() => {",
      "  console.log('Timeout 2');",
      "}, 0);",
      "",
      "console.log('End');",
    ],
    steps: [
      s("phase", 1, 1),
      s("push", "console.log('Start')", 1),
      s("log", "Start", 1),
      s("pop", null, 1),
      s("webapi-enqueue", "setTimeout \u2192 Timeout 1", 3),
      s("webapi-enqueue", "setTimeout \u2192 Timeout 2", 7),
      s("push", "console.log('End')", 11),
      s("log", "End", 11),
      s("pop", null, 11),
      s("webapi-dequeue", "setTimeout \u2192 Timeout 1", 3),
      s("task-enqueue", "Timeout 1", 3),
      s("phase", 2, 3),
      s("task-dequeue", "Timeout 1", 3),
      s("push", "Timeout 1", 4),
      s("log", "Timeout 1", 4),
      s("pop", null, 4),
      s("phase", 3, 3),
      s("phase", 4, 3),
      s("webapi-dequeue", "setTimeout \u2192 Timeout 2", 7),
      s("task-enqueue", "Timeout 2", 7),
      s("phase", 2, 7),
      s("task-dequeue", "Timeout 2", 7),
      s("push", "Timeout 2", 8),
      s("log", "Timeout 2", 8),
      s("pop", null, 8),
      s("phase", 3, 7),
      s("phase", 4, 7),
    ],
  },

  "Microtask Queue": {
    code: [
      "console.log('Start');",
      "",
      "Promise.resolve().then(() => {",
      "  console.log('Promise 1');",
      "});",
      "",
      "Promise.resolve().then(() => {",
      "  console.log('Promise 2');",
      "});",
      "",
      "console.log('End');",
    ],
    steps: [
      s("phase", 1, 1),
      s("push", "console.log('Start')", 1),
      s("log", "Start", 1),
      s("pop", null, 1),
      s("micro-enqueue", "Promise 1", 3),
      s("micro-enqueue", "Promise 2", 7),
      s("push", "console.log('End')", 11),
      s("log", "End", 11),
      s("pop", null, 11),
      s("phase", 3, 3),
      s("micro-dequeue", "Promise 1", 3),
      s("push", "Promise 1", 4),
      s("log", "Promise 1", 4),
      s("pop", null, 4),
      s("micro-dequeue", "Promise 2", 7),
      s("push", "Promise 2", 8),
      s("log", "Promise 2", 8),
      s("pop", null, 8),
      s("phase", 4, 1),
    ],
  },

  "Tasks vs Microtasks": {
    code: [
      "function logA() { console.log('A') }",
      "function logB() { console.log('B') }",
      "function logC() { console.log('C') }",
      "function logD() { console.log('D') }",
      "",
      "logA();",
      "setTimeout(logB, 0);",
      "Promise.resolve().then(logC);",
      "logD();",
    ],
    steps: [
      s("phase", 1, 6),
      s("push", "logA()", 1),
      s("log", "A", 1),
      s("pop", null, 1),
      s("webapi-enqueue", "setTimeout \u2192 logB", 7),
      s("micro-enqueue", "logC", 8),
      s("push", "logD()", 4),
      s("log", "D", 4),
      s("pop", null, 4),
      s("phase", 3, 8),
      s("micro-dequeue", "logC", 3),
      s("push", "logC()", 3),
      s("log", "C", 3),
      s("pop", null, 3),
      s("phase", 4, 1),
      s("webapi-dequeue", "setTimeout \u2192 logB", 7),
      s("task-enqueue", "logB", 7),
      s("phase", 2, 7),
      s("task-dequeue", "logB", 2),
      s("push", "logB()", 2),
      s("log", "B", 2),
      s("pop", null, 2),
      s("phase", 3, 7),
      s("phase", 4, 7),
    ],
  },
};

const PHASE_DESC = {
  1: "Synchronously execute the script as though it were a function body. Run until the Call Stack is empty.",
  2: "Dequeue the oldest task (macrotask) from the Task Queue and run it until the Call Stack is empty.",
  3: "Drain the entire Microtask Queue, running every microtask (and any new ones they enqueue) until it's empty.",
  4: "The browser may repaint the page here before the loop begins again.",
};

/* ---------------- ENGINE STATE ---------------- */
let currentExample = "Call Stack";
let steps = [];
let stepIndex = 0;
let running = false;
let ffTimer = null;

const codeView = document.getElementById("codeView");
const callStackEl = document.getElementById("callStack");
const webApiQueueEl = document.getElementById("webApiQueue");
const taskQueueEl = document.getElementById("taskQueue");
const microQueueEl = document.getElementById("microQueue");
const consoleOut = document.getElementById("consoleOut");
const toastWrap = document.getElementById("toastWrap");
const eventLoopList = document.getElementById("eventLoopList");
const phaseDesc = document.getElementById("phaseDesc");

let state;
function freshState() {
  return { stack: [], webapi: [], task: [], micro: [], logs: [], phase: 1 };
}

function renderCode(highlightLine) {
  const lines = EXAMPLES[currentExample].code;
  codeView.innerHTML = lines
    .map((l, i) => {
      const n = i + 1;
      const isCur = n === highlightLine;
      const content = `<span class="ln">${n}</span>${highlight(l) || " "}`;
      return isCur ? `<span class="cur">${content}</span>` : content;
    })
    .join("\n");
}

function renderPanels() {
  callStackEl.innerHTML = state.stack.length
    ? state.stack.map((f) => `<div class="stack-frame">${f}</div>`).join("")
    : "";
  webApiQueueEl.innerHTML = state.webapi.length
    ? state.webapi.map((t) => `<span class="pill">${t}</span>`).join("")
    : '<span class="empty-hint">empty</span>';
  taskQueueEl.innerHTML = state.task.length
    ? state.task.map((t) => `<span class="pill">${t}</span>`).join("")
    : '<span class="empty-hint">empty</span>';
  microQueueEl.innerHTML = state.micro.length
    ? state.micro.map((t) => `<span class="pill">${t}</span>`).join("")
    : '<span class="empty-hint">empty</span>';

  [...eventLoopList.children].forEach((li) => {
    li.classList.toggle("active", Number(li.dataset.phase) === state.phase);
  });
  phaseDesc.textContent = PHASE_DESC[state.phase];
}

function pushLog(msg) {
  const line = document.createElement("div");
  line.className = "console-line";
  line.textContent = msg;
  consoleOut.appendChild(line);
  consoleOut.parentElement.scrollTop = consoleOut.parentElement.scrollHeight;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>&#9432;</span><span>${msg}</span>`;
  const close = document.createElement("button");
  close.textContent = "\u2715";
  close.onclick = () => toast.remove();
  toast.appendChild(close);
  toastWrap.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function applyStep(step) {
  switch (step.type) {
    case "phase":
      state.phase = step.payload;
      break;
    case "push":
      state.stack.push(step.payload);
      break;
    case "pop":
      state.stack.pop();
      break;
    case "webapi-enqueue":
      state.webapi.push(step.payload);
      break;
    case "webapi-dequeue": {
      const i = state.webapi.indexOf(step.payload);
      if (i > -1) state.webapi.splice(i, 1);
      else state.webapi.shift();
      break;
    }
    case "task-enqueue":
      state.task.push(step.payload);
      break;
    case "task-dequeue":
      state.task.shift();
      break;
    case "micro-enqueue":
      state.micro.push(step.payload);
      break;
    case "micro-dequeue":
      state.micro.shift();
      break;
    case "log":
      pushLog(step.payload);
      break;
  }
  renderCode(step.line);
  renderPanels();
}

/* ---------------- UI WIRING ---------------- */
const selectEl = document.getElementById("exampleSelect");
Object.keys(EXAMPLES).forEach((name) => {
  const opt = document.createElement("option");
  opt.value = name;
  opt.textContent = name;
  selectEl.appendChild(opt);
});
selectEl.value = currentExample;
selectEl.addEventListener("change", () => {
  currentExample = selectEl.value;
  resetAll();
});

const runBtn = document.getElementById("runBtn");
const editBtn = document.getElementById("editBtn");
const restartBtn = document.getElementById("restartBtn");
const stepControls = document.getElementById("stepControls");
const stepBtn = document.getElementById("stepBtn");
const ffBtn = document.getElementById("ffBtn");

function resetAll() {
  clearInterval(ffTimer);
  ffTimer = null;
  state = freshState();
  steps = EXAMPLES[currentExample].steps;
  stepIndex = 0;
  running = false;
  consoleOut.innerHTML = "";
  toastWrap.innerHTML = "";
  renderCode(null);
  renderPanels();
  runBtn.style.display = "";
  editBtn.style.display = "none";
  restartBtn.style.display = "none";
  stepControls.style.display = "none";
}

function startRun() {
  running = true;
  runBtn.style.display = "none";
  editBtn.style.display = "";
  editBtn.onclick = resetAll;
  restartBtn.style.display = "";
  stepControls.style.display = "flex";
  doStep(); // first step (Evaluate Script phase)
}

function doStep() {
  if (stepIndex >= steps.length) {
    stepBtn.disabled = true;
    ffBtn.disabled = true;
    clearInterval(ffTimer);
    ffTimer = null;
    return;
  }
  applyStep(steps[stepIndex]);
  stepIndex++;
  if (stepIndex >= steps.length) {
    stepBtn.disabled = true;
    ffBtn.disabled = true;
  }
}

runBtn.addEventListener("click", startRun);
editBtn.addEventListener("click", () =>
  editBtn.onclick ? editBtn.onclick() : resetAll(),
);
restartBtn.addEventListener("click", () => {
  clearInterval(ffTimer);
  ffTimer = null;
  state = freshState();
  stepIndex = 0;
  consoleOut.innerHTML = "";
  toastWrap.innerHTML = "";
  stepBtn.disabled = false;
  ffBtn.disabled = false;
  renderCode(null);
  renderPanels();
  doStep();
});
stepBtn.addEventListener("click", doStep);
ffBtn.addEventListener("click", () => {
  clearInterval(ffTimer);
  ffTimer = setInterval(() => {
    if (stepIndex >= steps.length) {
      clearInterval(ffTimer);
      ffTimer = null;
      return;
    }
    doStep();
  }, 450);
});

resetAll();

/* ---------------- CUSTOM CODE MODE ---------------- */
const customToggleBtn = document.getElementById("customToggleBtn");
const customWrap = document.getElementById("customWrap");
const customCodeArea = document.getElementById("customCode");
const runCustomBtn = document.getElementById("runCustomBtn");
const codeHeader = document.getElementById("codeHeader");
let customMode = false;

function setCustomMode(on) {
  customMode = on;
  clearInterval(ffTimer);
  ffTimer = null;
  customWrap.style.display = on ? "" : "none";
  codeView.style.display = on ? "none" : "";
  codeHeader.textContent = on ? "your code (editable)" : "read only preview";
  customToggleBtn.textContent = on ? "BACK TO EXAMPLES" : "PASTE MY OWN CODE";

  selectEl.style.display = on ? "none" : "";
  runBtn.style.display = "none";
  editBtn.style.display = "none";
  restartBtn.style.display = "none";
  stepControls.style.display = "none";

  if (on) {
    customCodeArea.readOnly = false;
    runCustomBtn.style.display = "";
    runCustomBtn.disabled = false;
    runCustomBtn.textContent = "RUN MY CODE \u25B6";
  }

  state = freshState();
  consoleOut.innerHTML = "";
  toastWrap.innerHTML = "";
  renderPanels();
  if (!on) {
    resetAll();
  }
}

customToggleBtn.addEventListener("click", () => setCustomMode(!customMode));

function frameLabel(fn) {
  if (typeof fn !== "function") return "anonymous";
  return fn.name ? fn.name + "()" : "anonymous()";
}

function safeStr(a) {
  if (typeof a === "object") {
    try {
      return JSON.stringify(a);
    } catch (e) {
      return String(a);
    }
  }
  return String(a);
}

// Runs the user's code for real (instrumented), silently RECORDING every
// stack/webapi/task/microtask/log event in true execution order, then hands
// the recorded trace to the same step-engine used for the built-in examples
// so the user can STEP / fast-forward / restart through their own code.
function traceCustomCode() {
  const src = customCodeArea.value;
  const recorded = [];
  let pending = 0;
  let finalized = false;

  const realLog = console.log;
  const realSetTimeout = window.setTimeout;
  const OrigThen = Promise.prototype.then;

  function record(type, payload) {
    recorded.push({ type, payload, line: null });
  }

  function cleanup() {
    console.log = realLog;
    window.setTimeout = realSetTimeout;
    Promise.prototype.then = OrigThen;
  }

  function maybeFinalize() {
    if (finalized || pending > 0) return;
    realSetTimeout(() => {
      if (finalized || pending > 0) return;
      finalized = true;
      cleanup();
      beginSteppedPlayback(recorded);
    }, 40);
  }

  console.log = function (...args) {
    record("log", args.map(safeStr).join(" "));
  };

  window.setTimeout = function (fn, delay, ...rest) {
    const label = frameLabel(fn) + (delay ? ` \u2014 ${delay}ms` : "");
    const apiLabel = "setTimeout \u2192 " + label;
    pending++;
    record("webapi-enqueue", apiLabel);
    return realSetTimeout(
      function () {
        record("webapi-dequeue", apiLabel);
        record("task-enqueue", label);
        record("phase", 2);
        record("task-dequeue", label);
        record("push", label);
        try {
          fn(...rest);
        } catch (e) {
          record("log", "Uncaught: " + e.message);
        }
        record("pop", null);
        record("phase", 3);
        record("phase", 4);
        pending--;
        maybeFinalize();
      },
      delay,
      ...rest,
    );
  };

  Promise.prototype.then = function (onFulfilled, onRejected) {
    const fLabel = onFulfilled ? frameLabel(onFulfilled) : null;
    const rLabel = onRejected ? frameLabel(onRejected) : null;
    if (fLabel) {
      pending++;
      record("micro-enqueue", fLabel);
    }
    if (rLabel) {
      pending++;
      record("micro-enqueue", rLabel);
    }

    const wrappedF = onFulfilled
      ? function (v) {
          record("phase", 3);
          record("micro-dequeue", fLabel);
          record("push", fLabel);
          let r;
          try {
            r = onFulfilled(v);
          } catch (e) {
            record("log", "Uncaught (in promise): " + e.message);
          }
          record("pop", null);
          pending--;
          maybeFinalize();
          return r;
        }
      : undefined;

    const wrappedR = onRejected
      ? function (e) {
          record("phase", 3);
          record("micro-dequeue", rLabel);
          record("push", rLabel);
          let r;
          try {
            r = onRejected(e);
          } catch (err) {
            record("log", "Uncaught (in promise): " + err.message);
          }
          record("pop", null);
          pending--;
          maybeFinalize();
          return r;
        }
      : undefined;

    return OrigThen.call(this, wrappedF, wrappedR);
  };

  record("phase", 1);
  record("push", "<script>");
  try {
    new Function(src)();
  } catch (e) {
    record("log", "Uncaught: " + e.message);
  }
  record("pop", null);

  maybeFinalize(); // covers the case of zero async ops
}

function backToCustomEdit() {
  clearInterval(ffTimer);
  ffTimer = null;
  customCodeArea.readOnly = false;
  runCustomBtn.style.display = "";
  runCustomBtn.disabled = false;
  editBtn.style.display = "none";
  restartBtn.style.display = "none";
  stepControls.style.display = "none";
  state = freshState();
  consoleOut.innerHTML = "";
  toastWrap.innerHTML = "";
  renderPanels();
}

function beginSteppedPlayback(recorded) {
  steps = recorded;
  state = freshState();
  stepIndex = 0;
  consoleOut.innerHTML = "";
  toastWrap.innerHTML = "";
  renderPanels();

  customCodeArea.readOnly = true;
  runCustomBtn.style.display = "none";
  editBtn.style.display = "";
  editBtn.onclick = backToCustomEdit;
  restartBtn.style.display = "";
  stepControls.style.display = "flex";
  stepBtn.disabled = false;
  ffBtn.disabled = false;

  doStep(); // first step (Evaluate Script phase)
}

runCustomBtn.addEventListener("click", () => {
  runCustomBtn.disabled = true;
  runCustomBtn.textContent = "TRACING\u2026";
  // let the UI repaint before we run the (synchronous) trace
  setTimeout(() => {
    traceCustomCode();
    runCustomBtn.textContent = "RUN MY CODE \u25B6";
  }, 30);
});
