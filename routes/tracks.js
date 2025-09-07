import express from "express";
import db from "../db/index.js";

const router = express.Router();

// GET /tracks - all tracks
router.get("/", async (req, res) => {
  try {
    const result = await db.query("SELECT id, name, duration_ms FROM tracks");
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /tracks/:id - track by ID
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return res.status(400).json({ error: "Track ID must be a number" });
  }

  try {
    const result = await db.query(
      "SELECT id, name, duration_ms FROM tracks WHERE id = $1",
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Track not found" });
    }
    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
