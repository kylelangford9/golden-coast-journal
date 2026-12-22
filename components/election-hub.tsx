'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  FileText,
  Users,
} from 'lucide-react';
import { track } from '@vercel/analytics/react';
import { trackPortfolioGrowth } from '@/lib/growth-client';

const electionPaths = [
  {
    id: 'statewide_candidates',
    eyebrow: 'Statewide offices',
    title: 'See every race',
    description:
      'Both candidates for each of nine offices, their votes, and what the job controls.',
    href: '/california-candidates-2026',
    action: 'Open the race results',
    icon: Users,
  },
  {
    id: 'statewide_propositions',
    eyebrow: 'Statewide measures',
    title: 'Understand all 14 propositions',
    description:
      'What each measure does, how it fared, and what the state expects it to cost.',
    href: '/california-propositions-2026',
    action: 'Open the measure results',
    icon: FileText,
  },
  {
    id: 'election_deadlines',
    eyebrow: 'Dates and actions',
    title: 'Plan the dates ahead',
    description:
      'Tax, health coverage and workplace dates for early 2027, each tied to its agency.',
    href: '/california-deadlines',
    action: 'Open the deadline tracker',
    icon: CalendarDays,
  },
] as const;

const officialSources = [
  {
    id: 'official_voter_guide',
    label: 'Official California voter guide',
    href: 'https://voterguide.sos.ca.gov/',
  },
  {
    id: 'my_voter_status',
    label: 'Check My Voter Status',
    href: 'https://voterstatus.sos.ca.gov/',
  },
  {
    id: 'county_election_offices',
    label: 'Find a county elections office',
    href: 'https://www.sos.ca.gov/elections/voting-resources/county-elections-offices',
  },
] as const;

function record(
  eventName:
    | 'election_hub_opened'
    | 'election_hub_path_selected'
    | 'election_hub_official_source_opened',
  metadata: Record<string, string>,
) {
  const analyticsNames = {
    election_hub_opened: 'Election Hub Opened',
    election_hub_path_selected: 'Election Hub Path Selected',
    election_hub_official_source_opened: 'Election Hub Official Source Opened',
  } as const;
  track(analyticsNames[eventName], metadata);
  trackPortfolioGrowth(eventName, metadata);
}

export function ElectionHub() {
  useEffect(() => {
    const key = 'gcj_election_hub_opened_2026';
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // Continue with one in-memory mount event when storage is unavailable.
    }
    record('election_hub_opened', { surface: 'california_election_2026' });
  }, []);

  function selectPath(id: string) {
    record('election_hub_path_selected', {
      surface: 'california_election_2026',
      destination: id,
    });
  }

  return (
    <>
      <section
        className="election-paths"
        aria-labelledby="election-paths-title"
      >
        <div className="election-section-heading">
          <div>
            <p className="eyebrow">Go deeper</p>
            <h2 id="election-paths-title">The detail behind the count.</h2>
          </div>
        </div>
        <div className="election-path-grid">
          {electionPaths.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                className="election-path-card"
                href={item.href}
                onClick={() => selectPath(item.id)}
              >
                <div className="election-path-number">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <Icon aria-hidden="true" />
                </div>
                <p className="eyebrow">{item.eyebrow}</p>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <strong>
                  {item.action} <ArrowRight aria-hidden="true" />
                </strong>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="election-source-strip" aria-label="Official election sources">
        <div>
          <CheckCircle2 aria-hidden="true" />
          <p>
            <strong>Voter services.</strong> These links open official California
            election systems.
          </p>
        </div>
        <nav aria-label="Official California election resources">
          {officialSources.map((source) => (
            <a
              key={source.id}
              href={source.href}
              target="_blank"
              rel="noreferrer"
              onClick={() =>
                record('election_hub_official_source_opened', {
                  surface: 'california_election_2026',
                  destination: source.id,
                })
              }
            >
              {source.label} <ExternalLink aria-hidden="true" />
            </a>
          ))}
        </nav>
      </section>
    </>
  );
}

export function ElectionHubLink({
  placement,
  className,
  children = 'Open the election results',
}: {
  placement: 'homepage';
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href="/california-election-2026"
      className={className}
      onClick={() =>
        record('election_hub_path_selected', {
          surface: placement,
          destination: 'california_election_2026',
        })
      }
    >
      {children} <ArrowRight aria-hidden="true" />
    </Link>
  );
}
