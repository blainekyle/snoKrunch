<div align="center">
  <img src="icon128.png" alt="snoKrunch Logo" width="120" height="120" />
  <h1>snoKrunch</h1>
  <p><strong>One-click HTML `[code]` minification for ServiceNow ticket fields to eliminate `pre-wrap` whitespace bloat.</strong></p>
  <p>
    <img src="https://img.shields.io/badge/Manifest-V3-1A5632?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/Version-1.3-2E7D32?style=flat-square" alt="Version 1.3" />
    <img src="https://img.shields.io/badge/Shortcut-Alt%2BShift%2BK-C5A880?style=flat-square" alt="Shortcut Alt+Shift+K" />
  </p>
</div>

---

## Overview

ServiceNow renders journal fields (`Additional Comments` and `Work Notes`) inside containers styled with `white-space: pre-wrap`. When you paste formatted multi-line HTML wrapped in `[code]...[/code]` tags, ServiceNow interprets every newline and indentation space between tags (`>\n  <`) as literal vertical spacing—creating massive blank gaps in the activity stream.

**snoKrunch** is an ultra-lightweight, 1-click Chrome extension that compacts HTML inside ServiceNow `[code]` fields across all frames into a clean, single-line payload so your rich-text notes render exactly as intended.

---

## Key Features

- **1-Click Toolbar Execution**: Click the **snoKrunch** icon in your Chrome toolbar to immediately compact all `[code]`-tagged `<textarea>` fields on the active ServiceNow page.
- **Global Keyboard Shortcut (`Alt+Shift+K`)**: Trigger snoKrunch without leaving your keyboard right before posting a ticket update.
- **Multi-Frame Support (`allFrames: true`)**: Automatically scans both top-level documents and classic ServiceNow `gsft_main` iframes.
- **Framework-Safe State Dispatch**: Dispatches native `{ bubbles: true }` `input` events on every modified field so ServiceNow's form state registers the compacted value prior to submission.
- **Dual Visual Confirmation**: Flashes a forest-green border (`#1A5632`) around each compacted field for `800ms` (with rapid-trigger race protection) and displays a `✓` confirmation badge on the toolbar icon.

---

## How It Works

snoKrunch targets `<textarea>` elements containing `[code]`, converts newlines inside `<pre>...</pre>` blocks to `<br>`, strips newline/indentation whitespace between HTML tags (`>\s*\r?\n\s*<` → `><`) while preserving single spaces between inline tags, and collapses remaining newlines into spaces:

```javascript
const withPreProtected = f.value.replace(/<pre\b[^>]*>([\s\S]*?)<\/pre>/gi, (m) =>
  m.replace(/\r?\n/g, '<br>')
);
const krunched = withPreProtected
  .replace(/>\s*\r?\n\s*</g, '><')
  .replace(/\r?\n/g, ' ')
  .trim();
```

### Before vs. After

| Before (`Multi-Line [code]`) | After (`snoKrunch`) |
| :--- | :--- |
| `[code]`<br>`  <p><strong>Issue:</strong> VPN drop</p>`<br>`  <ul>`<br>`    <li>Reset tunnel</li>`<br>`  </ul>`<br>`[/code]` | `[code]<p><strong>Issue:</strong> VPN drop</p><ul><li>Reset tunnel</li></ul>[/code]` |

---

## Installation

### Option 1: Load Unpacked (Developer Mode)
1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the root `snokrunch` directory.

### Option 2: From Release Package (`.zip` / `.crx`)
1. Download the latest `snoKrunch-v1.3.zip` (or `.crx`) from the **Releases** page.
2. Extract the `.zip` archive and load the folder via **Load unpacked** on `chrome://extensions/`.

---

## Usage

1. Open any ServiceNow ticket (`*://*.service-now.com/*`).
2. Enter or paste your `[code]...[/code]` HTML into **Additional Comments** or **Work Notes**.
3. Click the **snoKrunch** toolbar icon—or press **`Alt+Shift+K`** (configurable at `chrome://extensions/shortcuts`).
4. Each compacted `<textarea>` flashes green (`#1A5632`) and the toolbar icon badges `✓`.

---

## Project Structure

```text
snokrunch/
├── icon16.png           # 16×16 toolbar icon
├── icon48.png           # 48×48 extension management icon
├── icon128.png          # 128×128 Chrome Web Store & README logo
├── manifest.json        # Manifest V3 config (1-click action + Alt+Shift+K command)
└── background.js        # Service worker & multi-frame bruteKrunch engine
```

---

## Permissions

- **`activeTab` & `scripting`**: Injects the `bruteKrunch` minification function into the active ServiceNow tab (`allFrames: true`) only when triggered by the user.
- **Host Permission (`*://*.service-now.com/*`)**: Scoped strictly to ServiceNow instances.
