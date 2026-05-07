# Briefly Obsessed — Clip Pool landing

Static **Vite + TypeScript** landing page with a **custom waitlist form** (option **B**): visitors never see a Google Form UI; submissions POST as JSON to an endpoint you control.

## Local development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` and fill values as needed.

## Wire submissions → your review “inbox”

Browsers cannot reliably POST directly to **Google Apps Script** without running into **CORS**, so the practical setup is:

1. Create a **Make.com** or **Zapier** scenario:
   - Trigger: **Custom webhook** (they give you a URL).
   - Action: **Google Sheets → Add a row**.
2. Map JSON fields from the webhook body into columns.

Set `VITE_SUBMIT_ENDPOINT` to that webhook URL at build time (`.env` locally, **GitHub Actions variables** for Pages — see workflow).

### Payload shape

HTTP `POST` with JSON body:

```json
{
  "email": "…",
  "emailConfirm": "…",
  "handles": "…",
  "referralSource": "…",
  "notes": "…",
  "companyWebsite": "",
  "submittedAt": "2026-05-07T12:34:56.789Z",
  "source": "clip-pool-landing"
}
```

- `companyWebsite` is a **honeypot** (hidden field). If non-empty, bots probably filled it — drop those rows in Sheets.
- Add your own columns in Sheets for **`Status`** (`Pending` / `Approved` / `Rejected`) and internal notes.

## Analytics (Meta / Google)

IDs are optional env vars. Scripts load **only after** the visitor accepts the consent banner:

- `VITE_GA_MEASUREMENT_ID`
- `VITE_META_PIXEL_ID`

## GitHub Pages

Workflow: `.github/workflows/deploy.yml`.

- For `https://<user>.github.io/<repo>/`, the workflow sets `VITE_BASE_PATH=/<repo>/` so assets resolve.
- For **brieflyobsessed.com** at the root, build with `VITE_BASE_PATH=/` (or unset) and point DNS + GitHub custom domain as usual.

Repository variables (optional) for CI builds:

- `VITE_SUBMIT_ENDPOINT`
- `VITE_GA_MEASUREMENT_ID`
- `VITE_META_PIXEL_ID`

## Department template (optional)

Use this text in **GitHub Issues** or **Pull Requests** when handing work between contributors / models:

**Title:** `[landing] …`

**Body:**

- Preview URL / commit: …
- Screenshots (mobile + desktop): …
- `VITE_SUBMIT_ENDPOINT` wired in CI vars: yes/no
- Consent banner + pixels smoke-tested: yes/no
- Sound toggle + first-gesture unlock tested: yes/no
- **Needs senior pass:** motion timing, contrast, legal copy, spam edge cases
