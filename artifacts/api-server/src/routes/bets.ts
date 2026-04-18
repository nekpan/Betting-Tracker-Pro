import { Router } from "express";
import { db, betsTable, selectionsTable, systemStakesTable } from "@workspace/db";
import { eq, desc, and, inArray } from "drizzle-orm";
import {
  ListBetsQueryParams,
  CreateBetBody,
  GetBetParams,
  DeleteBetParams,
  UpdateSelectionResultParams,
  UpdateSelectionResultBody,
} from "@workspace/api-zod";
import { computeSystemResult, getBetStatus, computeBetTotals } from "../lib/betUtils";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

// GET /bets
router.get("/", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const parsed = ListBetsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { page, limit, status } = parsed.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);

  const allBets = await db
    .select()
    .from(betsTable)
    .where(eq(betsTable.userId, userId))
    .orderBy(desc(betsTable.date), desc(betsTable.createdAt));

  const betIds = allBets.map((b) => b.id);
  const allSelections = betIds.length
    ? await db.select().from(selectionsTable).where(inArray(selectionsTable.betId, betIds))
    : [];
  const allSystems = betIds.length
    ? await db.select().from(systemStakesTable).where(inArray(systemStakesTable.betId, betIds))
    : [];

  let betsWithDetails = allBets.map((bet) => {
    const sels = allSelections.filter((s) => s.betId === bet.id);
    const sys = allSystems.filter((s) => s.betId === bet.id);
    const betStatus = getBetStatus(sels);
    const totals = computeBetTotals(sels, sys);
    const leagues = [...new Set(sels.map((s) => s.league))];

    return {
      id: bet.id,
      date: bet.date,
      stake: totals.stake,
      systemText: bet.systemText,
      status: betStatus,
      totalReturn: totals.totalReturn,
      profit: totals.profit,
      selectionsCount: sels.length,
      leagues,
    };
  });

  if (status && status !== "all") {
    betsWithDetails = betsWithDetails.filter((b) => {
      if (status === "pending") return b.status === "pending";
      if (status === "settled") return b.status !== "pending";
      return true;
    });
  }

  const total = betsWithDetails.length;
  const data = betsWithDetails.slice(offset, offset + (limit ?? 20));

  res.json({ data, total, page: page ?? 1, limit: limit ?? 20 });
});

// POST /bets
router.post("/", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const parsed = CreateBetBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { date, systemText, selections, systems } = parsed.data;
  const betId = `BET-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  let totalStake = 0;
  for (const sys of systems) {
    const k = parseInt(sys.systemName.split("/")[0]);
    const n = parseInt(sys.systemName.split("/")[1]);
    if (!isNaN(k) && !isNaN(n) && k <= n && n === selections.length) {
      function countCombos(nn: number, kk: number): number {
        if (kk === 0 || kk === nn) return 1;
        if (kk > nn) return 0;
        let r = 1;
        for (let i = 0; i < kk; i++) {
          r = (r * (nn - i)) / (i + 1);
        }
        return Math.round(r);
      }
      totalStake += sys.stakePerCombo * countCombos(n, k);
    }
  }

  await db.insert(betsTable).values({
    id: betId,
    userId,
    date,
    stake: totalStake,
    systemText,
  });

  for (const sel of selections) {
    const matchName = `${sel.teamHome} vs ${sel.teamAway}`;
    await db.insert(selectionsTable).values({
      betId,
      league: sel.league,
      teamHome: sel.teamHome,
      teamAway: sel.teamAway,
      matchName,
      market: sel.market,
      odds: sel.odds,
      result: sel.result ?? "pending",
    });
  }

  for (const sys of systems) {
    await db.insert(systemStakesTable).values({
      betId,
      systemName: sys.systemName,
      stakePerCombo: sys.stakePerCombo,
    });
  }

  const sels = await db.select().from(selectionsTable).where(eq(selectionsTable.betId, betId));
  const sysList = await db.select().from(systemStakesTable).where(eq(systemStakesTable.betId, betId));

  const systemsDetail = sysList.map((sys) => {
    try {
      const result = computeSystemResult(sels, sys.systemName, sys.stakePerCombo);
      return { ...sys, ...result };
    } catch {
      return { ...sys, combosCount: 0, totalStake: 0, totalReturn: 0, profit: 0 };
    }
  });

  const betStatus = getBetStatus(sels);
  const totals = computeBetTotals(sels, sysList);
  const leagues = [...new Set(sels.map((s) => s.league))];

  res.status(201).json({
    id: betId,
    date,
    stake: totals.stake,
    systemText,
    status: betStatus,
    totalReturn: totals.totalReturn,
    profit: totals.profit,
    selectionsCount: sels.length,
    leagues,
    selections: sels,
    systems: systemsDetail,
  });
});

// GET /bets/:betId
router.get("/:betId", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const parsed = GetBetParams.safeParse({ betId: req.params.betId });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const bet = await db
    .select()
    .from(betsTable)
    .where(and(eq(betsTable.id, parsed.data.betId), eq(betsTable.userId, userId)))
    .then((rows) => rows[0]);

  if (!bet) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  const sels = await db.select().from(selectionsTable).where(eq(selectionsTable.betId, bet.id));
  const sysList = await db.select().from(systemStakesTable).where(eq(systemStakesTable.betId, bet.id));

  const systemsDetail = sysList.map((sys) => {
    try {
      const result = computeSystemResult(sels, sys.systemName, sys.stakePerCombo);
      return { ...sys, ...result };
    } catch {
      return { ...sys, combosCount: 0, totalStake: 0, totalReturn: 0, profit: 0 };
    }
  });

  const betStatus = getBetStatus(sels);
  const totals = computeBetTotals(sels, sysList);
  const leagues = [...new Set(sels.map((s) => s.league))];

  res.json({
    id: bet.id,
    date: bet.date,
    stake: totals.stake,
    systemText: bet.systemText,
    status: betStatus,
    totalReturn: totals.totalReturn,
    profit: totals.profit,
    selectionsCount: sels.length,
    leagues,
    selections: sels,
    systems: systemsDetail,
  });
});

// DELETE /bets/:betId
router.delete("/:betId", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const parsed = DeleteBetParams.safeParse({ betId: req.params.betId });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const bet = await db
    .select()
    .from(betsTable)
    .where(and(eq(betsTable.id, parsed.data.betId), eq(betsTable.userId, userId)))
    .then((rows) => rows[0]);

  if (!bet) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  await db.delete(selectionsTable).where(eq(selectionsTable.betId, parsed.data.betId));
  await db.delete(systemStakesTable).where(eq(systemStakesTable.betId, parsed.data.betId));
  await db.delete(betsTable).where(eq(betsTable.id, parsed.data.betId));

  res.status(204).send();
});

// PATCH /bets/:betId/selections/:selectionId
router.patch("/:betId/selections/:selectionId", async (req, res): Promise<void> => {
  const userId = (req as any).userId as string;
  const paramsParsed = UpdateSelectionResultParams.safeParse({
    betId: req.params.betId,
    selectionId: Number(req.params.selectionId),
  });
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }

  const bodyParsed = UpdateSelectionResultBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }

  const bet = await db
    .select()
    .from(betsTable)
    .where(and(eq(betsTable.id, paramsParsed.data.betId), eq(betsTable.userId, userId)))
    .then((rows) => rows[0]);

  if (!bet) {
    res.status(404).json({ error: "Bet not found" });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const body = bodyParsed.data;
  if (body.result !== undefined) updateData.result = body.result;
  if (body.odds !== undefined) updateData.odds = body.odds;
  if (body.market !== undefined) updateData.market = body.market;
  if (body.teamHome !== undefined) updateData.teamHome = body.teamHome;
  if (body.teamAway !== undefined) updateData.teamAway = body.teamAway;
  if (body.league !== undefined) updateData.league = body.league;

  const [updated] = await db
    .update(selectionsTable)
    .set(updateData as any)
    .where(
      and(
        eq(selectionsTable.betId, paramsParsed.data.betId),
        eq(selectionsTable.id, paramsParsed.data.selectionId)
      )
    )
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Selection not found" });
    return;
  }

  res.json(updated);
});

export default router;
