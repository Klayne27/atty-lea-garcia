import { Router } from "express";
import { forgiveWayne, getChaStats } from "../controllers/stats.controller.js";

const router = Router();

router.get("/", getChaStats);
router.post("/forgiveness", forgiveWayne);

export default router;
