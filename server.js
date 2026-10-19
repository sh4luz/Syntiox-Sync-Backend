require('dotenv').config();
const express = require('express');
const app = express();
const http = require('http');
const { Server } = require("socket.io");
const mongoose = require('mongoose');
const cors = require('cors');

const config = require('./config');
const Session = require('./sessionModel');
const socketHandler = require('./socketHandler');


const ALLOWED_URLS = [
  "https://syntiox-sync.vercel.app",
  "https://cipher-md.vercel.app",
  "https://cipher-md.syntiox.top",
  "md.s4z.top"
];

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ALLOWED_URLS,
        methods: ["GET", "POST"]
    }
});


app.use(cors({
    origin: ALLOWED_URLS
}));

app.use((req, res, next) => {
    const origin = req.headers.origin || req.headers.referer;
    const isAllowed = ALLOWED_URLS.some(url => origin && origin.startsWith(url));

    if (origin && isAllowed) {
        next();
    } else if (!origin && req.path === '/') {
        next();
    } else {
        return res.status(403).send('Access Denied: Unauthorized Origin');
    }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connect
mongoose.connect(config.MONGO_URI)
    .then(async () => {
        console.log("✅ DB Connected Successfully");

        try {
            await Session.deleteMany({});
            console.log("🔥 Old Sessions Cleared from DB Successfully!");
        } catch (err) {
            console.log("❌ Cleanup Error:", err.message);
        }
    })
    .catch((err) => console.log("❌ DB Connection Error:", err.message));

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
