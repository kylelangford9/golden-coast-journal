import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  buildCaliforniaDeadlineCalendar,
  californiaDeadlines,
  splitDeadlines,
} from '../lib/california-deadlines.ts';
import { californiaCandidateOffices } from '../lib/california-candidates.ts';
import { californiaPropositions } from '../lib/california-propositions.ts';
import {
  candidateResults,
  houseResults,
  houseSeatsWon,
  propositionResults,
} from '../lib/election-results-2026.ts';
import { excerptAround } from '../lib/text.ts';

const source = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

// --- Certified results line up with the guides they are shown in ----------

const close = (a, b) => Math.abs(a - b) <= 0.051;

const contests = californiaCandidateOffices.flatMap((office) => {
  const districts = [...new Set(office.candidates.map((c) => c.district))];
  return districts.map((district) =>
    office.candidates.filter((c) => c.district === district),
  );
});
assert.equal(contests.length, 12);
for (const people of contests) {
  const results = people.map((person) => {
    assert.ok(candidateResults[person.name], `no result for ${person.name}`);
    return candidateResults[person.name];
  });
  const total = results.reduce((sum, result) => sum + result.votes, 0);
  const most = Math.max(...results.map((result) => result.votes));
  assert.equal(results.filter((result) => result.won).length, 1);
  for (const result of results) {
    assert.equal(result.won, result.votes === most);
    assert.ok(close(result.percent, (100 * result.votes) / total));
  }
}

assert.equal(Object.keys(propositionResults).length, 14);
for (const { number } of californiaPropositions) {
  const result = propositionResults[number];
  assert.equal(result.passed, result.yesVotes > result.noVotes);
  assert.ok(
    close(
      result.yesPercent,
      (100 * result.yesVotes) / (result.yesVotes + result.noVotes),
    ),
  );
}

assert.equal(Object.keys(houseResults).length, 52);
assert.deepEqual(houseSeatsWon, { democratic: 48, republican: 4 });

assert.equal(houseResults[4].winner, 'Eric Jones');
assert.match(source('lib/races.ts'), /row\.election_id === ELECTION_2026/);

// --- The archive is searched and listed whole, not its newest 50 ----------

const repository = source('lib/repository.ts');
assert.match(source('app/search/page.tsx'), /searchPublished\(/);
assert.match(
  source('app/section/[section]/page.tsx'),
  /listPublishedInSection\(/,
);
assert.match(source('app/sitemap.ts'), /listPublishedIndex\(\)/);
assert.doesNotMatch(source('lib/people.ts'), /listPublished\(500\)/);
assert.match(repository, /if \(page\.length < ARCHIVE_PAGE\) return rows/);
assert.match(repository, /neq\('status', 'rejected'\)/);
assert.match(repository, /seeding \?\?= seedOnce\(\)/);

const migration = source(
  'supabase/migrations/20261222190000_gcj_search_articles.sql',
);
assert.match(migration, /security invoker/);
assert.match(migration, /set search_path = ''/);
assert.match(migration, /a\.status = 'published'/);
assert.match(migration, /from public, authenticated;/);

// --- Deadlines: what is ahead first, and only that in the calendar --------

const { upcoming, passed } = splitDeadlines(californiaDeadlines, '2026-12-22');
assert.equal(upcoming.length + passed.length, californiaDeadlines.length);
assert.equal(upcoming[0].date, '2026-12-31');
assert.equal(passed[0].date, '2026-12-11');
assert.ok(
  upcoming.every((item, index) => !index || upcoming[index - 1].date <= item.date),
  'dates ahead run soonest first',
);
assert.ok(
  splitDeadlines(californiaDeadlines, '2026-11-03').upcoming.some(
    (item) => item.id === 'ballot-drop-off-opens-2026',
  ),
  'a range is ahead until its last day is over',
);
const calendar = buildCaliforniaDeadlineCalendar('2026-12-22');
assert.equal((calendar.match(/BEGIN:VEVENT/g) || []).length, upcoming.length);
assert.doesNotMatch(calendar, /DTSTART;VALUE=DATE:202611/);

// --- An abbreviation does not end a sentence ------------------------------

const excerpt = (text, name) =>
  excerptAround(text, text.indexOf(name), text.indexOf(name) + name.length)
    .text;
assert.equal(
  excerpt(
    'The board met. On Dec. 11 Sen. Alex Padilla spoke to U.S. officials in L.A. about Prop. rules. It adjourned.',
    'Alex Padilla',
  ).startsWith('On Dec. 11 Sen. Alex Padilla'),
  true,
);
assert.equal(
  excerpt('He won in 2026. Rob Bonta filed suit. It is pending.', 'Rob Bonta'),
  'Rob Bonta filed suit.',
);

console.log('PASS archive, certified results, deadlines and excerpts');
