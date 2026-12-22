'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Search,
} from 'lucide-react';
import { track } from '@vercel/analytics/react';
import { Button } from '@/components/ui/button';
import { CandidateGuideLink } from '@/components/candidate-guide-link';
import { Input } from '@/components/ui/input';
import type {
  CaliforniaProposition,
  PropositionTopic,
} from '@/lib/california-propositions';
import { propositionTopics } from '@/lib/california-propositions';
import { propositionResults } from '@/lib/election-results-2026';
import { trackPortfolioGrowth } from '@/lib/growth-client';

function record(
  eventName: string,
  analyticsName: string,
  metadata: Record<string, string | number> = {},
) {
  const detail = { surface: 'california_propositions_2026', ...metadata };
  track(analyticsName, detail);
  trackPortfolioGrowth(eventName, detail);
}

function recordOnce(
  eventName: string,
  analyticsName: string,
  metadata: Record<string, string | number> = {},
) {
  const key = `gcj_${eventName}_california_propositions_2026`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // The guide still works when browser storage is unavailable.
  }
  record(eventName, analyticsName, metadata);
}

export function PropositionGuide({
  propositions,
}: {
  propositions: CaliforniaProposition[];
}) {
  const [topic, setTopic] = useState<'All' | PropositionTopic>('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  useEffect(() => {
    recordOnce('proposition_guide_opened', 'Proposition Guide Opened');
  }, []);

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return propositions.filter((proposition) => {
      const matchesTopic =
        topic === 'All' || proposition.topics.includes(topic);
      if (!matchesTopic) return false;
      if (!normalized) return true;
      return [
        `proposition ${proposition.number}`,
        `prop ${proposition.number}`,
        proposition.shortTitle,
        proposition.officialTitle,
        proposition.summary,
        proposition.topics.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalized);
    });
  }, [propositions, query, topic]);

  function selectTopic(value: 'All' | PropositionTopic) {
    setTopic(value);
    record('proposition_filter_selected', 'Proposition Filter Selected', {
      topic: value.toLowerCase(),
    });
  }

  function toggleExpanded(number: number) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(number)) next.delete(number);
      else {
        next.add(number);
        record('proposition_detail_opened', 'Proposition Detail Opened', {
          proposition_number: number,
        });
      }
      return next;
    });
  }

  function recordOfficialSource(number: number) {
    record(
      'proposition_official_source_opened',
      'Proposition Official Source Opened',
      { proposition_number: number },
    );
  }

  return (
    <section
      className="proposition-guide"
      aria-labelledby="proposition-guide-title"
    >
      <div className="proposition-guide-controls">
        <label htmlFor="proposition-search">
          <span className="visually-hidden">Search propositions</span>
          <Search aria-hidden="true" />
          <Input
            id="proposition-search"
            type="search"
            value={query}
            placeholder="Search by number or issue"
            onFocus={() =>
              recordOnce(
                'proposition_search_started',
                'Proposition Search Started',
              )
            }
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div
          className="proposition-topic-filter"
          aria-label="Filter propositions by issue"
        >
          {propositionTopics.map((item) => (
            <Button
              key={item}
              type="button"
              variant="outline"
              aria-pressed={topic === item}
              onClick={() => selectTopic(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="proposition-guide-results">
        <div>
          <h2 id="proposition-guide-title">
            How California voted on each measure
          </h2>
          <p aria-live="polite">
            Showing {visible.length} of {propositions.length} statewide
            measures.
          </p>
        </div>
        <div className="proposition-guide-links">
          <CandidateGuideLink placement="propositions">
            Statewide winners
          </CandidateGuideLink>
          <a
            href="https://www.fppc.ca.gov/search-filings/top-10-contributors-list/"
            target="_blank"
            rel="noreferrer"
            onClick={() =>
              record(
                'proposition_election_resource_opened',
                'Election Resource Opened',
                {
                  resource: 'top_contributors',
                },
              )
            }
          >
            Top contributors <ExternalLink aria-hidden="true" />
          </a>
          <Link href="/california-election-2026">All results</Link>
        </div>
      </div>

      {visible.length ? (
        <ol className="proposition-list">
          {visible.map((proposition) => {
            const isExpanded = expanded.has(proposition.number);
            const result = propositionResults[proposition.number];
            const panelId = `proposition-${proposition.number}-details`;
            return (
              <li
                id={`proposition-${proposition.number}`}
                key={proposition.number}
              >
                <div className="proposition-number" aria-hidden="true">
                  <span>Prop</span>
                  <strong>{proposition.number}</strong>
                </div>
                <div className="proposition-card-copy">
                  <p className="eyebrow">
                    {proposition.topics.join('; ')}; {proposition.placedBy}
                  </p>
                  <h3>{proposition.shortTitle}</h3>
                  <p className="proposition-result">
                    <em
                      className={`result-badge ${result.passed ? 'result-passed' : 'result-failed'}`}
                    >
                      {result.passed ? 'Passed' : 'Failed'}
                    </em>
                    <b>{result.yesPercent.toFixed(1)}% yes</b>
                    <span>{result.noPercent.toFixed(1)}% no</span>
                  </p>
                  <p>{proposition.summary}</p>
                  <p className="proposition-official-title">
                    Official title: {proposition.officialTitle}.{' '}
                    {proposition.measureType}.
                  </p>
                  <div className="proposition-card-actions">
                    <Button
                      type="button"
                      variant="outline"
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      onClick={() => toggleExpanded(proposition.number)}
                    >
                      {isExpanded ? 'Hide details' : 'What yes and no meant'}
                      <ChevronDown aria-hidden="true" />
                    </Button>
                    <a
                      href={proposition.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => recordOfficialSource(proposition.number)}
                    >
                      Official voter guide <ExternalLink aria-hidden="true" />
                    </a>
                    <Link
                      href={`/california-propositions-2026/${proposition.number}`}
                      data-growth-event="proposition_detail_opened"
                      data-growth-surface="proposition_guide"
                      data-growth-role={proposition.number}
                    >
                      Full Journal explainer
                    </Link>
                  </div>
                  {isExpanded && (
                    <div className="proposition-consequences" id={panelId}>
                      <div>
                        <span>Yes meant</span>
                        <p>{proposition.yesMeans}</p>
                      </div>
                      <div>
                        <span>No meant</span>
                        <p>{proposition.noMeans}</p>
                      </div>
                      <div>
                        <span>Fiscal effect</span>
                        <p>{proposition.fiscalEffect}</p>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="proposition-empty">
          <strong>No propositions match that search.</strong>
          <p>
            Try a proposition number, housing, taxes, elections, health or
            environment.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setQuery('');
              setTopic('All');
            }}
          >
            Show all propositions
          </Button>
        </div>
      )}

      <div className="proposition-guide-cta">
        <p>
          Vote totals are the Secretary of State’s certified count. A measure’s
          text and later court rulings can set when it takes effect.
        </p>
        <a
          href="#newsletter"
          onClick={() =>
            recordOnce(
              'proposition_newsletter_selected',
              'Proposition Newsletter Selected',
            )
          }
        >
          Get the Journal briefing
        </a>
      </div>
    </section>
  );
}
