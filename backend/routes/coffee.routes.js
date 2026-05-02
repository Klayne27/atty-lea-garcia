import { Router } from "express";
import {
  claimCoffee,
//   getCoffeeClaims,
  updateCoffeeCredits,
} from "../controllers/coffee.controller.js";

const router = Router();

// router.get("/claims", getCoffeeClaims);
router.post("/claim", claimCoffee);
router.patch("/", updateCoffeeCredits);

export default router;
