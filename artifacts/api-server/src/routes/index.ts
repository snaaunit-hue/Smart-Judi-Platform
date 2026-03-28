import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import casesRouter from "./cases";
import hearingsRouter from "./hearings";
import lawsRouter from "./laws";
import contractsRouter from "./contracts";
import inheritanceRouter from "./inheritance";
import accountingRouter from "./accounting";
import aiRouter from "./ai";
import realEstateRouter from "./realEstate";
import trainingRouter from "./training";
import governoratesRouter from "./governorates";

const router: IRouter = Router();

router.use("/", healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/cases", casesRouter);
router.use("/hearings", hearingsRouter);
router.use("/laws", lawsRouter);
router.use("/contracts", contractsRouter);
router.use("/inheritance", inheritanceRouter);
router.use("/accounting", accountingRouter);
router.use("/ai", aiRouter);
router.use("/real-estate", realEstateRouter);
router.use("/training", trainingRouter);
router.use("/governorates", governoratesRouter);

export default router;
