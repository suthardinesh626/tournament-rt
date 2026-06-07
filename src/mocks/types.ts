export type TournamentStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED';

export interface Player {
  id: string;
  name: string;
  avatar: string; // 2-letter initials e.g. "AK"
}

export interface LeaderboardEntry {
  playerId: string;
  playerName: string;
  avatar: string;
  score: number;
  gamesPlayed: number;
  rank: number;
}

export interface Tournament {
  id: string;
  name: string;
  description: string;
  status: TournamentStatus;
  maxPlayers: number;
  joinedPlayers: number;
  startTime: string; // ISO 8601
  createdAt: string;
  leaderboard: LeaderboardEntry[];
}

export interface CreateTournamentPayload {
  name: string;
  description?: string;
  startTime: string;
  maxPlayers: number;
}

export interface PaginatedResponse {
  data: Tournament[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
