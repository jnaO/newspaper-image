import { siteSummary } from '../siteSummary'

export const dynamic = 'force-static'

export function GET() {
  return new Response(siteSummary(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8'
    }
  })
}
