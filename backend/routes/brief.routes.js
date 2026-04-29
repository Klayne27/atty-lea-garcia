import { Router } from "express";
import { createBrief, deleteBrief, getBriefs } from "../controllers/brief.controller.js";

const router = Router();

router.get("/", getBriefs);
router.post("/", createBrief);
router.delete("/:id", deleteBrief);

export default router;
