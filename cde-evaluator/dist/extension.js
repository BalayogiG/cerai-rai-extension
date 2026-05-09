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
  const command = vscode.commands.registerCommand("cde.openPanel", () => {
    const panel = vscode.window.createWebviewPanel(
      "cdePanel",
      "CDE Evaluator",
      vscode.ViewColumn.Two,
      { enableScripts: true }
    );
    panel.webview.html = getHtml();
    panel.webview.onDidReceiveMessage(async (message) => {
      if (message.command === "runEval") {
        const res = await fetch("http://localhost:8000/run-eval", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(message)
        });
        const data = await res.json();
        panel.webview.postMessage({
          command: "results",
          data
        });
      }
    });
  });
  context.subscriptions.push(command);
}
function getHtml() {
  return `<!DOCTYPE html>
<html>
<body style="background:#1e1e1e;color:#ccc;font-family:sans-serif">

<h3>CDE Evaluation</h3>

<select id="dataset">
  <option>golden/hindi-v3</option>
</select>

<select id="model">
  <option>bert-multilingual-cased</option>
</select>

<button onclick="runEval()">Run Evaluation</button>

<div id="timeline"></div>
<div id="results"></div>

<script>
const vscode = acquireVsCodeApi();

function runEval() {
  const dataset = document.getElementById("dataset").value;
  const model = document.getElementById("model").value;

  document.getElementById("timeline").innerHTML = "Running...";

  vscode.postMessage({
    command: "runEval",
    dataset,
    model
  });
}

window.addEventListener('message', event => {
  const data = event.data;

  if (data.command === 'results') {
    renderTimeline(data.data.logs);
    renderResults(data.data);
  }
});

function renderTimeline(logs) {
  const t = document.getElementById("timeline");
  t.innerHTML = "";

  logs.forEach(l => {
    const d = document.createElement("div");
    d.innerHTML = l.step + " \u2014 " + l.status;
    t.appendChild(d);
  });
}

function renderResults(r) {
  const res = document.getElementById("results");
  res.innerHTML = JSON.stringify(r, null, 2);
}
</script>

</body>
</html>`;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate
});
//# sourceMappingURL=extension.js.map
