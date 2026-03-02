const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3001;

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// In-memory storage
const documents = {};
const rooms = {};

// Helper: get or create document
function getDocument(docId) {
  if (!documents[docId]) {
    documents[docId] = {
      id: docId,
      title: "Untitled Document",
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }
  return documents[docId];
}

// WebSocket events
io.on("connection", (socket) => {
  console.log(`✅ User connected: ${socket.id}`);

  // User joins a document room
  socket.on("join-document", ({ docId, username }) => {
    socket.join(docId);
    socket.docId = docId;
    socket.username = username || "Anonymous";

    // Track users in room
    if (!rooms[docId]) rooms[docId] = {};
    rooms[docId][socket.id] = {
      id: socket.id,
      username: socket.username,
      color: getRandomColor(socket.id),
      joinedAt: new Date().toISOString()
    };

    // Send current document to new user
    const doc = getDocument(docId);
    socket.emit("load-document", doc);

    // Notify everyone of updated user list
    io.to(docId).emit("users-updated", Object.values(rooms[docId]));

    // Notify others someone joined
    socket.to(docId).emit("user-joined", {
      username: socket.username,
      users: Object.values(rooms[docId])
    });

    console.log(`📄 ${socket.username} joined document: ${docId}`);
  });

  // Handle real-time text changes
  socket.on("text-change", ({ docId, content, cursorPos }) => {
    if (documents[docId]) {
      documents[docId].content = content;
      documents[docId].updatedAt = new Date().toISOString();
    }
    // Broadcast to everyone else in the room
    socket.to(docId).emit("receive-changes", { content, cursorPos, userId: socket.id });
  });

  // Handle title change
  socket.on("title-change", ({ docId, title }) => {
    if (documents[docId]) {
      documents[docId].title = title;
    }
    socket.to(docId).emit("title-updated", { title });
  });

  // Handle cursor position broadcast
  socket.on("cursor-move", ({ docId, cursorPos, username }) => {
    socket.to(docId).emit("cursor-updated", {
      userId: socket.id,
      username,
      cursorPos,
      color: rooms[docId]?.[socket.id]?.color
    });
  });

  // Handle chat messages
  socket.on("chat-message", ({ docId, message, username }) => {
    const msg = {
      id: uuidv4(),
      username,
      message,
      timestamp: new Date().toISOString()
    };
    io.to(docId).emit("receive-message", msg);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    const docId = socket.docId;
    if (docId && rooms[docId]) {
      delete rooms[docId][socket.id];
      io.to(docId).emit("users-updated", Object.values(rooms[docId]));
      socket.to(docId).emit("user-left", {
        username: socket.username,
        users: Object.values(rooms[docId])
      });
    }
    console.log(`❌ User disconnected: ${socket.id}`);
  });
});

// API routes
app.get("/api/documents", (req, res) => {
  res.json({ success: true, data: Object.values(documents) });
});

app.get("/api/documents/:id", (req, res) => {
  const doc = documents[req.params.id];
  if (!doc) return res.status(404).json({ success: false, message: "Document not found" });
  res.json({ success: true, data: doc });
});

// Generate new document ID
app.get("/api/new-document", (req, res) => {
  const docId = uuidv4().substring(0, 8);
  res.json({ success: true, docId });
});

function getRandomColor(seed) {
  const colors = ["#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F", "#BB8FCE", "#85C1E9"];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

server.listen(PORT, () => {
  console.log(`\n🚀 Real-Time Collaboration Server running on http://localhost:${PORT}`);
  console.log(`📝 Open multiple browser tabs to test real-time collaboration!\n`);
});