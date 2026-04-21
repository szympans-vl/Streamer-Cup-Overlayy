import { Router, type IRouter } from "express";
import healthRouter from "./health";
import overlayRouter from "./overlay";

const router: IRouter = Router();

router.use(healthRouter);
router.use(overlayRouter);

export default router;
