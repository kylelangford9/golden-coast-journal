import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';
import { CandidateGuide } from '@/components/candidate-guide';
import { NewsletterForm } from '@/components/newsletter-form';
import { ReaderPulse } from '@/components/reader-pulse';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import {
  electionCertifiedAt,
  electionResultSources,
} from '@/lib/election-results-2026';
import {
  californiaCandidateCount,
  californiaCandidateOffices,
} from '@/lib/california-candidates';

const origin = process.env.SITE_URL || 'https://www.goldencoastjournal.com';

export const metadata: Metadata = {
  title: 'California Candidates 2026; Who Won Each Statewide Race',
  description:
    'Certified results for all 24 statewide candidates in the November 2026 California election; see who won, by how much, and what each office does.',
  alternates: { canonical: '/california-candidates-2026' },
  openGraph: {
    type: 'website',
    url: '/california-candidates-2026',
    title: 'California Candidates 2026; Who Won Each Statewide Race',
    description:
      'Certified vote totals for governor and every statewide office in the November 2026 California election.',
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'California Candidates 2026; Who Won Each Statewide Race',
    description:
      'Who won each statewide office, by how much, and what the job controls.',
    images: ['/og.png'],
  },
};

export default function CaliforniaCandidatesPage() {
  const pageJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'California Candidates 2026; Who Won Each Statewide Race',
    url: `${origin}/california-candidates-2026`,
    dateModified: electionCertifiedAt,
    isPartOf: { '@id': `${origin}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: californiaCandidateCount,
      itemListElement: californiaCandidateOffices.flatMap((office) =>
        office.candidates.map((candidate, index) => ({
          '@type': 'ListItem',
          position:
            californiaCandidateOffices
              .slice(0, californiaCandidateOffices.indexOf(office))
              .reduce((total, item) => total + item.candidates.length, 0) +
            index +
            1,
          name: `${candidate.name}; ${office.name}`,
          url: `${origin}/california-candidates-2026#${office.id}`,
        })),
      ),
    },
  }).replace(/</g, '\\u003c');

  return (
    <main className="candidates-page">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: pageJson }}
      />

      <header className="shell candidates-hero">
        <p className="eyebrow">November 3, 2026 general election</p>
        <h1>Who won California’s statewide offices.</h1>
        <p>
          Certified votes for every statewide candidate, with what each office
          controls. The Journal does not endorse candidates on this page.
        </p>
        <div className="candidates-meta">
          <span>Certified December 11, 2026</span>
          <span>{californiaCandidateCount} candidates</span>
          <span>{californiaCandidateOffices.length} office sections</span>
        </div>
      </header>

      <div className="shell candidates-body">
        <CandidateGuide offices={californiaCandidateOffices} />
      </div>

      <section className="candidate-method">
        <div className="shell candidate-method-grid">
          <div>
            <p className="eyebrow">Where this comes from</p>
            <h2>Certified votes here; campaign claims stay at the source.</h2>
          </div>
          <div>
            <p>
              Vote totals and percentages are the Secretary of State’s, with
              every precinct reporting. Names, party labels and office duties
              follow the official voter guide.
            </p>
            <p>
              The statements themselves come from the candidates. The state says
              they are voluntarily submitted, candidate-paid and not checked for
              accuracy by an official agency; the Journal links to them without
              republishing the campaign copy as verified fact.
            </p>
            <p>
              Congressional, legislative, judicial and local contests are not
              listed here. The Statement of Vote and each county elections
              office hold those results.
            </p>
          </div>
        </div>
      </section>

      <section className="shell candidate-pulse">
        <ReaderPulse pollId="coverage-priority-2026-09" />
      </section>

      <section
        className="shell candidate-references"
        aria-labelledby="candidate-references-title"
      >
        <p className="eyebrow">Primary record</p>
        <h2 id="candidate-references-title">Sources and references</h2>
        <div className="candidate-reference-intro">
          <p>
            The official guide separates statewide candidate statements by
            office. Board of Equalization candidates are further divided among
            four districts.
          </p>
          <a
            href="https://voterguide.sos.ca.gov/candidates/"
            target="_blank"
            rel="noreferrer"
          >
            Open the official candidate index{' '}
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
        <ol>
          {californiaCandidateOffices.map((office) => (
            <li key={office.id}>
              <a href={office.officialUrl} target="_blank" rel="noreferrer">
                California Secretary of State: {office.name} candidate page
              </a>
            </li>
          ))}
          <li>
            <a
              href={electionResultSources.statementOfVote}
              target="_blank"
              rel="noreferrer"
            >
              California Secretary of State: Statement of Vote, November 3,
              2026
            </a>
          </li>
          <li>
            <a
              href="https://www.sos.ca.gov/elections/voting-resources/county-elections-offices"
              target="_blank"
              rel="noreferrer"
            >
              California Secretary of State: county elections offices
            </a>
          </li>
        </ol>
      </section>

      <section className="candidate-newsletter" id="newsletter">
        <div className="shell candidate-newsletter-inner">
          <div>
            <p className="eyebrow">After the election</p>
            <h2>Follow what the winners do next.</h2>
            <p>
              Join the free Journal briefing for sourced California reporting
              and no advertising trackers.
            </p>
          </div>
          <NewsletterForm placement="candidates" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
