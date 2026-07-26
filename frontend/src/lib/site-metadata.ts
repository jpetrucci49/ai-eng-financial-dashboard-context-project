/**
 * Site metadata — Vite SPA equivalent of Next.js `export const metadata`.
 * Static tags live in index.html; use these constants to keep copy in sync.
 */
export const siteMetadata = {
  title: 'Financial Metrics Dashboard',
  description:
    'Executive financial overview with KPIs, income vs. outcome trends, and profit margin charts.',
  openGraph: {
    title: 'Financial Metrics Dashboard',
    description:
      'Executive financial overview with KPIs, income vs. outcome trends, and profit margin charts.',
    type: 'website' as const,
  },
} as const

export function applySiteMetadata(): void {
  document.title = siteMetadata.title

  const description = document.querySelector('meta[name="description"]')
  if (description) {
    description.setAttribute('content', siteMetadata.description)
  }
}
