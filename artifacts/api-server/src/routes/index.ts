import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import fiscalYearsRouter from "./fiscal-years";
import subKegiatanRouter from "./sub-kegiatan";
import predefinedItemsRouter from "./predefined-items";
import transactionsRouter from "./transactions";
import reportsRouter from "./reports";
import usersRouter from "./users";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(fiscalYearsRouter);
router.use(subKegiatanRouter);
router.use(predefinedItemsRouter);
router.use(transactionsRouter);
router.use(reportsRouter);
router.use(usersRouter);

export default router;
