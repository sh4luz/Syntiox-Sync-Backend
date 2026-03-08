require('dotenv').config(); 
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


const ALLOWED_URL = "https://syntiox-sync.vercel.app";

const server = http.createServer(app);

// Socket.io වලට අදාළ URL එක විතරක් allow කිරීම
const io = new Server(server, {
    cors: { 
        origin: ALLOWED_URL, 
        methods: ["GET", "POST"] 
    }
});

// Express CORS වලට අදාළ URL එක විතරක් allow කිරීම
app.use(cors({
    origin: ALLOWED_URL
}));


// සර්වර් එක ඇතුළට request එකක් ආපු ගමන් ඒක Allowed URL එකෙන් නෙමෙයි නම් එන්නේ, 
// එතනින්ම connection එක cut කරලා දානවා. 
app.use((req, res, next) => {
    const origin = req.headers.origin || req.headers.referer;
    if (origin && origin.startsWith(ALLOWED_URL)) {
        next();
    } else if (!origin && req.path === '/') { 
       
        next();
    } else {
        // අනික් ඕනෑම එකක් Block කරනවා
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
