# CeRAI RAI Extension

A VS Code extension and companion FastAPI evaluation server for assessing AI models on Responsible AI (RAI) dimensions. The extension provides a webview sidebar to trigger evaluation runs and display example metrics for fairness, explainability, robustness, and accountability.

## Repository Structure

- `cde-evaluator/` – VS Code extension source and build setup
  - `src/extension.ts` – extension activation, webview provider, and server communication
  - `package.json` – extension metadata, scripts, and dev dependencies
- `server/` – Python FastAPI server prototype
  - `main.py` – example evaluation API endpoint with simulated metrics

## Features

- VS Code sidebar panel for CDE (Co-Development Extension) workflows
- Client-side UI inside a Webview view
- Local API request to `http://localhost:8000/run-eval`
- Example result rendering for:
  - fairness
  - explainability
  - robustness
  - accountability
- Error handling for server connectivity issues

## Getting Started

### Prerequisites

- Node.js and npm
- Python 3.11+ or compatible Python 3 environment
- VS Code

### Run the Python server

1. Open a terminal in `server/`
2. Install dependencies if needed:

```bash
python -m pip install fastapi uvicorn pydantic
```

3. Start the server:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The extension expects the server on `http://localhost:8000`.

### Build and run the extension

1. Open the workspace in VS Code.
2. Open a terminal in `cde-evaluator/`.
3. Install extension dependencies:

```bash
npm install
```

4. Build the extension:

```bash
npm run compile
```

5. Launch the extension in the Extension Development Host:

- Press `F5` in VS Code
- Or run the `Debug: Start Debugging` command

### Usage

- In the Extension Development Host window, open the `CDE` activity bar icon
- Use the sidebar UI to select a model and dataset
- Click the evaluation button to trigger the `/run-eval` endpoint
- Results will display in the webview panel

## Development

Useful scripts in `cde-evaluator/package.json`:

- `npm run compile` – type-check, lint, and bundle the extension
- `npm run package` – production build for publishing
- `npm run watch` – watch TypeScript and rebuild
- `npm test` – run VS Code extension tests

## Notes

- `server/main.py` currently returns simulated metrics and logs.
- Replace the stubbed evaluation logic with your real AI evaluation pipeline for production use.
- Ensure the local FastAPI server is running before using the extension.
