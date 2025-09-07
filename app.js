import express from "express";
import tracksRouter from "./routes/tracks.js";
import playlistsRouter from "./routes/playlists.js";

const app = express();

app.use(express.json());

// Mount routers
app.use("/tracks", tracksRouter);
app.use("/playlists", playlistsRouter);

// Root route
app.get("/", (req, res) => {
  res.send("🎶 Jukebox API is running!");
});

// Export for tests
export default app;

// Start server only if not in test mode
if (process.env.NODE_ENV !== "test") {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}
