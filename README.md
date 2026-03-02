# 🤝 Real-Time Collaboration Tool

**CODTECH Internship - Task 3**  
**Tech Stack:** Node.js, Express.js, Socket.IO, HTML/CSS/JS

---

## 🚀 Setup & Run

```bash
cd task3
npm install
npm start
```

Server runs at: **http://localhost:3001**

---

## 📁 Project Structure

```
task3/
├── server.js         # WebSocket + Express server
├── package.json
├── README.md
└── public/
    └── index.html    # Frontend UI
```

---

## ✨ Features

- **Real-time editing** — Multiple users edit the same document simultaneously
- **Live user list** — See who's online with colored avatars
- **Group chat** — Built-in chat panel for collaboration
- **Document sharing** — Share a link to invite others
- **Auto-save** — Content syncs instantly across all users
- **Formatting toolbar** — Bold, italic, headings, code blocks, lists
- **Word count** — Live word count display

---

## 🧪 How to Test Multi-User

1. Start the server: `npm start`
2. Open `http://localhost:3001` in **Browser Tab 1**
3. Enter your name and click **Create New Document**
4. Copy the URL and open it in **Browser Tab 2**
5. Enter a different name and click **Join Document**
6. Type in either tab — changes appear instantly in both!

---

## 🔌 WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-document` | Client → Server | Join a document room |
| `load-document` | Server → Client | Send current doc content |
| `text-change` | Client → Server | Broadcast text changes |
| `receive-changes` | Server → Client | Receive text changes |
| `title-change` | Client → Server | Update document title |
| `chat-message` | Client → Server | Send chat message |
| `receive-message` | Server → Client | Receive chat message |
| `users-updated` | Server → Client | Update online users list |

---

*CODTECH Internship Task 3 - Real-Time Collaboration Tool*