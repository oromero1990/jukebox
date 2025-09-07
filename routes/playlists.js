import express from "express";
import db from "../db/index.js";

const router = express.Router();

// GET /playlists - all playlists
router.get("/", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id, name, description FROM playlists"
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /playlists/:id - single playlist
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (isNaN(id))
    return res.status(400).json({ error: "Playlist ID must be a number" });

  try {
    const result = await db.query(
      "SELECT id, name, description FROM playlists WHERE id = $1",
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Playlist not found" });

    res.status(200).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /playlists/:id/tracks - all tracks in a playlist
router.get("/:id/tracks", async (req, res) => {
  const { id } = req.params;
  if (isNaN(id))
    return res.status(400).json({ error: "Playlist ID must be a number" });

  try {
    const playlist = await db.query("SELECT id FROM playlists WHERE id = $1", [
      id,
    ]);
    if (playlist.rows.length === 0)
      return res.status(404).json({ error: "Playlist not found" });

    const result = await db.query(
      `SELECT t.id, t.name, t.duration_ms
       FROM playlists_tracks pt
       JOIN tracks t ON pt.track_id = t.id
       WHERE pt.playlist_id = $1`,
      [id]
    );
    res.status(200).json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /playlists - create new playlist
router.post("/", async (req, res) => {
  const { name, description } = req.body || {};

  if (!req.body)
    return res.status(400).json({ error: "Request body is missing" });
  if (!name || !description)
    return res
      .status(400)
      .json({ error: "Missing required fields: name, description" });

  try {
    const result = await db.query(
      "INSERT INTO playlists (name, description) VALUES ($1, $2) RETURNING id, name, description",
      [name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /playlists/:id/tracks - add track to playlist
router.post("/:id/tracks", async (req, res) => {
  const { id } = req.params;
  const { trackId } = req.body || {};

  if (isNaN(id))
    return res.status(400).json({ error: "Playlist ID must be a number" });
  if (!req.body)
    return res.status(400).json({ error: "Request body is missing" });
  if (!trackId)
    return res.status(400).json({ error: "Missing required field: trackId" });
  if (isNaN(trackId))
    return res.status(400).json({ error: "Track ID must be a number" });

  try {
    // playlist exists?
    const playlist = await db.query("SELECT * FROM playlists WHERE id = $1", [
      id,
    ]);
    if (playlist.rows.length === 0)
      return res.status(404).json({ error: "Playlist not found" });

    // track exists?
    const track = await db.query("SELECT * FROM tracks WHERE id = $1", [
      trackId,
    ]);
    if (track.rows.length === 0)
      return res.status(400).json({ error: "Track not found" });

    // duplicate?
    const dup = await db.query(
      "SELECT * FROM playlists_tracks WHERE playlist_id = $1 AND track_id = $2",
      [id, trackId]
    );
    if (dup.rows.length > 0)
      return res.status(400).json({ error: "Track already in playlist" });

    // insert
    const result = await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES ($1, $2) RETURNING *",
      [id, trackId]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
