import { KPICard } from './kpi-card'
import { type KPIMetrics } from '@/lib/financial-types'
import { formatCurrency, formatPercent } from '@/lib/financial-utils'
import BarChart2 from 'lucide-react/dist/esm/icons/bar-chart-2'
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign'
import TrendingDown from 'lucide-react/dist/esm/icons/trending-down'
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up'

interface KPIRowProps {
  metrics: KPIMetrics | null
  loading?: boolean
}

export function KPIRow({ metrics, loading }: KPIRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4" role="list">
      <div role="listitem">
        <KPICard
          label="Total Income"
          value={metrics ? formatCurrency(metrics.totalIncome) : '—'}
          helperText="Cumulative revenue from all income movements"
          icon={TrendingUp}
          variant="income"
          loading={loading}
        />
      </div>
      <div role="listitem">
        <KPICard
          label="Total Outcome"
          value={metrics ? formatCurrency(metrics.totalOutcome) : '—'}
          helperText="Total expenditure across all categories"
          icon={TrendingDown}
          variant="outcome"
          loading={loading}
        />
      </div>
      <div role="listitem">
        <KPICard
          label="Profit"
          value={metrics ? formatCurrency(metrics.profit) : '—'}
          helperText="Net profit — income minus total outcome"
          icon={DollarSign}
          variant="profit"
          loading={loading}
        />
      </div>
      <div role="listitem">
        <KPICard
          label="Profit Margin"
          value={metrics ? formatPercent(metrics.profitPercent) : '—'}
          helperText="Profit as a percentage of total income"
          icon={BarChart2}
          variant="profitPercent"
          loading={loading}
        />
      </div>
    </div>
  )
}
