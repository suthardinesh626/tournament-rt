  import { http, HttpResponse } from 'msw';
  import { tournaments } from './data';
  import type { CreateTournamentPayload, Tournament } from './types';

  /** Handler 1: GET /api/tournaments with filtering, sorting, and pagination */
  const listTournamentsHandler = http.get('/api/tournaments', ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') ?? '';
    const status = url.searchParams.get('status') ?? 'ALL';
    const page = parseInt(url.searchParams.get('page') ?? '1', 10);
    const pageSize = parseInt(url.searchParams.get('pageSize') ?? '10', 10);
    const sortOrder = url.searchParams.get('sortOrder') ?? 'asc';

    let filtered = [...tournaments];

    if (search.trim()) {
      const lower = search.toLowerCase();
      filtered = filtered.filter((t) =>
        t.name.toLowerCase().includes(lower)
      );
    }

    if (status && status !== 'ALL') {
      filtered = filtered.filter((t) => t.status === status);
    }

    filtered.sort((a, b) => {
      const timeA = new Date(a.startTime).getTime();
      const timeB = new Date(b.startTime).getTime();
      return sortOrder === 'asc' ? timeA - timeB : timeB - timeA;
    });

    const total = filtered.length;
    const totalPages = Math.ceil(total / pageSize);
    const safePage = Math.max(1, Math.min(page, totalPages || 1));
    const start = (safePage - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return HttpResponse.json({
      data,
      total,
      page: safePage,
      pageSize,
      totalPages,
    });
  });

  /** Handler 2: GET /api/tournaments/:id */
  const getTournamentHandler = http.get('/api/tournaments/:id', ({ params }) => {
    const { id } = params;
    const tournament = tournaments.find((t) => t.id === id);

    if (!tournament) {
      return HttpResponse.json({ message: 'Not found' }, { status: 404 });
    }

    const sorted: Tournament = {
      ...tournament,
      leaderboard: [...tournament.leaderboard].sort((a, b) => b.score - a.score),
    };

    return HttpResponse.json(sorted);
  });

  /** Handler 3: POST /api/tournaments */
  const createTournamentHandler = http.post('/api/tournaments', async ({ request }) => {
    let body: CreateTournamentPayload;
    try {
      body = await request.json() as CreateTournamentPayload;
    } catch {
      return HttpResponse.json({ message: 'Invalid JSON body' }, { status: 400 });
    }

    if (!body.name || !body.name.trim()) {
      return HttpResponse.json({ message: 'Name is required' }, { status: 400 });
    }

    const startDate = new Date(body.startTime);
    if (isNaN(startDate.getTime()) || startDate <= new Date()) {
      return HttpResponse.json(
        { message: 'Start time must be in the future' },
        { status: 400 }
      );
    }

    if (
      typeof body.maxPlayers !== 'number' ||
      body.maxPlayers < 2 ||
      body.maxPlayers > 1000
    ) {
      return HttpResponse.json(
        { message: 'Max players must be between 2 and 1000' },
        { status: 400 }
      );
    }

    const newTournament: Tournament = {
      id: `t-${String(tournaments.length + 1).padStart(3, '0')}`,
      name: body.name.trim(),
      description: body.description?.trim() ?? '',
      status: 'UPCOMING',
      maxPlayers: body.maxPlayers,
      joinedPlayers: 0,
      startTime: body.startTime,
      createdAt: new Date().toISOString(),
      leaderboard: [],
    };

    tournaments.push(newTournament);

    return HttpResponse.json(newTournament, { status: 201 });
  });

  /** Handler 4: POST /api/tournaments/:id/join */
  const joinTournamentHandler = http.post('/api/tournaments/:id/join', ({ params }) => {
    const { id } = params;
    const tournament = tournaments.find((t) => t.id === id);

    if (!tournament) {
      return HttpResponse.json({ message: 'Tournament not found' }, { status: 404 });
    }

    if (tournament.status !== 'UPCOMING') {
      return HttpResponse.json(
        { message: 'Can only join upcoming tournaments' },
        { status: 400 }
      );
    }

    if (tournament.joinedPlayers >= tournament.maxPlayers) {
      return HttpResponse.json(
        { message: 'Tournament is full' },
        { status: 400 }
      );
    }

    const alreadyJoined = tournament.leaderboard.some((p) => p.playerId === 'user-me');
    if (alreadyJoined) {
      return HttpResponse.json(
        { message: 'You have already joined this tournament' },
        { status: 400 }
      );
    }

    const newPlayer = {
      playerId: 'user-me',
      playerName: 'You (Player)',
      avatar: 'YP',
      score: 0,
      gamesPlayed: 0,
      rank: tournament.leaderboard.length + 1,
    };

    tournament.joinedPlayers += 1;
    tournament.leaderboard.push(newPlayer);

    return HttpResponse.json({ tournament, player: newPlayer });
  });

  export const handlers = [
    listTournamentsHandler,
    getTournamentHandler,
    createTournamentHandler,
    joinTournamentHandler,
  ];
