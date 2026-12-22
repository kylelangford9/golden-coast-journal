/**
 * The certified results of California's November 3, 2026 general election.
 *
 * Copied from the Secretary of State's results service
 * (api.sos.ca.gov/returns), which reported every precinct counted, after the
 * office certified the election on December 11, 2026. These are the official
 * figures: correct them only against the Statement of Vote.
 */
export const electionCertifiedAt = '2026-12-11';

export const electionTurnout = {
  ballots: 13_532_557,
  registeredPercent: 58.15,
};

export const electionResultSources = {
  certification:
    'https://www.sos.ca.gov/administration/news-releases-and-advisories/2026-news-releases-and-advisories/california-secretary-state-shirley-n-weber-phd-has-certified-results-november-3-2026-general-election',
  statementOfVote:
    'https://www.sos.ca.gov/elections/prior-elections/statewide-election-results/general-election-november-3-2026/statement-vote',
};

export type CandidateResult = { votes: number; percent: number; won: boolean };

/** Statewide and Board of Equalization candidates, by their ballot name. */
export const candidateResults: Record<string, CandidateResult> = {
  'Xavier Becerra': { votes: 8746865, percent: 65.7, won: true },
  'Steve Hilton': { votes: 4574419, percent: 34.3, won: false },
  'Fiona Ma': { votes: 8612043, percent: 65.6, won: true },
  'Gloria Romero': { votes: 4521665, percent: 34.4, won: false },
  'Shirley N. Weber': { votes: 8735094, percent: 66.6, won: true },
  'Donald P. (Don) Wagner': { votes: 4381371, percent: 33.4, won: false },
  'Malia M. Cohen': { votes: 8557751, percent: 65.6, won: true },
  'Herb W Morgan': { votes: 4490611, percent: 34.4, won: false },
  'Eleni Kounalakis': { votes: 8572387, percent: 65.7, won: true },
  'Jennifer Hawks': { votes: 4468346, percent: 34.3, won: false },
  'Rob Bonta': { votes: 8584429, percent: 65.5, won: true },
  'Michael E. Gates': { votes: 4518548, percent: 34.5, won: false },
  'Ben Allen': { votes: 5210186, percent: 45.7, won: false },
  'Jane Kim': { votes: 6202509, percent: 54.3, won: true },
  'Richard Barrera': { votes: 6637512, percent: 59.0, won: true },
  'Sonja Shaw': { votes: 4605847, percent: 41.0, won: false },
  'Nelson Esparza': { votes: 1675254, percent: 55.5, won: true },
  'Shannon Grove': { votes: 1341884, percent: 44.5, won: false },
  'Sally J. Lieber': { votes: 1830130, percent: 59.5, won: true },
  'John Pimentel': { votes: 1247485, percent: 40.5, won: false },
  'Mike Gipson': { votes: 1462585, percent: 56.6, won: true },
  'Samuel P. Sukaton': { votes: 1121230, percent: 43.4, won: false },
  'Tom Umberg': { votes: 1961759, percent: 58.9, won: true },
  'Denis Bilodeau': { votes: 1370139, percent: 41.1, won: false },
};

export type PropositionResult = {
  passed: boolean;
  yesPercent: number;
  noPercent: number;
  yesVotes: number;
  noVotes: number;
};

export const propositionResults: Record<number, PropositionResult> = {
  1: { passed: true, yesPercent: 61.2, noPercent: 38.8, yesVotes: 7918652, noVotes: 5016159 },
  2: { passed: true, yesPercent: 61.3, noPercent: 38.7, yesVotes: 7924690, noVotes: 4998135 },
  3: { passed: true, yesPercent: 60.9, noPercent: 39.1, yesVotes: 7939713, noVotes: 5102664 },
  4: { passed: false, yesPercent: 49.8, noPercent: 50.2, yesVotes: 6359196, noVotes: 6403190 },
  5: { passed: true, yesPercent: 52.0, noPercent: 48.0, yesVotes: 6515852, noVotes: 6025278 },
  37: { passed: true, yesPercent: 62.6, noPercent: 37.4, yesVotes: 8048228, noVotes: 4815025 },
  38: { passed: true, yesPercent: 53.9, noPercent: 46.1, yesVotes: 6950842, noVotes: 5942625 },
  39: { passed: false, yesPercent: 39.5, noPercent: 60.5, yesVotes: 5176727, noVotes: 7943412 },
  40: { passed: false, yesPercent: 48.0, noPercent: 52.0, yesVotes: 6303852, noVotes: 6836153 },
  41: { passed: false, yesPercent: 44.7, noPercent: 55.3, yesVotes: 5770329, noVotes: 7127227 },
  42: { passed: true, yesPercent: 51.1, noPercent: 48.9, yesVotes: 6661449, noVotes: 6362091 },
  43: { passed: false, yesPercent: 42.3, noPercent: 57.7, yesVotes: 5414007, noVotes: 7393962 },
  44: { passed: false, yesPercent: 18.0, noPercent: 82.0, yesVotes: 2300033, noVotes: 10482588 },
  45: { passed: false, yesPercent: 43.5, noPercent: 56.5, yesVotes: 5545779, noVotes: 7200393 },
};

export type HouseResult = {
  winner: string;
  party: 'Democrat' | 'Republican';
  percent: number;
};

/** U.S. House winners, by district. */
export const houseResults: Record<number, HouseResult> = {
  1: { winner: 'Mike McGuire', party: 'Democrat', percent: 59.0 },
  2: { winner: 'Jared Huffman', party: 'Democrat', percent: 66.6 },
  3: { winner: 'Ami Bera', party: 'Democrat', percent: 58.8 },
  4: { winner: 'Eric Jones', party: 'Democrat', percent: 52.5 },
  5: { winner: 'Tom McClintock', party: 'Republican', percent: 55.6 },
  6: { winner: 'Richard Pan', party: 'Democrat', percent: 58.9 },
  7: { winner: 'Doris Matsui', party: 'Democrat', percent: 52.1 },
  8: { winner: 'John Garamendi', party: 'Democrat', percent: 73.6 },
  9: { winner: 'Josh Harder', party: 'Democrat', percent: 67.3 },
  10: { winner: 'Mark DeSaulnier', party: 'Democrat', percent: 69.8 },
  11: { winner: 'Scott Wiener', party: 'Democrat', percent: 53.3 },
  12: { winner: 'Lateefah Simon', party: 'Democrat', percent: 80.4 },
  13: { winner: 'Adam Gray', party: 'Democrat', percent: 62.9 },
  14: { winner: 'Aisha Wahab', party: 'Democrat', percent: 57.6 },
  15: { winner: 'Kevin Mullin', party: 'Democrat', percent: 80.0 },
  16: { winner: 'Sam Liccardo', party: 'Democrat', percent: 78.0 },
  17: { winner: 'Ro Khanna', party: 'Democrat', percent: 72.8 },
  18: { winner: 'Zoe Lofgren', party: 'Democrat', percent: 73.1 },
  19: { winner: 'Jimmy Panetta', party: 'Democrat', percent: 72.1 },
  20: { winner: 'Vince Fong', party: 'Republican', percent: 61.0 },
  21: { winner: 'Jim Costa', party: 'Democrat', percent: 65.1 },
  22: { winner: 'Randy Villegas', party: 'Democrat', percent: 68.2 },
  23: { winner: 'Jay Obernolte', party: 'Republican', percent: 50.7 },
  24: { winner: 'Salud Carbajal', party: 'Democrat', percent: 66.6 },
  25: { winner: 'Raul Ruiz', party: 'Democrat', percent: 66.2 },
  26: { winner: 'Jacqui Irwin', party: 'Democrat', percent: 63.5 },
  27: { winner: 'George Whitesides', party: 'Democrat', percent: 64.2 },
  28: { winner: 'Judy Chu', party: 'Democrat', percent: 69.6 },
  29: { winner: 'Luz Maria Rivas', party: 'Democrat', percent: 57.3 },
  30: { winner: 'Laura Friedman', party: 'Democrat', percent: 77.6 },
  31: { winner: 'Gil Cisneros', party: 'Democrat', percent: 66.4 },
  32: { winner: 'Brad Sherman', party: 'Democrat', percent: 67.1 },
  33: { winner: 'Pete Aguilar', party: 'Democrat', percent: 69.1 },
  34: { winner: 'Angela Gonzales-Torres', party: 'Democrat', percent: 62.2 },
  35: { winner: 'Norma J. Torres', party: 'Democrat', percent: 66.9 },
  36: { winner: 'Ted W. Lieu', party: 'Democrat', percent: 73.0 },
  37: { winner: 'Sydney Kamlager-Dove', party: 'Democrat', percent: 60.8 },
  38: { winner: 'Hilda Solis', party: 'Democrat', percent: 67.5 },
  39: { winner: 'Mark Takano', party: 'Democrat', percent: 69.5 },
  40: { winner: 'Ken Calvert', party: 'Republican', percent: 52.5 },
  41: { winner: 'Linda Sánchez', party: 'Democrat', percent: 67.6 },
  42: { winner: 'Robert Garcia', party: 'Democrat', percent: 62.0 },
  43: { winner: 'Maxine Waters', party: 'Democrat', percent: 83.0 },
  44: { winner: 'Nanette Diaz Barragan', party: 'Democrat', percent: 81.8 },
  45: { winner: 'Derek Tran', party: 'Democrat', percent: 61.0 },
  46: { winner: 'Lou Correa', party: 'Democrat', percent: 71.6 },
  47: { winner: 'Dave Min', party: 'Democrat', percent: 58.6 },
  48: { winner: 'Marni von Wilpert', party: 'Democrat', percent: 59.9 },
  49: { winner: 'Mike Levin', party: 'Democrat', percent: 59.6 },
  50: { winner: 'Scott Peters', party: 'Democrat', percent: 63.8 },
  51: { winner: 'Sara Jacobs', party: 'Democrat', percent: 66.3 },
  52: { winner: 'Juan Vargas', party: 'Democrat', percent: 71.9 },
};

export const propositionsPassed = Object.values(propositionResults).filter(
  (result) => result.passed,
).length;

export const houseSeatsWon = {
  democratic: Object.values(houseResults).filter(
    (result) => result.party === 'Democrat',
  ).length,
  republican: Object.values(houseResults).filter(
    (result) => result.party === 'Republican',
  ).length,
};
