/**
 * requireJournalKey
 *
 * Reads the `x-journal-key` request header and compares it to the
 * JOURNAL_SECRET_KEY environment variable.  Returns 401 on any mismatch.
 *
 * Usage:
 *   import { requireJournalKey } from "../middleware/requireJournalKey.js";
 *   router.use(requireJournalKey);  // apply to entire router
 *   // or per-route:
 *   router.get("/entries", requireJournalKey, handler);
 */
export const requireJournalKey = (req, res, next) => {
  const provided = req.headers["x-journal-key"];
  const expected = process.env.JOURNAL_SECRET_KEY;

  if (!expected) {
    console.error("[Journal] JOURNAL_SECRET_KEY is not set in .env");
    return res.status(500).json({ success: false, message: "Server misconfiguration." });
  }

  if (!provided || provided !== expected) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Invalid or missing journal key.",
    });
  }

  next();
};
