import Brief from "../models/Brief.js";

export const getBriefs = async (req, res) => {
  try {
    const briefs = await Brief.find().sort({ createdAt: -1 });
    res.json({ success: true, briefs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBrief = async (req, res) => {
  try {
    const { author, role, text, accent } = req.body;
    const brief = await Brief.create({ author, role, text, accent });

    res.status(201).json({ success: true, brief });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBrief = async (req, res) => {
  try {
    const brief = await Brief.findByIdAndDelete(req.params.id);
    if (!brief)
      return res.status(404).json({ success: false, message: "Brief not found" });

    res.json({ success: true, message: "Brief stricken from the record." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
