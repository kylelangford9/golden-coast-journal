import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { NewsletterForm } from '@/components/newsletter-form';
import { PropositionGuide } from '@/components/proposition-guide';
import { ReaderPulse } from '@/components/reader-pulse';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { californiaPropositions } from '@/lib/california-propositions';
import {
  electionCertifiedAt,
  electionResultSources,
  propositionsPassed,
} from '@/lib/election-results-2026';

const origin = process.env.SITE_URL || 'https://www.goldencoastjournal.com';

export const metadata: Metadata = {
  title: 'California Propositions 2026 Results; What Passed and Failed',
  description:
    'Certified results for all 14 California propositions on the November 2026 ballot; see what passed, what failed, what each does and what it could cost.',
  alternates: { canonical: '/california-propositions-2026' },
  openGraph: {
    type: 'website',
    url: '/california-propositions-2026',
    title: 'California Propositions 2026 Results; What Passed and Failed',
    description:
      'How California voted on all 14 statewide measures in November 2026, and what each one does.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'California Propositions 2026 Results; What Passed and Failed',
    description:
      'What passed, what failed and what each measure does, from the certified count.',
    images: ['/og.png'],
  },
};

export default function CaliforniaPropositionsPage() {
  const pageJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'California Propositions 2026 Results; What Passed and Failed',
    url: `${origin}/california-propositions-2026`,
    dateModified: electionCertifiedAt,
    isPartOf: { '@id': `${origin}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: californiaPropositions.length,
      itemListElement: californiaPropositions.map((proposition, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `Proposition ${proposition.number}: ${proposition.officialTitle}`,
        url: `${origin}/california-propositions-2026/${proposition.number}`,
      })),
    },
  }).replace(/</g, '\\u003c');

  return (
    <main className="propositions-page">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: pageJson }}
      />

      <header className="shell propositions-hero">
        <p className="eyebrow">November 3, 2026 general election</p>
        <h1>California passed {propositionsPassed} of{' '}
          {californiaPropositions.length} propositions.</h1>
        <p>
          See how voters decided each measure, what it does and what the state
          expects it to cost. The Journal does not make endorsements on this
          page.
        </p>
        <div className="propositions-meta">
          <span>Certified December 11, 2026</span>
          <span>{californiaPropositions.length} statewide measures</span>
        </div>
      </header>

      <div className="shell propositions-body">
        <PropositionGuide propositions={californiaPropositions} />
      </div>

      <section className="proposition-method">
        <div className="shell proposition-method-grid">
          <div>
            <p className="eyebrow">How this guide works</p>
            <h2>Plain language; the official record stays attached.</h2>
          </div>
          <div>
            <p>
              Every measure below is on the Secretary of State’s certified list.
              The short descriptions translate the official summary, yes and no
              consequences and fiscal effect; they do not replace the complete
              analysis or proposed law.
            </p>
            <p>
              Results are the Secretary of State’s certified count, with every
              precinct reporting. A measure passed if it won more yes votes
              than no votes.
            </p>
            <p>
              Fiscal estimates were written before the election. They describe
              what the state expected, not what has happened since.
            </p>
          </div>
        </div>
      </section>

      <section className="shell proposition-pulse">
        <ReaderPulse pollId="coverage-priority-2026-09" />
      </section>

      <section
        className="shell proposition-references"
        aria-labelledby="proposition-references-title"
      >
        <p className="eyebrow">Primary record</p>
        <h2 id="proposition-references-title">Sources and references</h2>
        <div className="proposition-reference-intro">
          <p>
            California certified 14 measures for the November ballot; five came
            from the Legislature and nine qualified through petition signatures.
          </p>
          <a
            href="https://www.sos.ca.gov/administration/news-releases-and-advisories/2026-news-releases-and-advisories/california-secretary-state-shirley-n-weber-phd-certifies-measures-november-3-2026-general-election-ballot"
            target="_blank"
            rel="noreferrer"
          >
            Read the certification <ExternalLink aria-hidden="true" />
          </a>
        </div>
        <ol>
          <li>
            <a
              href={electionResultSources.statementOfVote}
              target="_blank"
              rel="noreferrer"
            >
              California Secretary of State: Statement of Vote, November 3, 2026
            </a>
          </li>
          {californiaPropositions.map((proposition) => (
            <li key={proposition.number}>
              <a
                href={proposition.officialUrl}
                target="_blank"
                rel="noreferrer"
              >
                Proposition {proposition.number}: official summary, analysis,
                arguments and proposed law
              </a>
            </li>
          ))}
          <li>
            <a
              href="https://voterguide.sos.ca.gov/candidates/"
              target="_blank"
              rel="noreferrer"
            >
              California Secretary of State: statewide candidate statements
            </a>
          </li>
          <li>
            <a
              href="https://www.fppc.ca.gov/search-filings/top-10-contributors-list/"
              target="_blank"
              rel="noreferrer"
            >
              California Fair Political Practices Commission: top contributors
            </a>
          </li>
        </ol>
        <p className="proposition-reference-note">
          Looking for tax, health or workplace dates? Use the Journal’s{' '}
          <Link href="/california-deadlines">California deadlines tracker</Link>
          .
        </p>
      </section>

      <section className="proposition-newsletter" id="newsletter">
        <div className="shell proposition-newsletter-inner">
          <div>
            <p className="eyebrow">After the election</p>
            <h2>Follow what the measures change.</h2>
            <p>
              Join the free Journal briefing for sourced California reporting
              and no advertising trackers.
            </p>
          </div>
          <NewsletterForm placement="propositions" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
