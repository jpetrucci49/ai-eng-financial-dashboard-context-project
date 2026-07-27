---
name: financial-dashboard-data-boundary
description: >-
  Enforces the Financial Metrics Dashboard data boundary — snake_case API wire
  types, camelCase URL params, client-side KPI/chart aggregation in
  financial-utils.ts, and shared formatCurrency/formatPercent formatters. Use when
  adding dashboard features, API client methods, filters, charts, KPIs, alerts
  tables, or any code that touches FinancialMovement data, date filters, or
  metrics display formatting.
license: MIT
metadata:
  author: 4geeks-financial-dashboard
  version: "1.0"
---

# Financial Dashboard Data Boundary

## Objective

Keep a **single, testable data pipeline** for the finance dashboard:

1. **Fetch** raw `FinancialMovement[]` (and typed JSON for alerts/categories) via `frontend/src/lib/api/`.
2. **Transform** movements into KPIs and chart series **only** in `frontend/src/lib/financial-utils.ts`.
3. **Format** numbers for display **only** via `formatCurrency` / `formatPercent`.
4. **Render** pre-computed props in `frontend/src/components/dashboard/*` — no API calls or aggregation in UI widgets.

This boundary prevents duplicate math, inconsistent currency display, and camelCase/snake_case bugs when Features 1–3 land.

---

## Defined inputs

| Input | Source | Shape / rules |
|-------|--------|---------------|
| Raw movements | `GET /api/metrics` | `FinancialMovement[]` — fields **`create_date`**, **`operation_type`**, **`amount`**, **`category`**, **`business_type`** (all snake_case, matching backend) |
| Facets | `GET /api/metrics/facets` | `min_date`, `max_date` as `YYYY-MM-DD` strings |
| Alerts | `GET /api/metrics/alerts` | `AlertEntry[]` — `increase_ratio` is a **decimal ratio** (0.3 = 30%), not a percentage |
| Top categories | `GET /api/metrics/categories/top` | `CategoryEntry[]` — amounts are raw numbers; format in UI with `formatCurrency` |
| URL filter state | Browser query string | **camelCase**: `startDate`, `endDate` |
| API query params | FastAPI wire | **snake_case**: `start_date`, `end_date`, `business_type`, `operation_type` |
| Date strings | Any layer | **`YYYY-MM-DD`** calendar dates only — never `Date` objects on the wire |

**Type imports:**

- Domain unions (`OperationType`, `Category`, `BusinessType`, `FinancialMovement`) → `@/lib/financial-types`
- Request param interfaces → `frontend/specs/param-types.ts` (snake_case wire names)
- Response interfaces for new endpoints → `frontend/specs/api-types.ts`

---

## Expected output

When implementing or reviewing dashboard data code, produce artifacts that follow this pipeline:

```text
URL (camelCase startDate/endDate)
  → API client maps to snake_case query string
  → fetch via lib/api/client.ts (apiFetch)
  → raw JSON typed per specs
  → computeKPIs / computeMonthlyData (movements only)
  → KPIMetrics | MonthlyDataPoint[] | AlertEntry[] props
  → dashboard components render with formatCurrency / formatPercent
```

### Formatting rules (mandatory)

| Value type | Function | Output example | Rules |
|------------|----------|----------------|-------|
| Money (KPIs, charts, tables) | `formatCurrency(n)` | `$12,345` | `en-US`, USD, **0** fraction digits |
| Percent (profit margin, alert spike) | `formatPercent(n)` | `12.3%` | **1** decimal place, suffix `%` |
| Alert ratio display | Custom on top of ratio | `+42.5%` | Multiply `increase_ratio` by 100; prefix `+` when > 0; red when spike |

### Aggregation rules (mandatory)

| Metric | Formula | Zero-income edge case |
|--------|---------|------------------------|
| Total income | Sum `amount` where `operation_type === 'income'` | — |
| Total outcome | Sum `amount` where `operation_type === 'outcome'` | — |
| Profit | `totalIncome - totalOutcome` | — |
| Profit % | `(profit / totalIncome) * 100` | **0%** when `totalIncome === 0` (never divide by zero) |
| Monthly buckets | Group by `create_date` → `YYYY-MM` key, then label as `"Jan 2024"` via `toLocaleDateString` | Same profit % rule per month |

### Component output contract

| Component kind | Receives | Must NOT |
|----------------|----------|----------|
| `kpi-row` / `kpi-card` | `KPIMetrics`, formatted strings or raw numbers + formatters | Call `fetch`, import `recharts` |
| Chart components | `MonthlyDataPoint[]`, `loading?` | Call `fetch`, run `computeKPIs` |
| Future filter bar | URL state + facets dates | Send camelCase keys to FastAPI without mapping |
| Future alerts table | `AlertEntry[]` | Recompute baseline client-side |

---

## Acceptance criteria

Use this checklist before marking dashboard data work complete:

### API layer (`frontend/src/lib/api/`)

- [ ] All HTTP calls go through `apiFetch` — no raw `fetch` in components or hooks (hooks may call api module functions).
- [ ] URL params `startDate` / `endDate` are translated to `start_date` / `end_date` before the request (when Feature 1 ships).
- [ ] `!response.ok` throws `ApiError` with English message including status code.
- [ ] Query keys for TanStack Query live alongside fetchers (see `metricsQueryKeys` pattern).

### Transform layer (`frontend/src/lib/financial-utils.ts`)

- [ ] New movement-based metrics added here — not in React components.
- [ ] Unit tests added/updated in `financial-utils.test.ts` for new formulas and edge cases.
- [ ] No mutation of input `movements` arrays.

### Presentation layer (`frontend/src/components/dashboard/`)

- [ ] Components accept `loading?: boolean` and show `Skeleton` when true.
- [ ] Currency and percentages use shared formatters — no inline `toFixed`, `Intl`, or `$` concatenation.
- [ ] Charts remain presentational: data props in, JSX out.

### Types & naming

- [ ] No `any` / untyped `object` for API payloads.
- [ ] Backend field names preserved on wire (`create_date`, not `createDate` on `FinancialMovement`).
- [ ] UI copy in English.

### Verification commands

```bash
cd frontend && npm test          # financial-utils tests must pass
cd frontend && npm run build     # TypeScript strict build
cd frontend && npm run lint
```

---

## Anti-patterns (reject in review)

```tsx
// ❌ Aggregation in a component
function KPIRow({ movements }) {
  const total = movements.filter(m => m.operation_type === 'income').reduce(...)
}

// ❌ Fetch inside a chart
function IncomeOutcomeChart() {
  useEffect(() => { fetch('/api/metrics')... }, [])
}

// ❌ camelCase sent to FastAPI
apiFetch(`/api/metrics?startDate=${start}`)

// ❌ Ad-hoc currency formatting
<span>${amount.toFixed(2)}</span>

// ❌ Renaming wire fields at the type layer
interface FinancialMovement { createDate: string }
```

```tsx
// ✅ Correct pipeline
const { data } = useQuery({ queryFn: () => fetchMovements(signal) })
const metrics = computeKPIs(data)
<KPIRow metrics={metrics} />
// KPI card: formatCurrency(metrics.totalIncome)
```

---

## Related project docs

| Doc | Purpose |
|-----|---------|
| `frontend/specs/README.md` | URL vs API naming, feature contracts |
| `frontend/specs/param-types.ts` | Wire query param types |
| `.agents/rules/03-frontend-dashboard.md` | Component file layout rules |
| `memory-bank/current-status.md` | Which endpoints are wired |

---

## Examples

### Map URL dates to API params

```typescript
function toApiDateParams(url: { startDate?: string; endDate?: string }): DateRangeFilter {
  return {
    ...(url.startDate ? { start_date: url.startDate } : {}),
    ...(url.endDate ? { end_date: url.endDate } : {}),
  }
}
```

### Display alert spike from ratio

```typescript
function formatIncreaseRatio(ratio: number): string {
  const pct = ratio * 100
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
}
```

### Parallel fetches (B2B + B2C panels — Feature 3)

```typescript
const [b2b, b2c] = await Promise.all([
  fetchTopCategories({ ...dates, business_type: 'B2B', operation_type: 'income', limit: 5 }),
  fetchTopCategories({ ...dates, business_type: 'B2C', operation_type: 'income', limit: 5 }),
])
```
