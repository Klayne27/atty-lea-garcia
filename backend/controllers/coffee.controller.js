import { getStats } from "../lib/helpers.js";

const CREDITS_PER_CUP = 10;

// export const getCoffeeClaims = async (req, res) => {
//     try {
//       const { limit = 20 } = req.query;
//       const stats = await getStats();
//       const history = stats.coffeeClaimHistory.slice(0, parseInt(limit));
//       res.json({
//         success: true,
//         claimedCups: stats.claimedCups,
//         history,
//         total: stats.coffeeClaimHistory.length,
//       });
//     } catch (error) {
//       res.status(500).json({ success: false, message: error.message });
//     }
// }

export const updateCoffeeCredits = async (req, res) => {
   try {
     const { credits } = req.body;
     const stats = await getStats();
     stats.coffeeCredits = credits;
     await stats.save();
     res.json({ success: true, coffeeCredits: stats.coffeeCredits });
   } catch (error) {
     res.status(500).json({ success: false, message: error.message });
   } 
}

export const claimCoffee = async (req, res) => {
    try {
      const { label = "Classic Espresso", emoji = "☕" } = req.body;
      const stats = await getStats();

      if (stats.coffeeCredits < CREDITS_PER_CUP) {
        return res.status(400).json({
          success: false,
          message: `Not enough credits. Need ${CREDITS_PER_CUP}, have ${stats.coffeeCredits}.`,
          coffeeCredits: stats.coffeeCredits,
        });
      }

      stats.coffeeCredits -= CREDITS_PER_CUP;
      stats.claimedCups = (stats.claimedCups || 0) + 1;

      const claim = {
        id: `claim-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        claimedAt: new Date(),
        creditsSpent: CREDITS_PER_CUP,
        label,
        emoji,
        cupNumber: stats.claimedCups,
      };

      stats.coffeeClaimHistory.unshift(claim);
      await stats.save();

      res.status(201).json({
        success: true,
        claim,
        coffeeCredits: stats.coffeeCredits,
        claimedCups: stats.claimedCups,
        message: `Enjoy your ${label}. Well earned, Attorney.`,
      });
    } catch (error) {
      console.error("Claim error:", error);
      res.status(500).json({ success: false, message: error.message });
    }
}

export const updateClaimNotes = async (req, res) => {
  try {
    const { claimId } = req.params;
    const { notes = "" } = req.body;

    const stats = await getStats();
    const claim = stats.coffeeClaimHistory.find((c) => c.id === claimId);

    if (!claim) {
      return res.status(404).json({ success: false, message: "Claim not found." });
    }

    claim.notes = notes;
    await stats.save();

    res.json({ success: true, claimId, notes });
  } catch (error) {
    console.error("updateClaimNotes error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
 