# Financial Dashboard Data Boundary — Skill Verification

This document records agent verification that `.skills/financial-dashboard-data-boundary/SKILL.md` produces actionable, project-specific guidance.

**Verified:** 2026-07-26

---

## Skill loaded — guidance spot-check

### Scenario A: Developer adds KPI logic inside `kpi-card.tsx`

**Skill rule:** Aggregation only in `financial-utils.ts`; components receive `KPIMetrics`.

**Expected agent guidance:** Move sum/filter logic to `computeKPIs` or a new exported helper in `financial-utils.ts`; add unit test; pass computed props to `KPICard`.

**Pass criteria met:** Skill §Expected output (component contract) + §Anti-patterns + §Acceptance criteria (transform layer).

---

### Scenario B: Feature 1 sends `?startDate=` directly to FastAPI

**Skill rule:** URL camelCase → API snake_case mapping required.

**Expected agent guidance:** Add `toApiDateParams()` (or equivalent) in `lib/api/metrics.ts`; use `start_date` / `end_date` on wire per `param-types.ts`.

**Pass criteria met:** Skill §Defined inputs + §Examples + §Acceptance criteria (API layer).

---

### Scenario C: Alerts table shows `increase_ratio` as `0.3%` instead of `30%`

**Skill rule:** `increase_ratio` is decimal ratio; display multiplies by 100 with `+` prefix.

**Expected agent guidance:** Use `formatIncreaseRatio(ratio)` pattern from skill examples; do not pass ratio directly to `formatPercent` without ×100.

**Pass criteria met:** Skill §Formatting rules + §Examples.

---

### Scenario D: Chart component fetches its own data

**Skill rule:** Charts receive `MonthlyDataPoint[]`; no fetch in `components/dashboard/*`.

**Expected agent guidance:** Reject pattern; fetch in `lib/api/`, compute via `computeMonthlyData`, pass props from parent or hook.

**Pass criteria met:** Skill §Anti-patterns + `.agents/rules/03-frontend-dashboard.md` alignment.

---

## Current codebase compliance (sample)

| File | Compliant | Notes |
|------|-----------|-------|
| `lib/api/metrics.ts` | ✅ | Centralized fetch, parallel dashboard load |
| `lib/financial-utils.ts` | ✅ | Sole aggregation + formatters |
| `components/dashboard/*.tsx` | ✅ | Props-only, no fetch |
| `hooks/use-dashboard-data.ts` | ✅ | Calls api + utils, not components |

---

## Conclusion

The skill is **specific to this repo** (not covered by accessibility, vercel-react-best-practices, or react-data-fetching) and produces **testable acceptance criteria** for future Features 1–3 implementation.
