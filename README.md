# SaaS Monthly Reconciliation frontend

Customer-facing Vite/React frontend for the SaaS Monthly Reconciliation API.

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Set `VITE_API_BASE_URL` to the API URL, for example `http://localhost:8000`.

## Vercel deployment

Import this folder as a Vercel project and set:

```text
VITE_API_BASE_URL=https://your-render-api.onrender.com
```

Set the API service's `ALLOWED_ORIGINS` to the exact Vercel origin.

## Workflow

The interface accepts revenue and customer CSVs, with an optional expense CSV. It sends them to `/api/reconcile` and downloads `saas_reconciliation_report.zip`. The frontend does not require OpenAI keys because the MVP's calculations are deterministic.

No files are intentionally saved in browser storage. The interface does not connect to a CRM or send outreach automatically.
