import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

/** Fixed-height fallback for a lazy-loaded chart — prevents layout shift (CLS). */
export function ChartCardFallback() {
  return (
    <Card className="border-border/60" aria-busy="true" aria-label="Loading chart">
      <CardHeader className="pb-4">
        <Skeleton className="h-5 w-52" aria-hidden="true" />
        <Skeleton className="h-3 w-64 mt-1" aria-hidden="true" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[280px] w-full rounded-lg" aria-hidden="true" />
      </CardContent>
    </Card>
  )
}
