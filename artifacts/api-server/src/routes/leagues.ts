import { Router } from "express";
import { db, leaguesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateLeagueBody, DeleteLeagueParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res): Promise<void> => {
  const data = await db
    .select()
    .from(leaguesTable)
    .orderBy(leaguesTable.name);
  res.json({ data });
});

router.post("/", async (req, res): Promise<void> => {
  const parsed = CreateLeagueBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [league] = await db
    .insert(leaguesTable)
    .values({ name: parsed.data.name, country: parsed.data.country ?? null })
    .returning();
  res.status(201).json(league);
});

router.delete("/:leagueId", async (req, res): Promise<void> => {
  const parsed = DeleteLeagueParams.safeParse({ leagueId: Number(req.params.leagueId) });
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db.delete(leaguesTable).where(eq(leaguesTable.id, parsed.data.leagueId));
  res.status(204).send();
});

export default router;
