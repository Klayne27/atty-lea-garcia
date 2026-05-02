import { getStats } from "../lib/helpers.js";
import { v4 as uuidv4 } from "uuid";


export const getDocket = async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDocket = async (req, res) => {
  try {
    const { title, priority } = req.body;
    const stats = await getStats();
    const newItem = {
      id: uuidv4(),
      title,
      caseNumber: `CUSTOM-${Date.now()}`,
      completed: false,
      priority: priority || "MEDIUM",
    };
    stats.docket.push(newItem);
    await stats.save();

    res.status(201).json({ success: true, item: newItem, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleDocket = async (req, res) => {
  try {
    const stats = await getStats();
    const item = stats.docket.find((d) => d.id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found" });

    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date() : null;
    await stats.save();

    res.json({ success: true, item, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDocket = async (req, res) => {
  try {
    const stats = await getStats();
    stats.docket = stats.docket.filter((d) => d.id !== req.params.id);
    await stats.save();
    res.json({ success: true, docket: stats.docket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
