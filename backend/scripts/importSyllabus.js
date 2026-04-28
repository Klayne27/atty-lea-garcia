import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { parse } from "csv-parse/sync";
import dotenv from "dotenv";
import SyllabusNode from "../models/SyllabusNode.js";
import Subject from "../models/Subject.js";

// ── .env lives at the project root, two levels up from server/scripts/
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── CSV files live at server/data/csvs/
const CSV_DIR = path.join(__dirname, "../data/csvs");

// ─── Subject definitions ──────────────────────────────────────────────────────
const SUBJECTS_DATA = [
  {
    name: "Criminal Law",
    slug: "criminal-law",
    file: "criminal-law.csv",
    color: "#C0666A",
    order: 1,
    icon: "gavel",
  },
  {
    name: "Labor Law",
    slug: "labor-law",
    file: "labor-law.csv",
    color: "#7A9E6F",
    order: 2,
    icon: "briefcase",
  },
  {
    name: "Political Law",
    slug: "political-law",
    file: "political-law.csv",
    color: "#C4874A",
    order: 3,
    icon: "landmark",
  },
  {
    name: "Civil Law",
    slug: "civil-law",
    file: "civil-law.csv",
    color: "#9f67c6",
    order: 4,
    icon: "book",
  },
  {
    name: "Commercial Law",
    slug: "commercial-law",
    file: "commercial-law.csv",
    color: "#5B7FA6",
    order: 5,
    icon: "building",
  },
  {
    name: "Remedial Law",
    slug: "remedial-law",
    file: "remedial-law.csv",
    color: "#4A9B8E",
    order: 6,
    icon: "scale",
  },
];

// ─── Label extractor ──────────────────────────────────────────────────────────
// Splits "A.  Some Title" into { label: "A", title: "Some Title" }
// Handles: (a), (1), I., II., A., a., 1., 2.
// Roman numerals are tried before single letters to correctly handle I., V., X. etc.
function extractLabelAndTitle(rawText) {
  const text = rawText.trim();
  const patterns = [
    /^(\([a-zA-Z0-9]+\))\s+(.*)/s, // (a), (1), (a1) — parenthesised
    /^([IVXivx]+)\.\s+(.*)/s, // I., II., iv. — roman numerals only (I V X used in bar exam)
    /^([A-Za-z])\.\s+(.*)/s, // A., B., a., b. — single letters
    /^([0-9]+)\.\s+(.*)/s, // 1., 2., 10. — numbers
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      return { label: match[1], title: match[2].trim() };
    }
  }
  // No label prefix found — the whole text is the title (e.g. subtitle rows like
  // "RPC Book 1 and Related Laws" or "Family Code of the Philippines...")
  return { label: "", title: text };
}

// ─── CSV import ───────────────────────────────────────────────────────────────
async function importCSV(filePath, subject) {
  if (!fs.existsSync(filePath)) {
    console.warn(`  ⚠️  File not found, skipping: ${filePath}`);
    return 0;
  }

  const fileContent = fs.readFileSync(filePath, "utf-8");
  const rawRecords = parse(fileContent, {
    skip_empty_lines: true,
    relax_column_count: true, // rows vary in column count (summary stats on row 1)
  });

  // ── Bug 3 fix: skip the header row (always row 0) ─────────────────────────
  const dataRecords = rawRecords.slice(1);

  // ── Bug 4 + 5 fix: expand dual-column rows into two normalised records ─────
  //
  // A "dual-column row" has content in BOTH col0 (section header) AND col1
  // (first child topic). We need to emit two nodes: the section, then the child.
  //
  // Examples:
  //   ["IV. PROVISIONAL REMEDIES", "        A.  Nature and Purpose", "FALSE"]
  //   ["V. PROPERTY, OWNERSHIP...", "A.  Property", "FALSE"]   ← col1 has 0 indent
  //
  // We normalise by forcing a minimum of 8 spaces (depth=1) on col1 when it has
  // no leading whitespace, so it becomes a proper child of the section.
  const expandedRecords = [];

for (const row of dataRecords) {
  const col0 = (row[0] ?? "").trim();
  const col1 = row[1] ?? "";
  const col1Trimmed = col1.trim();
  const col2 = (row[2] ?? "FALSE").trim().toUpperCase();
  const completed = col2 === "TRUE";

  if (col0 && col1Trimmed) {
    // Section header node (depth 0)
    expandedRecords.push({ raw0: col0, raw1: "", completed });
    // First child node — use col1Trimmed (0 spaces), formula will give depth 1
    expandedRecords.push({ raw0: "", raw1: col1Trimmed, completed });
  } else {
    expandedRecords.push({ raw0: col0, raw1: col1, completed });
  }
}

  // ── Build SyllabusNode documents ──────────────────────────────────────────
  await SyllabusNode.deleteMany({ subjectId: subject._id });

  const nodesToInsert = [];
  const ancestorStack = []; // items: { _id: ObjectId, depth: number }
  let orderCounter = 0;

  for (const record of expandedRecords) {
    const { raw0, raw1, completed } = record;

    let depth = 0;
    let rawText = "";

    if (raw0 && !raw1.trim()) {
      // Pure section header in col0 — always depth 0
      depth = 0;
      rawText = raw0;
    } else if (raw1.trim()) {
      // Topic in col1 — +1 offset because col1 items are always children of col0 items
      const leadingSpaces = raw1.search(/\S/);
      depth = Math.floor(Math.max(leadingSpaces, 0) / 8) + 1;
      rawText = raw1.trim();
    } else {
      continue;
    }

    if (!rawText) continue;

    const { label, title } = extractLabelAndTitle(rawText);

    // ── Bug 6 fix: pop by stored depth value, not by stack length ─────────
    // Pop all ancestors whose depth is >= current depth. The remaining top
    // of the stack is the correct parent.
    while (
      ancestorStack.length > 0 &&
      ancestorStack[ancestorStack.length - 1].depth >= depth
    ) {
      ancestorStack.pop();
    }

    const parentId =
      ancestorStack.length > 0 ? ancestorStack[ancestorStack.length - 1]._id : null;

    const newNodeId = new mongoose.Types.ObjectId();

    nodesToInsert.push({
      _id: newNodeId,
      subjectId: subject._id,
      subjectSlug: subject.slug,
      parentId,
      path: ancestorStack.map((a) => a._id), // full ancestor chain
      depth,
      order: orderCounter++, // ── Bug 8 fix: dedicated counter
      label,
      title,
      completed,
      completedAt: completed ? new Date() : null,
      notes: "",
    });

    ancestorStack.push({ _id: newNodeId, depth });
  }

  await SyllabusNode.insertMany(nodesToInsert, { ordered: false });
  console.log(`  ✅ ${subject.name}: ${nodesToInsert.length} nodes`);
  return nodesToInsert.length;
}

// ─── Entry point ──────────────────────────────────────────────────────────────
async function runImport() {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected!\n");

    // Upsert all 6 subjects
    console.log("📚 Upserting subjects...");
    const subjectDocs = {};
    for (const sub of SUBJECTS_DATA) {
      const doc = await Subject.findOneAndUpdate(
        { slug: sub.slug },
        {
          name: sub.name,
          slug: sub.slug,
          color: sub.color,
          order: sub.order,
          icon: sub.icon,
        },
        { upsert: true, returnDocument: "after" },
      );
      subjectDocs[sub.slug] = doc;
      console.log(`  ✓ ${sub.name}`);
    }

    // Import each CSV
    console.log("\n📥 Importing syllabi...");
    let totalNodes = 0;
    for (const sub of SUBJECTS_DATA) {
      const filePath = path.join(CSV_DIR, sub.file);
      const count = await importCSV(filePath, subjectDocs[sub.slug]);
      totalNodes += count;
    }

    console.log(`\n🎉 Import complete — ${totalNodes} total nodes across 6 subjects`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("💥 Fatal error:", err);
    process.exit(1);
  }
}

runImport();
