import { electionCertifiedAt, houseResults } from '@/lib/election-results-2026';
import { getSupabase, unwrap } from '@/lib/supabase-server';

/**
 * California congressional races, read from the California Votes tables that
 * this project already shares.
 *
 * Colour follows the called winner once a race has one, and the current
 * holder's party before that. There is no forecast or rating column in this
 * data, so nothing here projects a result; when `calledAt` is set the race is
 * settled and stops moving.
 */
export type RaceCandidate = {
  name: string;
  party: string | null;
  photoUrl: string | null;
  isIncumbent: boolean;
  /** Won the seat in the certified result. */
  isWinner: boolean;
};

export type CongressionalRace = {
  district: number;
  incumbentParty: string | null;
  winnerParty: string | null;
  calledAt: string | null;
  candidates: RaceCandidate[];
};

type Row = {
  election_id: string;
  district_number: number | null;
  winner_candidate_id: string | null;
  called_at: string | null;
  race_candidates: {
    candidates: {
      id: string;
      name: string;
      party: string | null;
      photo_url: string | null;
      is_incumbent: boolean | null;
    } | null;
  }[];
};

/** "Nanette Diaz Barragán" and the ballot's "Barragan" are one person. */
export function surnameKey(name: string) {
  const plain = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();
  return plain.trim().split(/\s+/).at(-1) || plain;
}

/** The November 3, 2026 general election in the shared tables. */
const ELECTION_2026 = 'c5441297-fb99-451a-ba2d-73120ceac27b';

/**
 * Who was on the November ballot where the shared tables, which belong to
 * another project and are only read here, still list an earlier field. In
 * District 4 two Democrats advanced; the tables hold a Republican who did not.
 */
const BALLOT_2026: Record<number, string[]> = {
  4: ['Eric Jones', 'Mike Thompson'],
};

const CACHE_MS = 5 * 60_000;
let cached: { races: CongressionalRace[]; loadedAt: number } | null = null;

export async function getCongressionalRaces(): Promise<CongressionalRace[]> {
  if (cached && Date.now() - cached.loadedAt < CACHE_MS) return cached.races;

  let rows: Row[] = [];
  try {
    rows =
      (unwrap(
        await getSupabase()
          .from('races')
          .select(
            'election_id,district_number,winner_candidate_id,called_at,race_candidates(candidates(id,name,party,photo_url,is_incumbent))',
          )
          .eq('district_type', 'Congressional'),
        'Unable to load races',
      ) as Row[] | null) || [];
  } catch {
    return [];
  }

  const races = rows
    .filter((row) => row.district_number != null)
    .map((row) => {
      const listed = row.race_candidates
        .map((entry) => entry.candidates)
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
      // The shared tables carry no winners for 2026, so the certified result
      // fills in, for that election's races only.
      const certified =
        row.election_id === ELECTION_2026
          ? houseResults[row.district_number as number]
          : undefined;
      const ballot = certified && BALLOT_2026[row.district_number as number];
      const people = ballot
        ? ballot.map(
            (name) =>
              listed.find((person) => person.name === name) || {
                id: name,
                name,
                party: certified.winner === name ? certified.party : null,
                photo_url: null,
                is_incumbent: false,
              },
          )
        : listed;
      const certifiedWinner = certified
        ? people.find(
            (person) => surnameKey(person.name) === surnameKey(certified.winner),
          )
        : undefined;
      const winner = row.winner_candidate_id
        ? people.find((person) => person.id === row.winner_candidate_id)
        : certifiedWinner;
      return {
        district: row.district_number as number,
        incumbentParty: people.find((p) => p.is_incumbent)?.party || null,
        winnerParty: winner?.party || null,
        calledAt:
          row.called_at || (certifiedWinner ? electionCertifiedAt : null),
        candidates: people
          .map((person) => ({
            name: person.name,
            party: person.party,
            photoUrl: person.photo_url,
            isIncumbent: Boolean(person.is_incumbent),
            isWinner: person.id === winner?.id,
          }))
          // Incumbent first, so a matchup reads holder against challenger.
          .sort((a, b) => Number(b.isIncumbent) - Number(a.isIncumbent)),
      };
    })
    .sort((a, b) => a.district - b.district);

  cached = { races, loadedAt: Date.now() };
  return races;
}

export type PartySide = 'D' | 'R' | 'O';

/** The side a district is shown as: the winner once called, else the holder. */
export function sideOf(race: CongressionalRace): PartySide | null {
  const party = race.winnerParty || race.incumbentParty;
  if (!party) return null;
  if (party === 'Democrat') return 'D';
  if (party === 'Republican') return 'R';
  return 'O';
}
