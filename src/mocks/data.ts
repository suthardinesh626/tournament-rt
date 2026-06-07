import type { Tournament, LeaderboardEntry, TournamentStatus } from './types';

const now = new Date();
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000).toISOString();
const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600000).toISOString();
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000).toISOString();
const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000).toISOString();

const playerNames = [
  'Aleksei Korolev', 'Bình Nguyễn', 'Carlos Mendez', 'Daria Petrov',
  'Emeka Okonkwo', 'Fatima Al-Hassan', 'Gabriel Santos', 'Hana Yamamoto',
  'Ibrahim Diallo', 'Julia Chen', 'Kofi Asante', 'Layla Mansour',
  'Mikael Lindqvist', 'Nadia Osei', 'Omar Khalil', 'Priya Sharma',
  'Quentin Moreau', 'Rania Aziz', 'Soren Nielsen', 'Talia Rosenberg',
  'Umar Faruk', 'Valentina Cruz', 'Wei Zhang', 'Xiomara Rivera',
  'Yuki Tanaka', 'Zara Ahmed', 'Andrei Volkov', 'Blessing Obi',
  'Chloe Dupont', 'Diego Ramirez', 'Elena Petrova', 'Faisal Al-Rashid',
  'Guido Ferrari', 'Hira Baig', 'Ivan Novak', 'Jasmine Wu',
  'Karan Mehta', 'Leilani Kahale', 'Marco Bianchi', 'Nour El-Din',
  'Oluwaseun Adeyemi', 'Pham Minh Tuan', 'Qi Feng', 'Rosa Morales',
  'Sipho Dlamini', 'Tran Thi Lan', 'Umut Yilmaz', 'Vera Sokolova',
  'Winston Asare', 'Ximena Torres',
];

function makeAvatar(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function makeLeaderboard(
  count: number,
  status: TournamentStatus
): LeaderboardEntry[] {
  const selected = [...playerNames].sort(() => Math.random() - 0.5).slice(0, count);
  const entries: LeaderboardEntry[] = selected.map((name, i) => {
    let score = 0;
    let gamesPlayed = 0;
    if (status === 'COMPLETED') {
      score = Math.floor(Math.random() * (5000 - 800 + 1)) + 800;
      gamesPlayed = Math.floor(Math.random() * (20 - 5 + 1)) + 5;
    } else if (status === 'LIVE') {
      score = Math.floor(Math.random() * 2001);
      gamesPlayed = Math.floor(Math.random() * (8 - 1 + 1)) + 1;
    }
    return {
      playerId: `p-${String(i + 1).padStart(3, '0')}`,
      playerName: name,
      avatar: makeAvatar(name),
      score,
      gamesPlayed,
      rank: 0,
    };
  });

  entries.sort((a, b) => b.score - a.score);
  entries.forEach((e, i) => { e.rank = i + 1; });
  return entries;
}

function randBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function makeTournament(
  id: string,
  name: string,
  description: string,
  status: TournamentStatus,
  maxPlayers: number,
  startTime: string,
  createdAt: string
): Tournament {
  const joinedPlayers = status === 'UPCOMING'
    ? randBetween(0, Math.max(0, maxPlayers - 1))
    : randBetween(2, maxPlayers);
  const leaderboard = makeLeaderboard(Math.max(2, joinedPlayers), status);
  return {
    id,
    name,
    description,
    status,
    maxPlayers,
    joinedPlayers: leaderboard.length,
    startTime,
    createdAt,
    leaderboard,
  };
}

export let tournaments: Tournament[] = [
  // LIVE (4)
  makeTournament(
    't-001',
    'Champions Invitational',
    'Elite players battle for the championship title in this high-stakes invitational event.',
    'LIVE',
    32,
    hoursAgo(1),
    daysAgo(3)
  ),
  makeTournament(
    't-002',
    'Summer Clash Series',
    'A thrilling summer series where top competitors clash in fast-paced matches.',
    'LIVE',
    64,
    hoursAgo(2),
    daysAgo(5)
  ),
  makeTournament(
    't-003',
    'Pro League Season 4',
    'The fourth installment of the prestigious Pro League featuring the world\'s best.',
    'LIVE',
    100,
    hoursAgo(3),
    daysAgo(7)
  ),
  makeTournament(
    't-004',
    'Iron Fist Cup',
    'An intense knockout tournament testing skill, strategy, and endurance.',
    'LIVE',
    16,
    hoursAgo(1.5),
    daysAgo(2)
  ),
  // UPCOMING (6)
  makeTournament(
    't-005',
    'Galaxy Masters Open',
    'Open registration tournament welcoming players of all skill levels to compete.',
    'UPCOMING',
    256,
    hoursFromNow(2),
    daysAgo(1)
  ),
  makeTournament(
    't-006',
    'Neon City Showdown',
    'A futuristic themed tournament set in the virtual Neon City arena.',
    'UPCOMING',
    64,
    hoursFromNow(12),
    daysAgo(0.5)
  ),
  makeTournament(
    't-007',
    'Apex Legends Championship',
    'The premier competitive championship for Apex players worldwide.',
    'UPCOMING',
    32,
    daysFromNow(1),
    daysAgo(2)
  ),
  makeTournament(
    't-008',
    'Diamond Division Qualifier',
    'Qualify for the Diamond Division with strong performance in this qualifier event.',
    'UPCOMING',
    100,
    daysFromNow(3),
    daysAgo(4)
  ),
  makeTournament(
    't-009',
    'World Finals Warm-Up',
    'Official warm-up tournament for teams preparing for the World Finals.',
    'UPCOMING',
    16,
    daysFromNow(5),
    daysAgo(6)
  ),
  makeTournament(
    't-010',
    'Rookie Rumble League',
    'A welcoming tournament designed for newcomers to gain competitive experience.',
    'UPCOMING',
    64,
    daysFromNow(7),
    daysAgo(1)
  ),
  // COMPLETED (5)
  makeTournament(
    't-011',
    'Winter Warfare 2025',
    'An action-packed winter tournament that concluded with epic final-round battles.',
    'COMPLETED',
    32,
    daysAgo(1),
    daysAgo(14)
  ),
  makeTournament(
    't-012',
    'Spring Frenzy Classic',
    'The classic spring tournament known for its unpredictable match outcomes.',
    'COMPLETED',
    64,
    daysAgo(3),
    daysAgo(20)
  ),
  makeTournament(
    't-013',
    'Thunderdome Regional',
    'Regional qualifier where local champions competed for national glory.',
    'COMPLETED',
    100,
    daysAgo(7),
    daysAgo(30)
  ),
  makeTournament(
    't-014',
    'Shadow Cup Finals',
    'The final chapter of the Shadow Cup series featuring all-star competitors.',
    'COMPLETED',
    16,
    daysAgo(10),
    daysAgo(35)
  ),
  makeTournament(
    't-015',
    'Grand Prix Elite Series',
    'An elite grand prix series that showcased the highest level of competitive play.',
    'COMPLETED',
    256,
    daysAgo(14),
    daysAgo(45)
  ),
];
