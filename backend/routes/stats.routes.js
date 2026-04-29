import {Router} from "express"
import { getChaStats } from "../controllers/stats.controller";

const router = Router()

router.get("/stats", getChaStats);

export default router