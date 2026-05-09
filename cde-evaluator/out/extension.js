"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/extension.ts
var extension_exports = {};
__export(extension_exports, {
  activate: () => activate
});
module.exports = __toCommonJS(extension_exports);
var vscode = __toESM(require("vscode"));
function activate(context) {
  const provider = new CDEViewProvider(context);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      "cdeView",
      provider,
      { webviewOptions: { retainContextWhenHidden: false } }
    )
  );
}
var CDEViewProvider = class {
  constructor(context) {
    this.context = context;
  }
  context;
  resolveWebviewView(webviewView) {
    webviewView.webview.options = {
      enableScripts: true
    };
    webviewView.webview.html = this.getHtml(webviewView.webview);
    webviewView.webview.onDidReceiveMessage(async (message) => {
      if (message.command === "runEval") {
        try {
          const res = await fetch("http://localhost:8000/run-eval", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(message)
          });
          if (!res.ok) {
            console.error(`[CDE] Server error: ${res.status} ${res.statusText}`);
            vscode.window.showErrorMessage(`[CDE] Eval failed with status ${res.status}`);
            return;
          }
          const data = await res.json();
          webviewView.webview.postMessage({
            command: "results",
            data
          });
        } catch (err) {
          if (err?.cause?.code === "ECONNREFUSED") {
            vscode.window.showErrorMessage(
              "[CDE] Could not connect to eval server at localhost:8000 \u2014 is it running?"
            );
          } else {
            vscode.window.showErrorMessage(`[CDE] Fetch failed: ${err?.message ?? err}`);
          }
          console.error("[CDE] Fetch error:", err);
        }
      }
    });
  }
  getHtml(webview) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<style>
  :root {
    color-scheme: light dark;
    --bg: var(--vscode-editor-background);
    --surface: color-mix(in srgb, var(--vscode-sideBar-background) 72%, var(--vscode-editor-background) 28%);
    --surface-alt: color-mix(in srgb, var(--vscode-editorWidget-background) 82%, var(--vscode-editor-background) 18%);
    --panel-border: color-mix(in srgb, var(--vscode-panel-border) 78%, transparent 22%);
    --muted: var(--vscode-descriptionForeground);
    --accent: var(--vscode-button-background);
    --accent-hover: var(--vscode-button-hoverBackground);
    --success: #34a853;
    --warning: #f2994a;
    --danger: #eb5757;
    --shadow: none;
    --radius: 8px;
    --font-ui: var(--vscode-font-family);
    --font-mono: var(--vscode-editor-font-family, "Cascadia Code", "Fira Code", monospace);
  }

* {
  box-sizing: border-box;
}

body {
  font-family: var(--font-ui);
  color: var(--vscode-foreground);
  background: var(--bg);
  margin: 0;
  padding: 12px;
}

.shell {
  display: grid;
  gap: 10px;
}

.hero,
.panel,
.card {
  background: var(--surface);
  border: 1px solid var(--panel-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.hero {
  padding: 12px 14px;
  border-left: 3px solid var(--accent);
}

.eyebrow {
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 6px;
  font-family: var(--font-mono);
}

.hero h1 {
  font-size: 15px;
  line-height: 1.35;
  margin: 0 0 4px;
  font-weight: 600;
}

.hero p {
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.panel {
  padding: 12px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.panel-title {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-family: var(--font-mono);
  color: var(--muted);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 11px;
  color: var(--vscode-foreground);
  background: var(--surface-alt);
  border: 1px solid var(--panel-border);
  font-family: var(--font-mono);
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--muted);
}

.status-pill.running .status-dot {
  background: var(--warning);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--warning) 25%, transparent 75%);
}

.status-pill.success .status-dot {
  background: var(--success);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--success) 22%, transparent 78%);
}

.status-pill.error .status-dot {
  background: var(--danger);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--danger) 22%, transparent 78%);
}

.controls {
  display: grid;
  gap: 10px;
}

.field label {
  display: block;
  margin-bottom: 4px;
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted);
  font-family: var(--font-mono);
}

select,
button {
  width: 100%;
  border-radius: 6px;
  border: 1px solid color-mix(in srgb, var(--vscode-input-border) 75%, transparent 25%);
  min-height: 34px;
  transition: 120ms ease;
}

select {
  padding: 0 10px;
  color: var(--vscode-input-foreground);
  background: var(--vscode-dropdown-background);
  font-family: var(--font-mono);
  font-size: 12px;
}

select:focus,
button:focus {
  outline: 1px solid var(--vscode-focusBorder);
  outline-offset: 2px;
}

.cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 2px;
  padding: 0 12px;
  color: var(--vscode-button-foreground);
  background: var(--accent);
  cursor: pointer;
  font-weight: 600;
  font-size: 12px;
  font-family: var(--font-ui);
}

.cta:hover {
  background: var(--accent-hover);
}

.cta:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.spinner {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, var(--vscode-button-foreground) 40%, transparent 60%);
  border-top-color: var(--vscode-button-foreground);
  animation: spin 0.9s linear infinite;
  display: none;
}

.cta.running .spinner {
  display: inline-block;
}

.helper {
  margin-top: 8px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.results-grid {
  display: grid;
  gap: 10px;
}

.score-card {
  padding: 12px;
}

.score-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.score-title,
.section-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
}

.score-value {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  font-family: var(--font-mono);
}

.score-bar {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, var(--vscode-progressBar-background) 22%, transparent 78%);
  margin-bottom: 8px;
}

.score-bar > span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
}

.score-caption {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

.metrics-card,
.logs-card,
.empty-state {
  padding: 12px;
}

.metric-list {
  display: grid;
  gap: 8px;
  margin-top: 12px;
}

.metric {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 9px 10px;
  border-radius: 6px;
  background: var(--surface-alt);
  font-size: 12px;
  border: 1px solid color-mix(in srgb, var(--panel-border) 65%, transparent 35%);
}

.metric-label {
  display: grid;
  gap: 2px;
}

.metric-name {
  font-weight: 600;
}

.metric-note {
  color: var(--muted);
  font-size: 11px;
}

.metric-value {
  font-weight: 700;
  font-family: var(--font-mono);
}

.good { color: var(--success); }
.warn { color: var(--warning); }
.bad { color: var(--danger); }

.logs {
  display: grid;
  gap: 6px;
  margin-top: 12px;
}

.log {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: var(--surface-alt);
  border: 1px solid color-mix(in srgb, var(--panel-border) 65%, transparent 35%);
}

.log-badge {
  min-width: 68px;
  text-align: center;
  border-radius: 999px;
  padding: 3px 8px;
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border: 1px solid transparent;
  font-family: var(--font-mono);
}

.log-badge.success {
  color: var(--success);
  background: color-mix(in srgb, var(--success) 12%, transparent 88%);
  border-color: color-mix(in srgb, var(--success) 28%, transparent 72%);
}

.log-badge.warn {
  color: var(--warning);
  background: color-mix(in srgb, var(--warning) 12%, transparent 88%);
  border-color: color-mix(in srgb, var(--warning) 28%, transparent 72%);
}

.log-badge.bad {
  color: var(--danger);
  background: color-mix(in srgb, var(--danger) 12%, transparent 88%);
  border-color: color-mix(in srgb, var(--danger) 28%, transparent 72%);
}

.log-text {
  font-size: 12px;
  line-height: 1.4;
  font-family: var(--font-mono);
  white-space: pre-wrap;
  word-break: break-word;
}

.empty-state {
  text-align: center;
  color: var(--muted);
  background: var(--surface);
}

.empty-state strong {
  display: block;
  color: var(--vscode-foreground);
  font-size: 13px;
  margin-bottom: 6px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
</head>

<body>
<div class="shell">
  <section class="hero">
    <div class="eyebrow">CDE / Evaluator</div>
    <h1>Responsible AI Evaluation</h1>
    <p>Inspect fairness, explainability, robustness, and accountability metrics without leaving the sidebar.</p>
  </section>

  <section class="panel">
    <div class="panel-header">
      <h2 class="panel-title">Run Configuration</h2>
      <div id="statusPill" class="status-pill">
        <span class="status-dot"></span>
        <span id="statusText">Ready</span>
      </div>
    </div>

    <div class="controls">
      <div class="field">
        <label for="dataset">Dataset</label>
        <select id="dataset">
          <option value="golden/hindi-v3">golden/hindi-v3</option>
          <option value="golden/english-v1">golden/english-v1</option>
        </select>
      </div>

      <div class="field">
        <label for="model">Model</label>
        <select id="model">
          <option value="bert-multilingual-cased">bert-multilingual-cased</option>
          <option value="roberta-base">roberta-base</option>
        </select>
      </div>

      <button id="runBtn" class="cta">
        <span class="spinner" id="spinner"></span>
        <span id="runBtnText">Run Evaluation</span>
      </button>
    </div>

    <div class="helper" id="helperText">Choose a dataset and model, then launch an evaluation run to inspect metrics and execution output.</div>
  </section>

  <div id="results" class="results-grid">
    <div class="card empty-state">
      <strong>No evaluation results yet</strong>
      Start a run to populate the score summary, metrics table, and execution log.
    </div>
  </div>
</div>
<script>
const vscode = acquireVsCodeApi();

const runBtn = document.getElementById("runBtn");
const runBtnText = document.getElementById("runBtnText");
const spinner = document.getElementById("spinner");
const statusText = document.getElementById("statusText");
const statusPill = document.getElementById("statusPill");
const helperText = document.getElementById("helperText");
const results = document.getElementById("results");

function setStatus(state, text, helper) {
  statusPill.className = "status-pill" + (state ? " " + state : "");
  statusText.innerText = text;
  helperText.innerText = helper;
}

runBtn.onclick = () => {
  runBtn.disabled = true;
  runBtn.classList.add("running");
  spinner.style.display = "inline-block";
  runBtnText.innerText = "Running Evaluation";
  setStatus("running", "Running", "Submitting the request and streaming evaluation state back into the sidebar.");
  results.innerHTML = \`
    <div class="card empty-state">
      <strong>Evaluation running</strong>
      Processing the selected model against the chosen dataset. Results will appear here automatically.
    </div>
  \`;

  vscode.postMessage({
    command: "runEval",
    dataset: document.getElementById("dataset").value,
    model: document.getElementById("model").value
  });
};

window.addEventListener("message", event => {
  const msg = event.data;

  if (msg.command === "results") {
    render(msg.data);
    runBtn.disabled = false;
    runBtn.classList.remove("running");
    spinner.style.display = "none";
    runBtnText.innerText = "Run Again";
    setStatus("success", "Completed", "Evaluation finished successfully. Review the metrics and execution log below.");
  }
});

function getClass(score) {
  if (score >= 85) return "good";
  if (score >= 75) return "warn";
  return "bad";
}

function getLogClass(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "success" || normalized === "passed" || normalized === "complete") {
    return "success";
  }
  if (normalized === "warning" || normalized === "running" || normalized === "pending") {
    return "warn";
  }
  return "bad";
}

function render(data) {
  const fairness = Number(data.fairness ?? 0);
  const explainability = Number(data.explainability ?? 0);
  const robustness = Number(data.robustness ?? 0);
  const accountability = Number(data.accountability ?? 0);
  const logs = Array.isArray(data.logs) ? data.logs : [];
  const overall = (fairness + explainability + robustness + accountability) / 4;

  results.innerHTML = \`
    <section class="card score-card">
      <div class="score-top">
        <div>
          <div class="eyebrow">Summary</div>
          <h3 class="score-title">Overall Score</h3>
        </div>
        <div class="score-value \${getClass(overall)}">\${overall.toFixed(1)}%</div>
      </div>
      <div class="score-bar">
        <span style="width: \${Math.max(0, Math.min(overall, 100))}%;"></span>
      </div>
      <div class="score-caption">Composite score derived from fairness, explainability, robustness, and accountability.</div>
    </section>

    <section class="card metrics-card">
      <div class="eyebrow">Breakdown</div>
      <h3 class="section-title">Responsible AI Metrics</h3>
      <div class="metric-list">
        <div class="metric">
          <div class="metric-label">
            <span class="metric-name">Fairness</span>
            <span class="metric-note">Bias and parity across evaluated examples.</span>
          </div>
          <span class="metric-value \${getClass(fairness)}">\${fairness.toFixed(1)}%</span>
        </div>

        <div class="metric">
          <div class="metric-label">
            <span class="metric-name">Explainability</span>
            <span class="metric-note">Interpretability and clarity of model behavior.</span>
          </div>
          <span class="metric-value \${getClass(explainability)}">\${explainability.toFixed(1)}%</span>
        </div>

        <div class="metric">
          <div class="metric-label">
            <span class="metric-name">Robustness</span>
            <span class="metric-note">Stability under perturbations and edge cases.</span>
          </div>
          <span class="metric-value \${getClass(robustness)}">\${robustness.toFixed(1)}%</span>
        </div>

        <div class="metric">
          <div class="metric-label">
            <span class="metric-name">Accountability</span>
            <span class="metric-note">Auditability, traceability, and governance readiness.</span>
          </div>
          <span class="metric-value \${getClass(accountability)}">\${accountability.toFixed(1)}%</span>
        </div>
      </div>
    </section>

    <section class="card logs-card">
      <div class="eyebrow">Execution</div>
      <h3 class="section-title">Execution Log</h3>
      <div class="logs">
        \${logs.length
          ? logs.map(log => \`
              <div class="log">
                <span class="log-badge \${getLogClass(log.status)}">\${String(log.status || "status")}</span>
                <div class="log-text">\${String(log.step || "Unnamed evaluation step")}</div>
              </div>
            \`).join("")
          : \`<div class="log"><span class="log-badge warn">Info</span><div class="log-text">No backend logs were returned for this run.</div></div>\`}
      </div>
    </section>
  \`;
}
</script>

</body>
</html>`;
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate
});
//# sourceMappingURL=extension.js.map
