const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const multer = require("multer");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Set up storage for uploaded videos
const storage = multer.diskStorage({
  destination: "video/",
  filename: (req, file, cb) => {
    // Saves every upload as movie.mp4 for the player to find
    cb(null, "movie.mp4");
  }
});
const upload = multer({ storage: storage });

app.use(express.static("public"));
app.use("/video", express.static("video"));

// Handle video uploads
app.post("/upload", upload.single("videoFile"), (req, res) => {
  res.send("Video uploaded successfully! Refresh the page to watch.");
});

wss.on("connection", (ws) => {
  ws.on("message", (msg) => {
    // Broadcast messages to all connected clients
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg.toString());
      }
    });
  });
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});