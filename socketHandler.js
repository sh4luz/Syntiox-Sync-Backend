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
const fs = require('fs-extra');
const path = require('path');
const Session = require('./sessionModel'); 



// Retry Logic එක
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

                            const uniqueSessionId = "sz-MD_" + Buffer.from(rawUserId).toString('base64');

                            // 1. Database Update
                            await Session.findOneAndUpdate(
                                { phoneNumber: rawUserId },
                                { 
                                    sessionId: uniqueSessionId, 
                                    creds: JSON.stringify(secureCreds, BufferJSON.replacer),
                                    createdAt: new Date() 
                                },
                                { upsert: true, new: true }
                            );
                            console.log("✅ Session Saved to DB!");

                            // ==========================================================
                            // 📤 MESSAGE SENDING LOGIC (FIXED)
                            // ==========================================================
                            
                            // Helper Function: මැසේජ් එකක් යවන්න බැරි වුනොත් Log එකක් දාලා ඊළඟ එකට යන්න
                            const sendMessageSafe = async (content) => {
                                try {
                                    await sock.sendMessage(userJid, content);
                                } catch (msgErr) {
                                    console.error("⚠️ Message Error:", msgErr.message);
                                }
                            };

                            // Message 1: Session ID (Text)
                            await sendMessageSafe({ 
                                text: `⚠️ *DO NOT SHARE THIS CODE*\n\nYour Session ID:\n\n*${uniqueSessionId}*\n\n_Powered by syntiox_` 
                            });

                            await delay(2000); 

                       
                            await sendMessageSafe({ 
                                image: { url: "https://i.ibb.co/KpBwfdbb/Black-Dark-Futuristic-Cyberpunk-Poster.png" }, 
                                caption: "🚀 *Your session has been completed.*\n\nThank you for using our service.\n\nhttps://syntiox.github.io/" 
                            });

                            await delay(2000);

                            // Message 3: Channel Link
                            await sendMessageSafe({ 
                                text: "📢 *Join Our Official Channels:*\nCipher_MD=\nhttps://whatsapp.com/channel/0029Vb6o3EiGJP8CoA3Olr28\n\nSyntiox=\nhttps://whatsapp.com/channel/0029VbCqPsRC1FuEMz7ICY1o" 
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
