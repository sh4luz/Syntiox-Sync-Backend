const express = require('express');
const app = express();
const http = require('http');
const { Server } = require("socket.io");
const mongoose = require('mongoose');
const cors = require('cors');

// අර අපි හදපු ෆයිල් ටික මෙතනට import කරගන්නවා
const config = require('./config');
const Session = require('./sessionModel');
const socketHandler = require('./socketHandler');

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connect
mongoose.connect(config.MONGO_URI)
    .then(() => console.log("✅ DB Connected Successfully"))
    .catch((err) => console.log("❌ DB Connection Error:", err.message));

// Socket Logic එක අර වෙනම ෆයිල් එකෙන් රන් කරනවා
socketHandler(io);

// API Endpoint
app.get('/api/session', async (req, res) => {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: "No ID" });
    try {
        const data = await Session.findOne({ sessionId: id });
        if (!data) return res.status(404).json({ error: "Not Found" });
        res.json(data.creds);
    } catch (e) {
        res.status(500).json({ error: "DB Error" });
    }
});

app.get('/', (req, res) => res.status(200).send('SH4LU AURA GATEWAY RUNNING 🚀'));

if (!server.listening) {
    server.listen(config.PORT, () => {
        console.log(`🚀 SH4LU AURA Running on Port ${config.PORT}`);
    });
}
