import mongoose from "mongoose";
import SyllabusNode from "../models/SyllabusNode.js";
import Subject from "../models/Subject.js";

// ─── GET /api/syllabus/subjects ───────────────────────────────────────────────
// Returns all 6 subjects with aggregated completion stats.
export async function getSubjects(req, res) {
  try {
    const [subjects, stats] = await Promise.all([
      Subject.find().sort({ order: 1 }).lean(),
      SyllabusNode.aggregate([
        {
          $group: {
            _id: "$subjectId",
            total: { $sum: 1 },
            completed: { $sum: { $cond: ["$completed", 1, 0] } },
          },
        },
      ]),
    ]);

    const statsMap = {};
    stats.forEach((s) => {
      statsMap[s._id.toString()] = s;
    });

    const result = subjects.map((sub) => {
      const s = statsMap[sub._id.toString()] ?? { total: 0, completed: 0 };
      const percent = s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0;
      return {
        _id: sub._id,
        name: sub.name,
        slug: sub.slug,
        color: sub.color,
        icon: sub.icon,
        order: sub.order,
        total: s.total,
        completed: s.completed,
        pending: s.total - s.completed,
        percent,
      };
    });

    res.json({ subjects: result });
  } catch (err) {
    console.error("getSubjects error:", err);
    res.status(500).json({ message: "Failed to fetch subjects." });
  }
}

// ─── GET /api/syllabus/subjects/:slug/tree ────────────────────────────────────
// Returns flat node list for one subject. Client-side hydrates the tree.
export async function getSubjectTree(req, res) {
  try {
    const { slug } = req.params;
    const subject = await Subject.findOne({ slug }).lean();
    if (!subject) return res.status(404).json({ message: "Subject not found." });

    const nodes = await SyllabusNode.find({ subjectId: subject._id })
      .sort({ order: 1 })
      .lean();

    res.json({ subject, nodes });
  } catch (err) {
    console.error("getSubjectTree error:", err);
    res.status(500).json({ message: "Failed to fetch subject tree." });
  }
}

// ─── GET /api/syllabus/search?q=&subject= ────────────────────────────────────
// Full-text search on node titles. Returns nodes with ancestor path populated.
export async function searchNodes(req, res) {
  try {
    const { q, subject } = req.query;
    if (!q || q.trim().length < 2) return res.json({ nodes: [] });

    const filter = { $text: { $search: q.trim() } };
    if (subject) filter.subjectSlug = subject;

    const nodes = await SyllabusNode.find(filter, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(30)
      .lean();

    res.json({ nodes });
  } catch (err) {
    console.error("searchNodes error:", err);
    res.status(500).json({ message: "Search failed." });
  }
}

// ─── PATCH /api/syllabus/nodes/:nodeId/toggle ─────────────────────────────────
// Toggles completion. Cascades to descendants (if completing) or ancestors (if unchecking).
export async function toggleNode(req, res) {
  try {
    const { nodeId } = req.params;
    const node = await SyllabusNode.findById(nodeId).lean();
    if (!node) return res.status(404).json({ message: "Node not found." });

    const newCompleted = !node.completed;
    const now = new Date();
    const updatedIds = [node._id.toString()];

    // Always update the clicked node itself
    await SyllabusNode.findByIdAndUpdate(nodeId, {
      completed: newCompleted,
      completedAt: newCompleted ? now : null,
    });

    if (newCompleted) {
      // Mark all descendants complete
      const descendants = await SyllabusNode.find(
        { path: new mongoose.Types.ObjectId(nodeId) },
        { _id: 1 },
      ).lean();

      if (descendants.length > 0) {
        await SyllabusNode.updateMany(
          { path: new mongoose.Types.ObjectId(nodeId) },
          { completed: true, completedAt: now },
        );
        descendants.forEach((d) => updatedIds.push(d._id.toString()));
      }
    } else {
      // Unmark all ancestors
      if (node.path?.length > 0) {
        await SyllabusNode.updateMany(
          { _id: { $in: node.path } },
          { completed: false, completedAt: null },
        );
        node.path.forEach((id) => updatedIds.push(id.toString()));
      }

      // Also unmark all descendants (so unchecking a section clears its children too)
      const descendants = await SyllabusNode.find(
        { path: new mongoose.Types.ObjectId(nodeId) },
        { _id: 1 },
      ).lean();

      if (descendants.length > 0) {
        await SyllabusNode.updateMany(
          { path: new mongoose.Types.ObjectId(nodeId) },
          { completed: false, completedAt: null },
        );
        descendants.forEach((d) => updatedIds.push(d._id.toString()));
      }
    }

    res.json({ updatedIds, completed: newCompleted });
  } catch (err) {
    console.error("toggleNode error:", err);
    res.status(500).json({ message: "Failed to toggle node." });
  }
}

// ─── PATCH /api/syllabus/subjects/:subjectId/reset ────────────────────────────
export async function resetSubject(req, res) {
  try {
    const { subjectId } = req.params;
    const result = await SyllabusNode.updateMany(
      { subjectId: new mongoose.Types.ObjectId(subjectId) },
      { completed: false, completedAt: null },
    );
    res.json({ modifiedCount: result.modifiedCount });
  } catch (err) {
    console.error("resetSubject error:", err);
    res.status(500).json({ message: "Failed to reset subject." });
  }
}

// ─── PATCH /api/syllabus/nodes/:nodeId/notes ──────────────────────────────────
export async function updateNotes(req, res) {
  try {
    const { nodeId } = req.params;
    const { notes } = req.body;
    await SyllabusNode.findByIdAndUpdate(nodeId, { notes: notes ?? "" });
    res.json({ success: true });
  } catch (err) {
    console.error("updateNotes error:", err);
    res.status(500).json({ message: "Failed to save notes." });
  }
}
