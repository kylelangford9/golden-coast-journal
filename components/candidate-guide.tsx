'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  Search,
} from 'lucide-react';
import { track } from '@vercel/analytics/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  candidateCategories,
  type CaliforniaCandidateOffice,
  type CandidateCategory,
} from '@/lib/california-candidates';
import { candidateResults } from '@/lib/election-results-2026';
import { trackPortfolioGrowth } from '@/lib/growth-client';

function record(
  eventName: string,
  analyticsName: string,
  metadata: Record<string, string | number> = {},
) {
  const detail = { surface: 'california_candidates_2026', ...metadata };
  track(analyticsName, detail);
  trackPortfolioGrowth(eventName, detail);
}

function recordOnce(
  eventName: string,
  analyticsName: string,
  metadata: Record<string, string | number> = {},
) {
  const key = `gcj_${eventName}_california_candidates_2026`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, '1');
  } catch {
    // The guide still works when browser storage is unavailable.
  }
  record(eventName, analyticsName, metadata);
}

export function CandidateGuide({
  offices,
}: {
  offices: CaliforniaCandidateOffice[];
}) {
  const [category, setCategory] = useState<'All' | CandidateCategory>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    recordOnce('candidate_guide_opened', 'Candidate Guide Opened');
  }, []);

  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return offices.flatMap((office) => {
      if (category !== 'All' && office.category !== category) return [];
      const officeMatches = [
        office.name,
        office.category,
        office.responsibility,
      ]
        .join(' ')
        .toLowerCase()
        .includes(normalized);
      const candidates = normalized
        ? office.candidates.filter((candidate) =>
            [candidate.name, candidate.party, candidate.district || '']
              .join(' ')
              .toLowerCase()
              .includes(normalized),
          )
        : office.candidates;
      if (!normalized || officeMatches || candidates.length) {
        return [
          {
            office,
            candidates: officeMatches ? office.candidates : candidates,
          },
        ];
      }
      return [];
    });
  }, [category, offices, query]);

  const visibleCandidates = visible.reduce(
    (total, result) => total + result.candidates.length,
    0,
  );

  function selectCategory(value: 'All' | CandidateCategory) {
    setCategory(value);
    record(
      'candidate_office_filter_selected',
      'Candidate Office Filter Selected',
      {
        category: value.toLowerCase(),
      },
    );
  }

  function recordOfficialSource(officeId: string) {
    record(
      'candidate_official_source_opened',
      'Candidate Official Source Opened',
      { office: officeId },
    );
  }

  return (
    <section
      className="candidate-guide"
      aria-labelledby="candidate-guide-title"
    >
      <div className="candidate-guide-controls">
        <label htmlFor="candidate-search">
          <span className="visually-hidden">Search candidates and offices</span>
          <Search aria-hidden="true" />
          <Input
            id="candidate-search"
            type="search"
            value={query}
            placeholder="Search a candidate or office"
            onFocus={() =>
              recordOnce('candidate_search_started', 'Candidate Search Started')
            }
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div
          className="candidate-category-filter"
          aria-label="Filter candidate offices"
        >
          {candidateCategories.map((item) => (
            <Button
              key={item}
              type="button"
              variant="outline"
              aria-pressed={category === item}
              onClick={() => selectCategory(item)}
            >
              {item}
            </Button>
          ))}
        </div>
      </div>

      <div className="candidate-guide-results">
        <div>
          <h2 id="candidate-guide-title">
            Statewide results, office by office
          </h2>
          <p aria-live="polite">
            Showing {visibleCandidates} candidates across {visible.length}{' '}
            {visible.length === 1 ? 'office' : 'offices'}.
          </p>
        </div>
      </div>

      {visible.length ? (
        <div className="candidate-office-list">
          {visible.map(({ office, candidates }) => {
            return (
              <article
                id={office.id}
                className="candidate-office"
                key={office.id}
              >
                <div className="candidate-office-heading">
                  <div>
                    <p className="eyebrow">
                      {office.category}; {office.jurisdiction}
                    </p>
                    <h3>{office.name}</h3>
                    <p>{office.responsibility}</p>
                  </div>
                </div>
                <ul className="candidate-name-list">
                  {candidates.map((candidate) => {
                    const result = candidateResults[candidate.name];
                    return (
                      <li
                        key={`${office.id}-${candidate.name}`}
                        className={result.won ? 'candidate-won' : undefined}
                      >
                        <div>
                          <strong>{candidate.name}</strong>
                          <span>
                            {candidate.district
                              ? `District ${candidate.district}; `
                              : ''}
                            {candidate.party}
                          </span>
                          {result.won ? (
                            <em className="result-badge result-passed">
                              Elected
                            </em>
                          ) : null}
                        </div>
                        <div className="candidate-votes">
                          <b>{result.percent.toFixed(1)}%</b>
                          <span>
                            {result.votes.toLocaleString('en-US')} votes
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="candidate-office-actions">
                  <a
                    href={office.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => recordOfficialSource(office.id)}
                  >
                    Campaign statements in the state voter guide{' '}
                    <ExternalLink aria-hidden="true" />
                  </a>
                  {office.id === 'board-of-equalization' && (
                    <a
                      href="https://voterguide.sos.ca.gov/voter-info/boe-districts.htm"
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => recordOfficialSource(office.id)}
                    >
                      Check the official district map{' '}
                      <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="candidate-empty">
          <strong>No candidates or offices match that search.</strong>
          <p>
            Try governor, insurance, education, a candidate name or a party.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
          >
            Show every office
          </Button>
        </div>
      )}

      <div className="candidate-guide-cta">
        <p>
          Vote totals are the Secretary of State’s certified count. Candidate
          statements are supplied by candidates and are not checked for
          accuracy by the state.
        </p>
        <a
          href="#newsletter"
          onClick={() =>
            recordOnce(
              'candidate_newsletter_selected',
              'Candidate Newsletter Selected',
            )
          }
        >
          Get the Journal briefing
        </a>
      </div>

      <nav
        className="candidate-related-guides"
        aria-label="Related election guides"
      >
        <Link
          href="/california-propositions-2026"
          onClick={() =>
            record(
              'candidate_proposition_guide_selected',
              'Candidate Proposition Guide Selected',
            )
          }
        >
          See all 14 proposition results
        </Link>
        <Link
          href="/california-deadlines"
          onClick={() =>
            record(
              'candidate_deadline_guide_selected',
              'Candidate Deadline Guide Selected',
            )
          }
        >
          Check the dates ahead
        </Link>
      </nav>
    </section>
  );
}
