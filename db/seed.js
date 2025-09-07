import dotenv from "dotenv";
import db from "./index.js";

dotenv.config();

async function seed() {
  try {
    console.log("🌱 Resetting tables...");
    await db.query("DROP TABLE IF EXISTS playlists_tracks");
    await db.query("DROP TABLE IF EXISTS playlists");
    await db.query("DROP TABLE IF EXISTS tracks");

    // Recreate schema
    await db.query(`
      CREATE TABLE tracks (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        duration_ms INT NOT NULL
      );

      CREATE TABLE playlists (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL
      );

      CREATE TABLE playlists_tracks (
        id SERIAL PRIMARY KEY,
        playlist_id INT REFERENCES playlists(id) ON DELETE CASCADE,
        track_id INT REFERENCES tracks(id) ON DELETE CASCADE,
        UNIQUE (playlist_id, track_id)
      );
    `);

    console.log("🎶 Inserting tracks...");
    for (let i = 1; i <= 20; i++) {
      await db.query("INSERT INTO tracks (name, duration_ms) VALUES ($1, $2)", [
        `Track ${i}`,
        200000 + i * 1000, // fake durations ~200 sec
      ]);
    }

    console.log("📻 Inserting playlists...");
    for (let j = 1; j <= 10; j++) {
      await db.query(
        "INSERT INTO playlists (name, description) VALUES ($1, $2)",
        [`Playlist ${j}`, `Description for Playlist ${j}`]
      );
    }

    console.log("🔗 Linking some tracks to playlists...");
    await db.query(
      "INSERT INTO playlists_tracks (playlist_id, track_id) VALUES (1,1), (1,2), (2,3), (2,4)"
    );

    console.log("✅ Seeding complete!");
  } catch (err) {
    console.error("❌ Error seeding:", err);
  } finally {
    db.end();
  }
}

seed();
