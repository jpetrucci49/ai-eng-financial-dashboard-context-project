# Agent Skills — Ecosystem Exploration

**Date:** 2026-07-26  
**Command:** `npx skills find <topic>` (requires Node ≥ 22.20.0)

---

## Topics searched

### 1. `performance`

| Skill | Installs | Relevance |
|-------|----------|-----------|
| `addyosmani/web-quality-skills@performance` | 25.1K | Web vitals, LCP/CLS — complements `vercel-react-best-practices` |
| `ibelick/ui-skills@fixing-motion-performance` | 19.3K | Animation jank |
| `get-convex/agent-skills@convex-performance-audit` | 91.4K | Convex-specific — not applicable |

### 2. `typescript`

| Skill | Installs | Relevance |
|-------|----------|-----------|
| `wshobson/agents@typescript-advanced-types` | 55.8K | Advanced TS patterns |
| `dotneet/claude-code-marketplace@typescript-react-reviewer` | 7.9K | React + TS review |
| `jeffallan/claude-skills@typescript-pro` | 6.5K | General TS |

**Project fit:** High for `frontend/specs/` strict typing (Features 1–3), but review-oriented rather than implementation patterns.

### 3. `forms` (bonus)

| Skill | Installs | Relevance |
|-------|----------|-----------|
| `sortweste/frontend-skills@react-hook-form-zod-shadcn` | 37 | React forms + Zod — relevant for Feature 1 date inputs |
| `analogjs/angular-skills@angular-forms` | 6.4K | Angular — not applicable |
| `flutter/skills@flutter-building-forms` | 8.7K | Flutter — not applicable |

### 4. `seo` (bonus)

| Skill | Installs | Relevance |
|-------|----------|-----------|
| `addyosmani/web-quality-skills@seo` | 35.2K | Meta tags, structured data |
| `coreyhaines31/marketingskills@seo-audit` | 171.2K | Marketing-focused audit |

**Project fit:** Low for an internal metrics dashboard; basic meta tags already covered in step 3.

---

## Skill applied: `react-data-fetching`

**Source:** `patternsdev/skills@react-data-fetching` (58-skill patterns.dev repo)  
**Installed:** `.agents/skills/react-data-fetching/`

### Why this skill (justification)

1. **Immediate debt:** `App.tsx` used raw `useEffect` + `fetch` — flagged in memory bank priority #1 and `.agents/rules/03-frontend-dashboard.md`.
2. **Upcoming SPECS work:** Features 1–3 add date filters, alerts, and B2B/B2C views that will call **multiple** `/api/metrics/*` endpoints. The skill’s parallel-fetch and TanStack Query patterns prevent request waterfalls.
3. **Complements existing skills:** `vercel-react-best-practices` covers bundle/render perf; `react-data-fetching` covers the **data layer** — caching, deduplication, retries, and `AbortSignal` cleanup.
4. **Framework match:** Skill explicitly recommends TanStack Query for **Vite + React** (not Next-only).

### Changes made

| File | Change |
|------|--------|
| `frontend/src/lib/api/client.ts` | Shared `apiFetch` + `ApiError` |
| `frontend/src/lib/api/metrics.ts` | `fetchMovements`, `fetchFacets`, parallel `fetchDashboardData` |
| `frontend/src/lib/hooks/use-dashboard-data.ts` | `useQuery` hook with staleTime/retry |
| `frontend/src/main.tsx` | `QueryClientProvider` |
| `frontend/src/App.tsx` | Replaced `useEffect` fetch with `useDashboardData()` |
| `frontend/src/components/dashboard/dashboard-header.tsx` | Dynamic period from facets API |

### Patterns applied from skill

- **§1 Parallelize with `Promise.all`** — metrics + facets load concurrently
- **§3 TanStack Query** — replaces raw fetch-in-effect
- **§8 Avoid waterfalls** — both endpoints fetched at same layer, not parent→child

---

## Installed skills (full set)

| Skill | Purpose |
|-------|---------|
| `accessibility` | WCAG 2.2 audit (step 2) |
| `vercel-react-best-practices` | Bundle, lazy load, metadata (step 3) |
| `react-data-fetching` | API client + TanStack Query (step 4) |

---

## Step 5 — Custom project skill

**Skill:** `.skills/financial-dashboard-data-boundary/`  
**Gap filled:** No ecosystem skill covers snake_case wire vs camelCase URL params, the `financial-utils.ts`-only aggregation rule, or mandatory formatter usage.  
**Verification:** `.skills/financial-dashboard-data-boundary/VERIFICATION.md`

