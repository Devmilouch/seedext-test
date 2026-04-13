import { Router } from "express";
import { analyzeRouter } from "./analyze.routes.js";

export const router = Router();

router.use(analyzeRouter);
