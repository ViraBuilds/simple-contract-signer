# Simple Contract Signer

A free, browser-only tool where two parties can fill in, sign and share a simple agreement — no account, no backend, no cost. Everything happens locally in your browser and nothing is ever uploaded.

**Live demo:** <https://virabuilds.github.io/simple-contract-signer/>

| Desktop | Mobile |
| --- | --- |
| ![Desktop screenshot](screenshots/desktop.png) | ![Mobile screenshot](screenshots/mobile.png) |

## What it does

Docusign Personal costs $10/month for 5 envelopes (the free tier is 3 sends, total). Freelancers and small businesses often just need a simple agreement that both sides can read, fill in and sign. Simple Contract Signer does exactly that:

- Pick a template — **Freelance Service Agreement**, **Simple NDA**, **Website/Design Service Agreement** or **Blank/Custom** — and edit the terms freely.
- Fill in the details: title, Party A / Party B (names + optional emails), project/scope, payment amount + currency, start date, end/delivery date.
- Both parties sign in the browser: draw the signature on a canvas (mouse or touch, with a Clear button) or type a name that renders in a handwriting-style font. Signing dates are auto-filled and shown.
- When both have signed, the document shows a **signed state** with a completion timestamp and a **SHA-256 document fingerprint** computed in your browser (`crypto.subtle`).
- Print / Save as PDF with clean A4 print styling — only the agreement document prints, signatures included.
- Create a shareable **read-only link** that encodes the whole agreement (signatures included) in the URL, or export/import the agreement as JSON.
- Everything autosaves to `localStorage`, and a filled sample loads on first visit so you can see it working immediately.

## Who it's for

Freelancers, designers, small clients and small businesses who need a quick, low-stakes written agreement — statements of work, NDAs, design/website projects, simple custom deals — without paying a monthly fee or creating an account.

## How to use

1. Open the [live demo](https://virabuilds.github.io/simple-contract-signer/) (or your self-hosted copy).
2. Pick a template, adjust the details and edit the terms text. Placeholders like `{{partyA}}` or `{{amountCurrency}}` in the terms are replaced with the details you enter.
3. Party A signs: switch between **Draw** (draw on the canvas with mouse/finger) or **Type name** and press *Apply signature*.
4. Send the document to Party B — either as the **share link** (read-only view; they can open an editable copy to countersign), as the **JSON export**, or by printing a PDF and re-entering the details. Party B signs the same way.
5. When both signatures are in, the signed state with timestamp and SHA-256 fingerprint appears on the document. Print/Save as PDF, or copy the share link to send the signed copy back.

## Honest limits — please read

> **This is NOT Docusign.**
>
> - **No identity verification.** Nothing checks that the person who typed or drew a signature is who they claim to be. A typed signature is just text.
> - **No certified audit trail.** The SHA-256 fingerprint is computed in the browser over the document content and both signatures. It lets two parties confirm they hold an identical copy, and that the content has not changed since the recorded timestamp — it is a **tamper-evidence aid, not tamper-proofing**, and not a certified audit trail.
> - **No legal advice.** The templates are simple starting points, written in plain language, and may not fit your situation or jurisdiction.
> - For important or high-value contracts, **check your local law** (some jurisdictions have specific rules about electronic signatures) and consider a lawyer or a certified e-signature service.

## How to self-host on GitHub Pages

The app is plain HTML/CSS/JS with no build step, so hosting takes about a minute:

1. Create a GitHub repository (for example `simple-contract-signer`).
2. Upload the project files to the repository root (`index.html`, `styles.css`, `app.js`, `fonts/`, and this README etc.). Keep the folder structure as-is.
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose your main branch and the `/ (root)` folder, and save.
5. Wait a minute or two; your copy goes live at `https://<your-username>.github.io/<repo-name>/`.

Any other static host works too (Netlify, Cloudflare Pages, or simply opening `index.html` from a local folder — all features except `crypto.subtle` hashing work from `file://`, and the built-in SHA-256 fallback covers that case).

## Tech notes

- **No dependencies, no build step, no backend.** One HTML file, one CSS file, one JS file, plus two embedded WOFF2 subsets of the [Caveat](https://fonts.google.com/specimen/Caveat) handwriting font (SIL Open Font License, see `fonts/OFL.txt`).
- **Hashing:** SHA-256 via `window.crypto.subtle` (secure contexts). On non-secure origins (e.g. opening from disk without a server), a small built-in pure-JS SHA-256 implementation is used as a fallback; both produce identical digests.
- **Share links:** the agreement JSON (signatures included, signature images as PNG data URLs) is UTF-8 encoded and base64url-packed into the URL fragment (`#doc=…`). The fragment is never sent to any server — it stays in the browser.
- **Storage:** autosave to `localStorage` (debounced), with try/catch for private-browsing failures; JSON export/import for backups and cross-device handoff.
- **Privacy:** there is no analytics, no tracking, no cookies and no network requests (fonts are bundled locally). All data stays in your browser; clearing site data removes it.
- **Printing:** dedicated `@media print` / `@page` A4 rules — the editor UI is hidden and only the agreement document prints.
- **Accessibility:** labeled inputs, keyboard-focusable controls with visible focus, `aria` states on tabs and dialogs, skip link, and no horizontal overflow at 390 px width.

## Donate

If this tool saved you the Docusign subscription, donations are appreciated. Copy an address below:

**TON:**

```
UQAdlJHWw-2wkhmYEQDVb-bfsNdwKEFfF5T4MtuBSw5GJrdD
```

**EVM (any EVM chain):**

```
0xf38cAF0757B611fD625cA2c392b24D79025D62c9
```

## License

[MIT](LICENSE) — use it, fork it, host it, sell services around it. No warranty.
