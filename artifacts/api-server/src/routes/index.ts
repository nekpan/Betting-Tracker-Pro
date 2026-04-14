import { Router, type IRouter } from "express";
import healthRouter from "./health";
import betsRouter from "./bets";
import leaguesRouter from "./leagues";
import reportsRouter from "./reports";
import teamsRouter from "./teams";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/bets", betsRouter);
router.use("/leagues", leaguesRouter);
router.use("/reports", reportsRouter);
router.use("/teams", teamsRouter);

export default router;
