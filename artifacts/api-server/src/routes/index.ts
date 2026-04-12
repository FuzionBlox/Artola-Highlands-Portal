import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import ownersRouter from "./owners";
import feesRouter from "./fees";
import invoicesRouter from "./invoices";
import paymentsRouter from "./payments";
import documentsRouter from "./documents";
import projectsRouter from "./projects";
import delinquencyRouter from "./delinquency";
import haciendaRouter from "./hacienda";
import quickbooksRouter from "./quickbooks";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(ownersRouter);
router.use(feesRouter);
router.use(invoicesRouter);
router.use(paymentsRouter);
router.use(documentsRouter);
router.use(projectsRouter);
router.use(delinquencyRouter);
router.use(haciendaRouter);
router.use(quickbooksRouter);

export default router;
