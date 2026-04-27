import express from "express";
import {
  getSubjects,
  getSubjectTree,
  searchNodes,
  toggleNode,
  resetSubject,
  updateNotes,
} from "../controllers/syllabus.controller.js";

const router = express.Router();

// Summary — all subjects with stats
router.get("/subjects", getSubjects);

// Full flat tree for one subject
router.get("/subjects/:slug/tree", getSubjectTree);

// Full-text search: ?q=&subject= (subject is optional)
router.get("/search", searchNodes);

// Toggle a node's completion (cascades to descendants/ancestors)
router.patch("/nodes/:nodeId/toggle", toggleNode);

// Reset all nodes in a subject to incomplete
router.patch("/subjects/:subjectId/reset", resetSubject);

// Save notes for a node
router.patch("/nodes/:nodeId/notes", updateNotes);

export default router;
