const { 
    default: makeWASocket, 
    BufferJSON, 
    useMultiFileAuthState, 
    delay, 
    DisconnectReason, 
    fetchLatestBaileysVersion 
} = require("@whiskeysockets/baileys");
const pino = require('pino');
const fs = require('fs-extra');
const path = require('path');
const Session = require('./sessionModel'); // අපි හැදුව අනිත් ෆයිල් එක

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log(`🔌 User Connected: ${socket.id}`);
        let sock;
        let authPath;
        let isRestarting = false; 

        const cleanup = async () => {
            if (isRestarting) return; 
            console.log(`🧹 Cleaning session for ${socket.id}`);
            if (sock) { try { sock.end(); } catch (e) {} }
            if (authPath) { try { await fs.remove(authPath); } catch (e) {} }
        };

        socket.on('start-session', async (data) => {
            let { usePairingCode, phoneNumber } = data;
            if (phoneNumber) phoneNumber = phoneNumber.replace(/[^0-9]/g, ""); 

            const tempId = `sess_${socket.id}`;
            authPath = path.join(__dirname, 'temp_auth', tempId);
            
            const connectToWhatsApp = async () => {
                const { state, saveCreds } = await useMultiFileAuthState(authPath);
                const { version } = await fetchLatestBaileysVersion();
                
                console.log("🟢 Initializing Socket...");
                
                sock = makeWASocket({
                    version,
                    auth: state,
                    printQRInTerminal: false,
                    logger: pino({ level: "silent" }),
                    browser: ["Ubuntu", "Chrome", "20.0.04"],
                    generateHighQualityLinkPreview: true, // Link preview ඕන නිසා true කළා
                    syncFullHistory: false, 
                    markOnlineOnConnect: false,
                    connectTimeoutMs: 60000,
                    keepAliveIntervalMs: 10000, 
                    retryRequestDelayMs: 5000,
                });

                if (usePairingCode && !sock.authState.creds.registered && !isRestarting) {
                    if (!phoneNumber) {
                        socket.emit('error', { message: "Phone number required!" });
                        return;
                    }
                    console.log("⏳ Waiting for socket stability (5s)...");
                    await delay(5000); 

                    try {
                        console.log(`📡 Requesting Code for ${phoneNumber}...`);
                        const code = await sock.requestPairingCode(phoneNumber);
                        console.log(`✅ Code: ${code}`);
                        socket.emit('pairing-code', { code: code });
                    } catch (codeErr) {
                        console.log("❌ Pairing Code Error:", codeErr.message);
                        socket.emit('error', { message: "Failed to get code. Retrying..." });
                    }
                }

                sock.ev.on('creds.update', saveCreds);

                sock.ev.on("connection.update", async (update) => {
                    const { connection, lastDisconnect, qr } = update;
                    
                    if (qr && !usePairingCode) {
                        socket.emit('qr', { qr: qr });
                    }

                    if (connection === "open") {
                        console.log("✅ Connection OPEN!");
                        isRestarting = false; 
                        
                        console.log("⏳ Waiting 10s for Final Keys to Sync...");
                        await delay(10000); 

                        try {
                            const credsFile = await fs.readJson(path.join(authPath, 'creds.json'));
                            const secureCreds = JSON.parse(JSON.stringify(credsFile, BufferJSON.replacer));
                            const userPhone = sock.user.id.split(':')[0]; 
                            const uniqueSessionId = "sz-MD_" + Buffer.from(userPhone).toString('base64');

                            // 1. Database Save
                            await Session.findOneAndUpdate(
                                { phoneNumber: userPhone },
                                { sessionId: uniqueSessionId, creds: secureCreds, createdAt: new Date() },
                                { upsert: true, new: true }
                            );
                            console.log("✅ Session Saved to DB!");
                            
                            // ============================================================
                            // 👇 මෙන්න උඹ ඉල්ලපු මැසේජ් 3 යවන කෑල්ල
                            // ============================================================

                            const myJid = sock.user.id; // තමන්ටම තමයි මේ මැසේජ් යන්නේ

                            // Message 01: Session ID එක
                            await sock.sendMessage(myJid, { 
                                text: `⚠️ *DO NOT SHARE THIS CODE*\n\nYour Session ID:\n\n*${uniqueSessionId}*\n\n_Powered by AURA Gateway_` 
                            });

                            // පොඩි delay එකක් (තත්පර 2ක්)
                            await delay(2000);

                            // Message 02: Image එකක් එක්ක Caption එකක්
                            // (මේ ලින්ක් එක උඹේ එකකට මාරු කරගන්න)
                            await sock.sendMessage(myJid, { 
                                image: { url: "https://telegra.ph/file/9b54d5d4d3f3f3f3f3f3f.jpg" }, 
                                caption: "🚀 *AURA BOT CONNECTED SUCCESSFULY*\n\nThank you for using our service." 
                            });

                            await delay(2000);

                            // Message 03: Group Link හෝ Channel Link එකක්
                            await sock.sendMessage(myJid, { 
                                text: "📢 *Join Our Official Channel:*\nhttps://whatsapp.com/channel/your-channel-link-here" 
                            });

                            // ============================================================
                            // 👆 මැසේජ් යැවීමේ කොටස අවසානයි
                            // ============================================================

                            socket.emit('session-success', { id: uniqueSessionId });
                        
                        } catch (err) {
                            console.error("❌ Error saving session:", err);
                            socket.emit('error', { message: "Error saving session" });
                        }

                        await delay(5000); // මැසේජ් යන්න ටිකක් වෙලා දීලා තමයි අයින් වෙන්නේ
                        isRestarting = false;
                        await cleanup();

                    } else if (connection === "close") {
                        const reason = lastDisconnect?.error?.output?.statusCode;
                        
                        if (reason === DisconnectReason.restartRequired) {
                            console.log("🔄 Restart Required...");
                            isRestarting = true;
                            setTimeout(connectToWhatsApp, 3000); 
                        } else if (reason !== DisconnectReason.loggedOut) {
                             console.log("⚠️ Connection Closed. Reason:", reason);
                             if (!isRestarting && !usePairingCode) await cleanup();
                        } else {
                            console.log("❌ Logged Out.");
                            await cleanup();
                        }
                    }
                });
            };

            try { await connectToWhatsApp(); } catch (err) {
                console.error(err);
                await cleanup();
            }
        });

        socket.on('disconnect', async () => {
            console.log("🔌 Socket Disconnected");
            isRestarting = false; 
            await cleanup();
        });
    });
};
