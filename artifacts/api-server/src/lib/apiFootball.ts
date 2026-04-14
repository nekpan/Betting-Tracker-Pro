const BASE_URL = "https://v3.football.api-sports.io";
const API_KEY = process.env.API_FOOTBALL_KEY ?? "";

export const LEAGUE_ID_MAP: Record<string, number> = {
  "Premier League": 39,
  "Championship": 40,
  "La Liga": 140,
  "Segunda Division": 141,
  "Bundesliga": 78,
  "2. Bundesliga": 79,
  "Serie A": 135,
  "Serie B": 136,
  "Ligue 1": 61,
  "Eredivisie": 88,
  "Primeira Liga": 94,
  "Scottish Premiership": 179,
  "Super Lig": 203,
  "Belgian Pro League": 144,
  "Super League": 197,
  "Champions League": 2,
  "Europa League": 3,
  "Conference League": 848,
  "EURO": 4,
  "World Cup": 1,
};

const LATEST_FREE_SEASON = 2024;

export function getCurrentSeason(): number {
  const now = new Date();
  const computed = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return Math.min(computed, LATEST_FREE_SEASON);
}

export interface ApiFootballTeam {
  id: number;
  name: string;
}

export async function fetchTeamsForLeague(
  leagueId: number,
  season: number
): Promise<ApiFootballTeam[]> {
  const url = `${BASE_URL}/teams?league=${leagueId}&season=${season}`;
  const res = await fetch(url, {
    headers: {
      "x-apisports-key": API_KEY,
    },
  });

  if (!res.ok) {
    throw new Error(`API-Football error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json() as {
    response: Array<{ team: { id: number; name: string } }>;
    errors?: unknown;
  };

  if (!Array.isArray(data.response)) {
    throw new Error(`Unexpected API-Football response: ${JSON.stringify(data)}`);
  }

  return data.response.map((r) => ({ id: r.team.id, name: r.team.name }));
}
