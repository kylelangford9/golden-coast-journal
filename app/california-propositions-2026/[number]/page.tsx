import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { NewsletterForm } from '@/components/newsletter-form';
import { PropositionShare } from '@/components/proposition-share';
import { ReaderPulse } from '@/components/reader-pulse';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import {
  californiaPropositions,
  propositionGuideVerifiedAt,
} from '@/lib/california-propositions';
import {
  electionCertifiedAt,
  electionResultSources,
  propositionResults,
} from '@/lib/election-results-2026';
import { editorialAssetLabel, editorialAssets } from '@/lib/imagery';

const origin = process.env.SITE_URL || 'https://www.goldencoastjournal.com';
const propositionImage = editorialAssets.californiaStateCapitol;

type PropositionPageProps = {
  params: Promise<{ number: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return californiaPropositions.map((proposition) => ({
    number: proposition.number.toString(),
  }));
}

function findProposition(value: string) {
  if (!/^\d+$/.test(value)) return undefined;
  return californiaPropositions.find(
    (proposition) => proposition.number === Number(value),
  );
}

export async function generateMetadata({
  params,
}: PropositionPageProps): Promise<Metadata> {
  const { number } = await params;
  const proposition = findProposition(number);
  if (!proposition) return {};
  const path = `/california-propositions-2026/${proposition.number}`;
  const result = propositionResults[proposition.number];
  const outcome = result.passed ? 'Passed' : 'Failed';
  const title = `California Proposition ${proposition.number} 2026 ${outcome}; ${result.passed ? 'What It Does' : 'What It Would Have Done'}`;
  const description = `California Proposition ${proposition.number}, ${proposition.shortTitle.toLowerCase()}, ${outcome.toLowerCase()} with ${result.yesPercent.toFixed(1)}% voting yes. See the vote, ${result.passed ? 'what it does' : 'what it would have done'} and the state’s cost estimate.`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title,
      description,
      publishedTime: propositionGuideVerifiedAt,
      modifiedTime: electionCertifiedAt,
      authors: [`${origin}/authors/kyle-langford`],
      images: [
        {
          url: propositionImage.url,
          alt: propositionImage.alt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [propositionImage.url],
    },
  };
}

export default async function PropositionPage({
  params,
}: PropositionPageProps) {
  const { number } = await params;
  const proposition = findProposition(number);
  if (!proposition) return null;
  const result = propositionResults[proposition.number];
  const outcome = result.passed ? 'passed' : 'failed';
  const index = californiaPropositions.findIndex(
    (item) => item.number === proposition.number,
  );
  const previous = californiaPropositions[index - 1];
  const next = californiaPropositions[index + 1];
  const pageUrl = `${origin}/california-propositions-2026/${proposition.number}`;
  const structuredData = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: `California Proposition ${proposition.number} 2026 ${outcome}; ${result.passed ? 'what it does' : 'what it would have done'}`,
        description: proposition.summary,
        datePublished: propositionGuideVerifiedAt,
        dateModified: electionCertifiedAt,
        isAccessibleForFree: true,
        image: propositionImage.url,
        mainEntityOfPage: pageUrl,
        author: {
          '@type': 'Person',
          name: 'Kyle Langford',
          url: `${origin}/authors/kyle-langford`,
        },
        publisher: { '@id': `${origin}/#organization` },
        about: {
          '@type': 'Thing',
          name: `California Proposition ${proposition.number}`,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'California propositions 2026',
            item: `${origin}/california-propositions-2026`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: `Proposition ${proposition.number}`,
            item: pageUrl,
          },
        ],
      },
    ],
  }).replace(/</g, '\\u003c');

  return (
    <main className="propositions-page proposition-detail-page">
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />

      <article>
        <header className="shell proposition-detail-hero">
          <nav aria-label="Breadcrumb">
            <Link href="/california-propositions-2026">
              All 14 California propositions
            </Link>
            <span aria-hidden="true">/</span>
            <span>Proposition {proposition.number}</span>
          </nav>
          <p className="eyebrow">November 3, 2026 general election</p>
          <h1>
            Proposition {proposition.number} {outcome}: {proposition.shortTitle}
          </h1>
          <p className="proposition-result">
            <em
              className={`result-badge ${result.passed ? 'result-passed' : 'result-failed'}`}
            >
              {result.passed ? 'Passed' : 'Failed'}
            </em>
            <b>
              {result.yesPercent.toFixed(1)}% yes (
              {result.yesVotes.toLocaleString('en-US')})
            </b>
            <span>
              {result.noPercent.toFixed(1)}% no (
              {result.noVotes.toLocaleString('en-US')})
            </span>
          </p>
          <p className="proposition-detail-dek">{proposition.summary}</p>
          <div className="proposition-detail-byline">
            <span>
              By <Link href="/authors/kyle-langford">Kyle Langford</Link>
            </span>
            <time dateTime={electionCertifiedAt}>
              Results certified December 11, 2026
            </time>
          </div>
          <PropositionShare
            origin={origin}
            number={proposition.number}
            title={`California Proposition ${proposition.number} 2026 ${outcome}; ${result.passed ? 'what it does' : 'what it would have done'}`}
          />
        </header>

        <figure className="article-hero proposition-detail-image shell photo-frame ratio-hero">
          <Image
            src={propositionImage.url}
            alt={propositionImage.alt}
            fill
            preload
            sizes="(max-width: 1480px) 100vw, 1420px"
          />
          <figcaption>
            {editorialAssetLabel(propositionImage)} ·{' '}
            <a
              href={propositionImage.provenanceUrl}
              target="_blank"
              rel="noreferrer"
            >
              {propositionImage.credit}
            </a>
          </figcaption>
        </figure>

        <div className="shell proposition-detail-layout">
          <div className="proposition-detail-copy">
            <section aria-labelledby="bottom-line">
              <p className="eyebrow">Bottom line</p>
              <h2 id="bottom-line">
                What Proposition {proposition.number}{' '}
                {result.passed ? 'does' : 'would have done'}
              </h2>
              <p>{proposition.summary}</p>
              <p>
                The measure is a {proposition.measureType.toLowerCase()} placed
                on the ballot by {proposition.placedBy.toLowerCase()}. Its
                official title is “{proposition.officialTitle}.”
              </p>
            </section>

            <section
              className="proposition-vote-effects"
              aria-label="Vote effects"
            >
              <div>
                <p className="eyebrow">If voters said yes</p>
                <h2>What yes meant</h2>
                <p>{proposition.yesMeans}</p>
              </div>
              <div>
                <p className="eyebrow">If voters said no</p>
                <h2>What no meant</h2>
                <p>{proposition.noMeans}</p>
              </div>
            </section>

            <section aria-labelledby="fiscal-effect">
              <p className="eyebrow">State estimate</p>
              <h2 id="fiscal-effect">
                {result.passed
                  ? 'What it could cost'
                  : 'What it could have cost'}
              </h2>
              <p>{proposition.fiscalEffect}</p>
              <p>
                That is the fiscal effect summarized from the state voter guide.
                Estimates describe likely government effects; they are not a
                promise of an exact future result.
              </p>
            </section>

            <section aria-labelledby="official-record">
              <p className="eyebrow">Primary record</p>
              <h2 id="official-record">Read the complete state analysis</h2>
              <p>
                This explainer is a starting point. The Secretary of State’s
                guide carries the impartial analysis, fiscal estimate, arguments
                for and against the measure, rebuttals and proposed law. The{' '}
                <a
                  href={electionResultSources.statementOfVote}
                  target="_blank"
                  rel="noreferrer"
                >
                  Statement of Vote
                </a>{' '}
                carries the certified count.
              </p>
              <a
                href={proposition.officialUrl}
                data-growth-event="proposition_official_source_opened"
                data-growth-surface="proposition_detail_page"
                data-growth-role={proposition.number}
                target="_blank"
                rel="noreferrer"
                className="proposition-official-link"
              >
                Open the official Proposition {proposition.number} guide{' '}
                <ExternalLink aria-hidden="true" />
              </a>
            </section>
          </div>

          <aside
            className="proposition-detail-facts"
            aria-label="Measure facts"
          >
            <p className="eyebrow">Measure file</p>
            <dl>
              <div>
                <dt>Official title</dt>
                <dd>{proposition.officialTitle}</dd>
              </div>
              <div>
                <dt>Measure type</dt>
                <dd>{proposition.measureType}</dd>
              </div>
              <div>
                <dt>Placed on ballot by</dt>
                <dd>{proposition.placedBy}</dd>
              </div>
              <div>
                <dt>Issues</dt>
                <dd>{proposition.topics.join('; ')}</dd>
              </div>
            </dl>
            <p>
              Neutral service guide; no endorsement. Facts last checked against
              California’s official voter guide on September 14, 2026; results
              certified December 11, 2026.
            </p>
          </aside>
        </div>

        <nav
          className="shell proposition-detail-pagination"
          aria-label="Other propositions"
        >
          {previous ? (
            <Link href={`/california-propositions-2026/${previous.number}`}>
              <span>Previous measure</span>
              Proposition {previous.number}; {previous.shortTitle}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/california-propositions-2026/${next.number}`}>
              <span>Next measure</span>
              Proposition {next.number}; {next.shortTitle}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </article>

      <section className="shell proposition-pulse">
        <ReaderPulse pollId="coverage-priority-2026-09" compact />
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
