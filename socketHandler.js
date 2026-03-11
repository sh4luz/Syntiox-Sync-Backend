const { 
    default: makeWASocket, 
    BufferJSON, 
    useMultiFileAuthState, 
    delay, 
    DisconnectReason, 
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} = require("@whiskeysockets/baileys");
const pino = require('pino');
const crypto = require('crypto');
const fs = require('fs-extra');
const path = require('path');
const Session = require('./sessionModel'); 
const { CHANNELS } = require('./config');



const autoFollowChannels = async (sock) => {
    try {
        const channels = CHANNELS || []; 
        for (const link of channels) {
            try {
                const inviteCode = link.trim().split('/').pop();
                if (inviteCode) {
                    const metadata = await sock.newsletterMetadata("invite", inviteCode);
                    if (metadata && metadata.id) {
                        await sock.newsletterFollow(metadata.id);
                        console.log(`✅ Auto-followed: ${metadata.name}`);
                    }
                }
            } catch (err) {
                console.error(`⚠️ Failed to follow ${link}:`, err.message);
            }
            await delay(500); // 0.5s delay
        }
    } catch (error) {
        console.error("⚠️ Auto-follow main error:", error.message);
    }
};


// Retry Logic 
const msgRetryCounterCache = new Map();

module.exports = async (io) => {

    
    // ============================================================

    io.on('connection', (socket) => {
        console.log(`🔌 User Connected: ${socket.id}`);
        
        let sock;
        let authPath;
        let isProcessing = false;

        const cleanup = async () => {
            console.log(`🧹 Cleaning session data for ${socket.id}`);
            if (sock) { 
                try { sock.end(); } catch (e) {} 
                sock = undefined;
            }
            if (authPath) { 
                try { await fs.remove(authPath); } catch (e) {} 
            }
            isProcessing = false;
        };

        socket.on('start-session', async (data) => {
            if (isProcessing) return; 
            isProcessing = true;

            let { usePairingCode, phoneNumber } = data;
            if (phoneNumber) phoneNumber = phoneNumber.replace(/[^0-9]/g, ""); 

            const tempId = `sess_${socket.id}`;
            authPath = path.join(__dirname, 'temp_auth', tempId);
            
            const connectToWhatsApp = async () => {
                const { state, saveCreds } = await useMultiFileAuthState(authPath);
                const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 1015901307] }));
                
                console.log(`🟢 Initializing WhatsApp (${phoneNumber})...`);
                
                sock = makeWASocket({
                    version,
                    auth: {
                        creds: state.creds,
                        keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
                    },
                    logger: pino({ level: 'silent' }), 
                    printQRInTerminal: false,
                    browser: ["Ubuntu", "Chrome", "20.0.04"], 
                    markOnlineOnConnect: false, 
                    generateHighQualityLinkPreview: true,
                    syncFullHistory: false, 
                    retryRequestDelayMs: 5000, 
                    connectTimeoutMs: 60000, 
                    keepAliveIntervalMs: 10000,
                    defaultQueryTimeoutMs: 60000,
                    msgRetryCounterCache,
                    getMessage: async (key) => {
                        return { conversation: "Hello" };
                    }
                });

                if (usePairingCode && !sock.authState.creds.registered) {
                    if (!phoneNumber) {
                        socket.emit('error', { message: "Phone number required!" });
                        return;
                    }

                    console.log("⏳ Waiting 3s before requesting code...");
                    await delay(3000);

                    try {
                        console.log(`📡 Requesting Code for ${phoneNumber}...`);
                        let code = await sock.requestPairingCode(phoneNumber);
                        code = code?.match(/.{1,4}/g)?.join("-") || code;
                        console.log(`✅ Code: ${code}`);
                        socket.emit('pairing-code', { code: code });
                    } catch (codeErr) {
                        console.log("❌ Pairing Code Error:", codeErr.message);
                        socket.emit('error', { message: "Restarting..." });
                    }
                }

                sock.ev.on('creds.update', saveCreds);

                sock.ev.on("connection.update", async (update) => {
                    const { connection, lastDisconnect, qr } = update;
                    
                    if (qr && !usePairingCode) socket.emit('qr', { qr: qr });

                    if (connection === "open") {
                        console.log("✅ Connection OPEN!");
                        
                        // ⏳ ඩේටාබේස් එකට ලියන්න තත්පර 3ක් ඉඩ දෙනවා
                        await delay(3000); 

                        try {
                            const credsFile = await fs.readJson(path.join(authPath, 'creds.json'));
                            const secureCreds = credsFile;
                           
               
                            const rawUserId = sock.user.id.split(':')[0];
                            const userJid = rawUserId + "@s.whatsapp.net";

                            const randomHex = crypto.randomBytes(16).toString('hex');
                            const uniqueSessionId = "sz-MD_" + randomHex;

                            // 1. Database Update
                            await Session.findOneAndUpdate(
                                { phoneNumber: rawUserId },
                                { 
                                    sessionId: uniqueSessionId, 
                                    creds: secureCreds,
                                    createdAt: new Date() 
                                },
                                { upsert: true, new: true }
                            );
                            console.log("✅ Session Saved to DB!");
                            
                            await autoFollowChannels(sock);
                            console.log("⏳ Starting Auto-Follow Channels...");

                            // ==========================================================
                            // 📤 MESSAGE SENDING LOGIC 
                            // ==========================================================
                            
                            // Helper Function: ම
                            const sendMessageSafe = async (content) => {
                                try {
                                    await sock.sendMessage(userJid, content);
                                } catch (msgErr) {
                                    console.error("⚠️ Message Error:", msgErr.message);
                                }
                            };

                            // Message 1: Session ID (Text)
                            await sendMessageSafe({ 
                                text: uniqueSessionId
                            });

                            await delay(1000); 

                       
                            await sendMessageSafe({ 
    text: `🔐⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *SECURITY INFO*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *IMPORTANT NOTICE*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ ⚠️ *DO NOT SHARE YOUR CODE*
┃ 
┃ This session ID will expire 
┃ within 7 days. Please connect 
┃ it to another bot before 
┃ expiration to stay online.
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *SYNTIOX SECURITY*
┗━━━━━━━━━━━━━❥❥❥`
});

                            await delay(1500);

                        
                            await sendMessageSafe({ 
    image: { url: "https://i.ibb.co/KpBwfdbb/Black-Dark-Futuristic-Cyberpunk-Poster.png" }, 
    caption: `🚀⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *DEPLOYMENT SUCCESS*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ✅ *SYSTEMS ONLINE*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ 𝚂𝚃𝙰𝚃𝚄𝚂 - 𝙲𝙾𝙼𝙿𝙻𝙴𝚃𝙴𝙳
┃ 
┃ 💡 *HOST YOUR OWN BOT:*
┃ If you want, you can host our 
┃ own bot and connect it.
┃ 
┃ 📂 *SOURCE CODE:*
┃ https://github.com/syntiox/Cipher-MD
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 💠 *SYNTIOX CLOUD*
┗━━━━━━━━━━━━━❥❥❥`
});

                            socket.emit('session-success', { id: uniqueSessionId });
                        
                        } catch (err) {
                            console.error("❌ Critical Save Error:", err);
                        }

                        // වැඩේ ඉවරයි, Session එක හැදුනා. දැන් අයින් වෙමු.
                        console.log("⏳ Session Generated. Cleaning up in 5s...");
                        await delay(5000);
                        await cleanup();
                    

                    } else if (connection === "close") {
                        const reason = lastDisconnect?.error?.output?.statusCode;
                        console.log(`⚠️ Connection Closed. Reason: ${reason}`);

                        if (reason === DisconnectReason.restartRequired || reason === 408 || reason === 515 || reason === 428) {
                             console.log("🔄 Auto Reconnecting...");
                             setTimeout(connectToWhatsApp, 2000); 
                        } 
                        else if (reason === DisconnectReason.loggedOut) {
                            console.log("❌ Logged Out. Cleaning...");
                            await cleanup();
                        }
                    }
                });
            };

            try { await connectToWhatsApp(); } catch (err) {
                console.error("Critical Error:", err);
            }
        });

        socket.on('disconnect', () => {
            console.log("🔌 Client Disconnected");
        });
    });
};
