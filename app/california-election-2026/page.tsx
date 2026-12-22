import type { Metadata } from 'next';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { ElectionHub } from '@/components/election-hub';
import { NewsletterForm } from '@/components/newsletter-form';
import { ReaderPulse } from '@/components/reader-pulse';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { californiaCandidateOffices } from '@/lib/california-candidates';
import { californiaPropositions } from '@/lib/california-propositions';
import {
  candidateResults,
  electionCertifiedAt,
  electionResultSources,
  electionTurnout,
  houseSeatsWon,
  propositionResults,
  propositionsPassed,
} from '@/lib/election-results-2026';

const origin = process.env.SITE_URL || 'https://www.goldencoastjournal.com';
const title = 'California Election 2026 Results; Governor, Props and House';
const description =
  'Certified results of the November 3, 2026 California election: governor and statewide offices, all 14 propositions, U.S. House seats and turnout.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/california-election-2026' },
  openGraph: {
    type: 'website',
    url: '/california-election-2026',
    title,
    description,
    images: ['/og.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og.png'],
  },
};

/** Each contest's winner; the Board of Equalization fills four seats. */
const winners = californiaCandidateOffices.flatMap((office) =>
  office.candidates
    .filter((candidate) => candidateResults[candidate.name].won)
    .map((candidate) => ({
      ...candidate,
      officeId: office.id,
      office: candidate.district
        ? `${office.name}, District ${candidate.district}`
        : office.name,
      percent: candidateResults[candidate.name].percent,
    })),
);

export default function CaliforniaElectionPage() {
  const pageJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: title,
    url: `${origin}/california-election-2026`,
    dateModified: electionCertifiedAt,
    isPartOf: { '@id': `${origin}/#organization` },
    about: {
      '@type': 'Event',
      name: 'California General Election',
      startDate: '2026-11-03',
      endDate: '2026-11-03',
      location: {
        '@type': 'AdministrativeArea',
        name: 'California',
      },
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: winners.length,
      itemListElement: winners.map((winner, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `${winner.office}: ${winner.name}`,
      })),
    },
  }).replace(/</g, '\\u003c');

  return (
    <main className="election-page">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: pageJson }}
      />

      <header className="shell election-hero">
        <div className="election-hero-copy">
          <p className="eyebrow">California General Election; November 3, 2026</p>
          <h1>What California decided.</h1>
          <p>
            Xavier Becerra won the governor’s race. Voters passed{' '}
            {propositionsPassed} of {californiaPropositions.length} statewide
            measures, and Democrats won {houseSeatsWon.democratic} of{' '}
            {houseSeatsWon.democratic + houseSeatsWon.republican} U.S. House
            seats.
          </p>
        </div>
        <dl className="election-hero-facts">
          <div>
            <dt>{(electionTurnout.ballots / 1_000_000).toFixed(1)}M</dt>
            <dd>
              Californians voted; {electionTurnout.registeredPercent}% of
              registered voters
            </dd>
          </div>
          <div>
            <dt>
              {propositionsPassed} of {californiaPropositions.length}
            </dt>
            <dd>statewide propositions passed</dd>
          </div>
          <div>
            <dt>
              {houseSeatsWon.democratic} to {houseSeatsWon.republican}
            </dt>
            <dd>U.S. House seats, Democrats to Republicans</dd>
          </div>
        </dl>
        <p className="election-verification">
          Certified by the California Secretary of State on December 11, 2026.
        </p>
      </header>

      <div className="shell election-body">
        <section aria-labelledby="statewide-winners-title">
          <div className="election-section-heading">
            <div>
              <p className="eyebrow">Statewide offices</p>
              <h2 id="statewide-winners-title">Who won.</h2>
            </div>
            <p>
              Share of the vote in the certified count. Open an office to see
              both candidates and what the job controls.
            </p>
          </div>
          <ul className="result-table">
            {winners.map((winner) => (
              <li key={winner.name}>
                <Link href={`/california-candidates-2026#${winner.officeId}`}>
                  <span>{winner.office}</span>
                  <strong>{winner.name}</strong>
                  <small>{winner.party}</small>
                  <b>{winner.percent.toFixed(1)}%</b>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="election-measures"
          aria-labelledby="measure-results-title"
        >
          <div className="election-section-heading">
            <div>
              <p className="eyebrow">Statewide measures</p>
              <h2 id="measure-results-title">What passed and what failed.</h2>
            </div>
            <p>
              Each measure needed more yes votes than no votes. A measure’s own
              text and later court rulings can set when it takes effect.
            </p>
          </div>
          <ul className="result-table">
            {californiaPropositions.map((proposition) => {
              const result = propositionResults[proposition.number];
              return (
                <li key={proposition.number}>
                  <Link
                    href={`/california-propositions-2026/${proposition.number}`}
                  >
                    <span>Proposition {proposition.number}</span>
                    <strong>{proposition.shortTitle}</strong>
                    <small
                      className={
                        result.passed ? 'result-passed' : 'result-failed'
                      }
                    >
                      {result.passed ? 'Passed' : 'Failed'}
                    </small>
                    <b>{result.yesPercent.toFixed(1)}% yes</b>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <ElectionHub />
      </div>

      <section className="election-method">
        <div className="shell election-method-grid">
          <div>
            <p className="eyebrow">Where these numbers come from</p>
            <h2>The state’s certified count.</h2>
          </div>
          <div>
            <p>
              Every figure on this page is the Secretary of State’s, with all
              precincts reporting. The Journal did not project or call any race.
            </p>
            <p>
              Legislative, judicial, county and city contests are certified by
              each county elections office, and the full statewide record is in
              the Statement of Vote linked below.
            </p>
          </div>
        </div>
      </section>

      <section className="shell election-reader-pulse">
        <ReaderPulse pollId="coverage-priority-2026-09" />
      </section>

      <section className="shell election-references" aria-labelledby="election-references-title">
        <p className="eyebrow">Primary record</p>
        <h2 id="election-references-title">Sources and references</h2>
        <ol>
          <li>
            <a href={electionResultSources.certification} target="_blank" rel="noreferrer">
              California Secretary of State; certification of the results{' '}
              <ExternalLink aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={electionResultSources.statementOfVote} target="_blank" rel="noreferrer">
              California Secretary of State; Statement of Vote{' '}
              <ExternalLink aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href="https://voterguide.sos.ca.gov/" target="_blank" rel="noreferrer">
              California Secretary of State; Official Voter Information Guide{' '}
              <ExternalLink aria-hidden="true" />
            </a>
          </li>
        </ol>
      </section>

      <section className="election-newsletter" id="newsletter">
        <div className="shell election-newsletter-inner">
          <div>
            <p className="eyebrow">After the election</p>
            <h2>Follow what the winners do next.</h2>
            <p>
              Join the free Journal briefing for sourced California reporting
              and no advertising trackers.
            </p>
          </div>
          <NewsletterForm placement="election-hub" />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
