# Frontend — Typeform Builder

Next.js (App Router, TypeScript) + Tailwind CSS. See the [root README](../README.md)
for architecture, setup, and deployment.

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL → backend base URL
npm run dev                  # http://localhost:3000
```

## Structure

- `app/` — routes: `dashboard`, `builder/[formId]`, `results/[formId]`,
  `f/[publicId]` (public fill)
- `components/` — `ui/` (kit), `builder/`, `fill/`, `fields/` (shared inputs),
  `results/`, `layout/`
- `lib/` — typed API client, domain types, React Query hooks, client-side
  validation (mirrors the backend)
