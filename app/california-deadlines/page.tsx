import type { Metadata } from 'next';
import { connection } from 'next/server';
import { DeadlineTracker } from '@/components/deadline-tracker';
import { CandidateGuideLink } from '@/components/candidate-guide-link';
import { NewsletterForm } from '@/components/newsletter-form';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import {
  californiaDeadlines,
  pacificDate,
  splitDeadlines,
} from '@/lib/california-deadlines';

const origin = process.env.SITE_URL || 'https://www.goldencoastjournal.com';

export const metadata: Metadata = {
  title: 'California Deadlines 2027; Tax, Health Coverage and Wage Dates',
  description:
    'California tax, health coverage, student aid and workplace dates for early 2027; open the official source for each and add them to your calendar.',
  alternates: { canonical: '/california-deadlines' },
  openGraph: {
    type: 'website',
    url: '/california-deadlines',
    title: 'California Deadlines 2027; Tax, Health Coverage and Wage Dates',
    description:
      'A sourced calendar of California tax, health coverage and workplace dates.',
    images: ['/og.png'],
  },
};

export default async function CaliforniaDeadlinesPage() {
  await connection();
  const today = pacificDate();
  const { upcoming } = splitDeadlines(californiaDeadlines, today);
  const references = Array.from(
    new Map(
      upcoming.flatMap((deadline) =>
        deadline.sources.map((source) => [source.url, source]),
      ),
    ).values(),
  );
  const pageJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'California Deadlines 2027; Tax, Health Coverage and Wage Dates',
    url: `${origin}/california-deadlines`,
    dateModified: '2026-12-22',
    isPartOf: { '@id': `${origin}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: upcoming.length,
      itemListElement: upcoming.map((deadline, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: deadline.title,
        url: `${origin}/california-deadlines#${deadline.id}`,
      })),
    },
  }).replace(/</g, '\\u003c');

  return (
    <main className="deadlines-page">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: pageJson }}
      />
      <header className="shell deadlines-hero">
        <p className="eyebrow">A working California calendar</p>
        <h1>California deadlines; without the scavenger hunt.</h1>
        <p>
          Tax, health coverage, student aid and workplace dates that may change
          what Californians need to do next; each links to the agency behind
          it.
        </p>
        <div className="deadlines-meta">
          <span>Updated December 22, 2026</span>
          <span>{upcoming.length} dates ahead</span>
          <span>Pacific time</span>
        </div>
      </header>

      <div className="shell deadlines-body">
        <DeadlineTracker deadlines={californiaDeadlines} today={today} />
      </div>

      <section className="deadline-method">
        <div className="shell deadline-method-grid">
          <div>
            <p className="eyebrow">How to use this page</p>
            <h2>A reminder is not the final authority.</h2>
          </div>
          <div>
            <p>
              This page translates statewide source material into a practical
              sequence. It does not replace county instructions, individual tax
              advice, workplace-specific rules or a notice issued directly to
              you.
            </p>
            <p>
              The Journal distinguishes firm deadlines, start dates, recommended
              dates and scheduled changes. When circumstances vary, the entry
              says so and sends readers to the responsible agency.
            </p>
          </div>
        </div>
      </section>

      <section
        className="shell deadline-references"
        aria-labelledby="deadline-references-title"
      >
        <p className="eyebrow">Primary record</p>
        <h2 id="deadline-references-title">Sources and references</h2>
        <ol>
          {references.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.name}
              </a>
            </li>
          ))}
        </ol>
        <p>
          Looking for the November election?{' '}
          <CandidateGuideLink placement="deadlines">
            See who won
          </CandidateGuideLink>
        </p>
      </section>

      <section className="deadline-newsletter" id="newsletter">
        <div className="shell deadline-newsletter-inner">
          <div>
            <p className="eyebrow">The useful dates; in context</p>
            <h2>Know what changed before a deadline gets expensive.</h2>
            <p>
              Join the free Journal briefing for concise California reporting,
              visible sources and no advertising trackers.
            </p>
          </div>
          <NewsletterForm placement="deadlines" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
