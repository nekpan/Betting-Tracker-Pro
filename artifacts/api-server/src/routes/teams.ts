import { Router } from "express";
import { db, teamsCacheTable } from "@workspace/db";
import { eq, and, ilike, sql } from "drizzle-orm";
import {
  LEAGUE_ID_MAP,
  getCurrentSeason,
  fetchTeamsForLeague,
} from "../lib/apiFootball";

const router = Router();

const CACHE_TTL_DAYS = 7;

router.get("/search", async (req, res): Promise<void> => {
  const league = (req.query.league as string | undefined)?.trim();
  const q = (req.query.q as string | undefined)?.trim() ?? "";

  if (!league) {
    res.status(400).json({ error: "league query param is required" });
    return;
  }

  const apiLeagueId = LEAGUE_ID_MAP[league];
  if (!apiLeagueId) {
    res.json({ data: [] });
    return;
  }

  const season = getCurrentSeason();
  const staleThreshold = new Date();
  staleThreshold.setDate(staleThreshold.getDate() - CACHE_TTL_DAYS);

  const cached = await db
    .select()
    .from(teamsCacheTable)
    .where(
      and(
        eq(teamsCacheTable.leagueName, league),
        eq(teamsCacheTable.season, season)
      )
    )
    .limit(1);

  const isFresh =
    cached.length > 0 && cached[0].fetchedAt > staleThreshold;

  if (!isFresh) {
    try {
      const teams = await fetchTeamsForLeague(apiLeagueId, season);

      await db
        .delete(teamsCacheTable)
        .where(
          and(
            eq(teamsCacheTable.leagueName, league),
            eq(teamsCacheTable.season, season)
          )
        );

      if (teams.length > 0) {
        await db.insert(teamsCacheTable).values(
          teams.map((t) => ({
            leagueName: league,
            apiLeagueId,
            teamName: t.name,
            teamId: t.id,
            season,
          }))
        );
      }
    } catch (err) {
      console.error("API-Football fetch error:", err);
      if (cached.length === 0) {
        res.json({ data: [] });
        return;
      }
    }
  }

  const results = await db
    .select({ teamName: teamsCacheTable.teamName })
    .from(teamsCacheTable)
    .where(
      and(
        eq(teamsCacheTable.leagueName, league),
        eq(teamsCacheTable.season, season),
        q.length > 0
          ? ilike(teamsCacheTable.teamName, `%${q}%`)
          : sql`true`
      )
    )
    .orderBy(teamsCacheTable.teamName)
    .limit(20);

  res.json({ data: results.map((r) => r.teamName) });
});

export default router;
