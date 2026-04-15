const BASE_URL = "https://v3.football.api-sports.io";
const API_KEY = process.env.API_FOOTBALL_KEY ?? "";

export const LEAGUE_ID_MAP: Record<string, number> = {
  // International
  "World Cup": 1,
  "Champions League": 2,
  "Europa League": 3,
  "EURO": 4,
  "African Cup of Nations": 6,
  "Copa America": 9,
  "Conference League": 848,

  // England
  "Premier League": 39,
  "Championship": 40,
  "League One": 41,
  "League Two": 42,
  "FA Cup": 45,

  // Spain
  "La Liga": 140,
  "Segunda Division": 141,
  "Copa del Rey": 143,

  // Germany
  "Bundesliga": 78,
  "2. Bundesliga": 79,
  "3. Liga": 80,
  "DFB Pokal": 81,

  // Italy
  "Serie A": 135,
  "Serie B": 136,
  "Coppa Italia": 137,

  // France
  "Ligue 1": 61,
  "Ligue 2": 62,
  "Coupe de France": 66,

  // Netherlands
  "Eredivisie": 88,
  "Eerste Divisie": 89,

  // Portugal
  "Primeira Liga": 94,
  "Liga Portugal 2": 95,

  // Belgium
  "Belgian Pro League": 144,

  // Scotland
  "Scottish Premiership": 179,
  "Scottish Championship": 180,

  // Turkey
  "Super Lig": 203,
  "TFF First League": 204,

  // Greece
  "Super League": 197,

  // Russia
  "Russian Premier League": 235,

  // Ukraine
  "Ukrainian Premier League": 333,

  // Poland
  "Ekstraklasa": 106,

  // Czech Republic
  "Czech First League": 345,

  // Austria
  "Austrian Bundesliga": 218,

  // Switzerland
  "Swiss Super League": 207,

  // Denmark
  "Danish Superliga": 119,

  // Norway
  "Norwegian Eliteserien": 103,

  // Sweden
  "Allsvenskan": 113,

  // Romania
  "Romanian Liga 1": 283,

  // Croatia
  "Croatian HNL": 210,

  // Serbia
  "Serbian Super Liga": 286,

  // Hungary
  "Hungarian OTP Bank Liga": 271,

  // Israel
  "Israeli Premier League": 272,

  // Cyprus
  "Cypriot First Division": 382,

  // Americas
  "Brazilian Série A": 71,
  "Brazilian Série B": 72,
  "Argentine Liga Profesional": 128,
  "Copa Libertadores": 13,
  "Copa Sudamericana": 11,
  "Mexican Liga MX": 262,
  "MLS": 253,
  "Colombian Primera A": 239,
  "Chilean Primera División": 265,
  "Ecuadorian Serie A": 240,
  "Peruvian Primera División": 289,
  "Uruguayan Primera División": 268,

  // Asia
  "J1 League": 98,
  "K League 1": 292,
  "Chinese Super League": 169,
  "Saudi Pro League": 307,
  "UAE Arabian Gulf League": 435,

  // Australia
  "A-League": 188,

  // More European second divisions & cups
  "National League": 43,
  "Greek Super League 2": 198,
  "Russian FNL": 236,
  "Polish I Liga": 107,
  "Romanian Liga II": 284,
  "Danish First Division": 120,
  "Norwegian First Division": 104,
  "Superettan": 114,
  "Swiss Challenge League": 208,
  "Ukrainian First League": 334,
  "Argentine Primera Nacional": 129,
  "Copa Argentina": 130,
  "Bulgarian First League": 172,
  "Slovak Super Liga": 332,
  "Bosnian Premier League": 201,
  "Icelandic Úrvalsdeild": 164,
  "Latvian Virsliga": 357,
  "Lithuanian A Lyga": 361,
  "Estonian Meistriliiga": 330,

  // More Americas
  "Brazilian Série C": 73,
  "Copa do Brasil": 74,
  "Mexican Liga de Expansión": 263,
  "USL Championship": 254,
  "Bolivian División Profesional": 303,
  "Paraguayan División Prof": 285,
  "Venezuelan Primera División": 324,

  // More Asia
  "J2 League": 99,
  "K League 2": 293,
  "Indian ISL": 323,
  "Thai League 1": 296,
  "Iranian Persian Gulf Pro": 290,
  "Qatar Stars League": 10,

  // Africa
  "Egyptian Premier League": 233,
  "Moroccan Botola Pro": 200,
  "South African PSL": 288,
  "Tunisian Ligue Pro": 232,
  "Nigerian NPFL": 308,
  "Ghanaian Premier League": 312,

  // More Japan
  "J3 League": 100,
  "Finnish Veikkausliiga": 244,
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
