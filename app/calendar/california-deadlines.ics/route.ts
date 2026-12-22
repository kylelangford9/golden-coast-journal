import { buildCaliforniaDeadlineCalendar } from '@/lib/california-deadlines';

// Rebuilt daily so dates drop off the file once they pass.
export const dynamic = 'force-static';
export const revalidate = 86400;

export function GET() {
  return new Response(buildCaliforniaDeadlineCalendar(), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition':
        'attachment; filename="golden-coast-journal-california-deadlines.ics"',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
