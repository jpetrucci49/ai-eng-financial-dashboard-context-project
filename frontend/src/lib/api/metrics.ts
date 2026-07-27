import type { BusinessType, Category, FinancialMovement, OperationType } from '@/lib/financial-types'
import { apiFetch } from '@/lib/api/client'

/** Response shape for `GET /api/metrics/facets`. */
export interface MetricsFacets {
  operation_types: OperationType[]
  business_types: BusinessType[]
  categories: Category[]
  min_date: string
  max_date: string
}

export interface DashboardData {
  movements: FinancialMovement[]
  facets: MetricsFacets
}

export const metricsQueryKeys = {
  all: ['metrics'] as const,
  movements: () => [...metricsQueryKeys.all, 'movements'] as const,
  facets: () => [...metricsQueryKeys.all, 'facets'] as const,
  dashboard: () => [...metricsQueryKeys.all, 'dashboard'] as const,
}

export function fetchMovements(signal?: AbortSignal): Promise<FinancialMovement[]> {
  return apiFetch<FinancialMovement[]>('/api/metrics', { signal })
}

export function fetchFacets(signal?: AbortSignal): Promise<MetricsFacets> {
  return apiFetch<MetricsFacets>('/api/metrics/facets', { signal })
}

/** Parallel fetch — avoids waterfalls when loading home dashboard (react-data-fetching skill). */
export async function fetchDashboardData(signal?: AbortSignal): Promise<DashboardData> {
  const [movements, facets] = await Promise.all([
    fetchMovements(signal),
    fetchFacets(signal),
  ])
  return { movements, facets }
}

export function formatReportingPeriod(facets: MetricsFacets): string {
  return `${facets.min_date} – ${facets.max_date}`
}
