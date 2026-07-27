import { useQuery } from '@tanstack/react-query'
import {
  fetchDashboardData,
  formatReportingPeriod,
  metricsQueryKeys,
} from '@/lib/api/metrics'
import { computeKPIs, computeMonthlyData } from '@/lib/financial-utils'

const DASHBOARD_ERROR =
  'Could not load financial data. Check that the backend API is running.'

export function useDashboardData() {
  const query = useQuery({
    queryKey: metricsQueryKeys.dashboard(),
    queryFn: ({ signal }) => fetchDashboardData(signal),
    staleTime: 60_000,
    retry: 2,
  })

  const movements = query.data?.movements ?? null
  const period = query.data ? formatReportingPeriod(query.data.facets) : undefined

  return {
    metrics: movements ? computeKPIs(movements) : null,
    monthlyData: movements ? computeMonthlyData(movements) : [],
    period,
    loading: query.isPending,
    error: query.isError ? DASHBOARD_ERROR : null,
  }
}
