import { Router } from "express";
import {
  claimCoffee,
  getCoffeeClaims,
  updateCoffeeCredits,
} from "../controllers/coffee.controller.js";

const router = Router();

router.post("/claim", claimCoffee);
router.patch("/", updateCoffeeCredits);
router.get("/claims", getCoffeeClaims);

export default router;
