import { tournaments } from './data';
import type { LeaderboardEntry, TournamentStatus } from './types';

type EventHandler = (data: unknown) => void;

/**
 * MockSocketEmitter — drop-in replacement for socket.io-client EventEmitter interface.
 * Simulates real-time events without a real WebSocket server.
 */
class MockSocketEmitter {
  private registry: Map<string, Set<EventHandler>> = new Map();
  private intervals: ReturnType<typeof setInterval>[] = [];

  constructor() {
    this.startSimulation();
  }

  on(event: string, handler: EventHandler): this {
    if (!this.registry.has(event)) {
      this.registry.set(event, new Set());
    }
    this.registry.get(event)!.add(handler);
    return this;
  }

  off(event: string, handler: EventHandler): this {
    this.registry.get(event)?.delete(handler);
    return this;
  }

  emit(event: string, data: unknown): this {
    this.registry.get(event)?.forEach((handler) => {
      try {
        handler(data);
      } catch (e) {
        console.error(`[MockSocket] Handler error on "${event}":`, e);
      }
    });
    return this;
  }

  disconnect(): void {
    this.intervals.forEach((id) => clearInterval(id));
    this.intervals = [];
    this.registry.clear();
  }

  private startSimulation(): void {
    // LOOP 1 — score:update every 2000ms
    this.intervals.push(
      setInterval(() => {
        const liveTournaments = tournaments.filter((t) => t.status === 'LIVE');
        for (const tournament of liveTournaments) {
          if (tournament.leaderboard.length === 0) continue;

          const count = Math.min(
            tournament.leaderboard.length,
            Math.floor(Math.random() * 3) + 2 // 2-4 entries
          );
          const shuffled = [...tournament.leaderboard].sort(() => Math.random() - 0.5);
          const toUpdate = shuffled.slice(0, count);

          for (const entry of toUpdate) {
            const idx = tournament.leaderboard.findIndex(
              (e) => e.playerId === entry.playerId
            );
            if (idx !== -1) {
              tournament.leaderboard[idx] = {
                ...tournament.leaderboard[idx],
                score: tournament.leaderboard[idx].score + Math.floor(Math.random() * 141) + 10,
                gamesPlayed: tournament.leaderboard[idx].gamesPlayed + 1,
              };
            }
          }

          // Re-sort and reassign ranks
          tournament.leaderboard.sort((a, b) => b.score - a.score);
          tournament.leaderboard.forEach((e, i) => { e.rank = i + 1; });

          this.emit('score:update', {
            tournamentId: tournament.id,
            entries: [...tournament.leaderboard],
          });
        }
      }, 2000)
    );

    // LOOP 2 — player:joined every 8000ms
    this.intervals.push(
      setInterval(() => {
        const available = tournaments.filter(
          (t) => t.status === 'UPCOMING' && t.joinedPlayers < t.maxPlayers
        );
        if (available.length === 0) return;

        const tournament = available[Math.floor(Math.random() * available.length)];
        const playerNames = [
          'Alex Kim', 'Beth Ross', 'Chen Wei', 'Dana Fox', 'Erik Sven',
          'Fiona May', 'Gao Lin', 'Hideo Sato', 'Irina Volkov', 'Jake Torres',
        ];
        const name = playerNames[Math.floor(Math.random() * playerNames.length)];
        const newEntry: LeaderboardEntry = {
          playerId: `p-new-${Date.now()}`,
          playerName: name,
          avatar: name.substring(0, 2).toUpperCase(),
          score: 0,
          gamesPlayed: 0,
          rank: tournament.joinedPlayers + 1,
        };

        tournament.joinedPlayers += 1;
        tournament.leaderboard.push(newEntry);

        this.emit('player:joined', {
          tournamentId: tournament.id,
          player: newEntry,
          totalJoined: tournament.joinedPlayers,
        });
      }, 8000)
    );

    // LOOP 3 — tournament:status every 30000ms
    this.intervals.push(
      setInterval(() => {
        const now = new Date();
        for (const tournament of tournaments) {
          let newStatus: TournamentStatus | null = null;

          if (
            tournament.status === 'UPCOMING' &&
            new Date(tournament.startTime) <= now
          ) {
            tournament.status = 'LIVE';
            newStatus = 'LIVE';
          } else if (tournament.status === 'LIVE') {
            const startedMinutesAgo =
              (now.getTime() - new Date(tournament.startTime).getTime()) / 60000;
            if (startedMinutesAgo > 5) {
              tournament.status = 'COMPLETED';
              newStatus = 'COMPLETED';
            }
          }

          if (newStatus !== null) {
            this.emit('tournament:status', {
              tournamentId: tournament.id,
              newStatus,
            });
          }
        }
      }, 30000)
    );
  }
}

export const mockSocket = new MockSocketEmitter();
