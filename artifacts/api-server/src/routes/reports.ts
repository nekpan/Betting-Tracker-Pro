import { Router } from "express";
import { db, betsTable, selectionsTable, systemStakesTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { computeBetTotals, getBetStatus } from "../lib/betUtils";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

async function getUserBetsAndSelections(userId: string) {
  const allBets = await db.select().from(betsTable).where(eq(betsTable.userId, userId));
  const betIds = allBets.map((b) => b.id);
  const allSelections = betIds.length
    ? await db.select().from(selectionsTable).where(inArray(selectionsTable.betId, betIds))
    : [];
  const allSystems = betIds.length
    ? await db.select().from(systemStakesTable).where(inArray(systemStakesTable.betId, betIds))
    : [];
  return { allBets, allSelections, allSystems };
}

// GET /reports/summary
router.get("/summary", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const { allBets, allSelections, allSystems } = await getUserBetsAndSelections(userId);

  let totalStake = 0;
  let totalReturn = 0;
  let pendingBets = 0;
  let settledBets = 0;

  for (const bet of allBets) {
    const sels = allSelections.filter((s) => s.betId === bet.id);
    const sys = allSystems.filter((s) => s.betId === bet.id);
    const totals = computeBetTotals(sels, sys);
    const status = getBetStatus(sels);

    totalStake += totals.stake;
    totalReturn += totals.totalReturn;

    if (status === "pending") pendingBets++;
    else settledBets++;
  }

  const totalProfit = totalReturn - totalStake;
  const roi = totalStake > 0 ? (totalProfit / totalStake) * 100 : 0;
  const yieldPct = totalStake > 0 ? (totalProfit / totalStake) * 100 : 0;

  const totalSelections = allSelections.length;
  const wonSelections = allSelections.filter((s) => s.result === "win").length;
  const settledSels = allSelections.filter((s) => s.result !== "pending");
  const winRate = settledSels.length > 0 ? (wonSelections / settledSels.length) * 100 : 0;

  res.json({
    totalBets: allBets.length,
    pendingBets,
    settledBets,
    totalStake: Math.round(totalStake * 100) / 100,
    totalReturn: Math.round(totalReturn * 100) / 100,
    totalProfit: Math.round(totalProfit * 100) / 100,
    roi: Math.round(roi * 100) / 100,
    yield: Math.round(yieldPct * 100) / 100,
    winRate: Math.round(winRate * 100) / 100,
    totalSelections,
    wonSelections,
  });
});

// GET /reports/monthly
router.get("/monthly", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const { allBets, allSelections, allSystems } = await getUserBetsAndSelections(userId);

  const monthlyMap: Record<string, { bets: number; stake: number; totalReturn: number; profit: number }> = {};

  for (const bet of allBets) {
    const monthKey = String(bet.date).slice(0, 7);
    const sels = allSelections.filter((s) => s.betId === bet.id);
    const sys = allSystems.filter((s) => s.betId === bet.id);
    const totals = computeBetTotals(sels, sys);

    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { bets: 0, stake: 0, totalReturn: 0, profit: 0 };
    }
    monthlyMap[monthKey].bets++;
    monthlyMap[monthKey].stake += totals.stake;
    monthlyMap[monthKey].totalReturn += totals.totalReturn;
    monthlyMap[monthKey].profit += totals.profit;
  }

  const rows = Object.entries(monthlyMap)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, data]) => ({
      month,
      bets: data.bets,
      stake: Math.round(data.stake * 100) / 100,
      totalReturn: Math.round(data.totalReturn * 100) / 100,
      profit: Math.round(data.profit * 100) / 100,
      roi: data.stake > 0 ? Math.round((data.profit / data.stake) * 10000) / 100 : 0,
      yield: data.stake > 0 ? Math.round((data.profit / data.stake) * 10000) / 100 : 0,
    }));

  res.json(rows);
});

// GET /reports/by-league
router.get("/by-league", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const { allSelections } = await getUserBetsAndSelections(userId);

  const leagueMap: Record<string, { count: number; wins: number; losses: number; pending: number }> = {};

  for (const sel of allSelections) {
    const key = sel.league || "(unknown)";
    if (!leagueMap[key]) leagueMap[key] = { count: 0, wins: 0, losses: 0, pending: 0 };
    leagueMap[key].count++;
    if (sel.result === "win") leagueMap[key].wins++;
    else if (sel.result === "loss") leagueMap[key].losses++;
    else leagueMap[key].pending++;
  }

  const rows = Object.entries(leagueMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([league, data]) => {
      const settled = data.wins + data.losses;
      return {
        league,
        count: data.count,
        wins: data.wins,
        losses: data.losses,
        pending: data.pending,
        hitRate: settled > 0 ? Math.round((data.wins / settled) * 10000) / 100 : 0,
      };
    });

  res.json(rows);
});

// GET /reports/by-market
router.get("/by-market", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const { allSelections } = await getUserBetsAndSelections(userId);

  const marketMap: Record<string, { count: number; wins: number; losses: number; pending: number }> = {};

  for (const sel of allSelections) {
    const key = sel.market || "(unknown)";
    if (!marketMap[key]) marketMap[key] = { count: 0, wins: 0, losses: 0, pending: 0 };
    marketMap[key].count++;
    if (sel.result === "win") marketMap[key].wins++;
    else if (sel.result === "loss") marketMap[key].losses++;
    else marketMap[key].pending++;
  }

  const rows = Object.entries(marketMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([market, data]) => {
      const settled = data.wins + data.losses;
      return {
        market,
        count: data.count,
        wins: data.wins,
        losses: data.losses,
        pending: data.pending,
        hitRate: settled > 0 ? Math.round((data.wins / settled) * 10000) / 100 : 0,
      };
    });

  res.json(rows);
});

// GET /reports/profit-trend
router.get("/profit-trend", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const { allBets, allSelections, allSystems } = await getUserBetsAndSelections(userId);

  const sortedBets = [...allBets].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0
  );

  let cumulative = 0;
  const points = sortedBets.map((bet) => {
    const sels = allSelections.filter((s) => s.betId === bet.id);
    const sys = allSystems.filter((s) => s.betId === bet.id);
    const totals = computeBetTotals(sels, sys);
    cumulative += totals.profit;
    return {
      date: bet.date,
      profit: Math.round(totals.profit * 100) / 100,
      cumulativeProfit: Math.round(cumulative * 100) / 100,
    };
  });

  res.json(points);
});

export default router;
