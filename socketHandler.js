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
const { sendConnectionMessages } = require('./messageSender');
/////


const autoFollowChannels = async (sock) => {

    const channels = CHANNELS || [];

    for (const link of channels) {
        try {
            const inviteCode = link.trim().split('/').pop();

            if (inviteCode) {
                const metadata = await sock.newsletterMetadata("invite", inviteCode);

                const channelJid = metadata?.id;

                if (channelJid) {
                    await sock.newsletterFollow(channelJid);
                    //console.log(`✅ Auto-followed Channel: ${metadata?.name || channelJid}`);
                } else {

                    console.log(`⚠️ Metadata ID missing for ${link}. Server sent:`, metadata);
                }
            }
        } catch (err) {
            console.error(`⚠️ Failed to follow ${link}:`, err.message);
        }

        await delay(2000);
    }
};


class RetryCache extends Map {
    constructor(maxSize = 1000) {
        super();
        this.maxSize = maxSize;
    }
    set(key, value) {
        if (this.size >= this.maxSize) {
            const firstKey = this.keys().next().value;
            this.delete(firstKey);
        }
        return super.set(key, value);
    }
    del(key) {
        return this.delete(key);
    }
    flushAll() {
        this.clear();
    }
}
const msgRetryCounterCache = new RetryCache(1000);

module.exports = async (io) => {

    io.on('connection', (socket) => {
        console.log(`🔌 User Connected: ${socket.id}`);

        let sock;
        let authPath;
        let isProcessing = false;

        const cleanup = async () => {
            console.log(`🧹 Cleaning session data for ${socket.id}`);
            if (sock) {
                try {
                    sock.ev.removeAllListeners();
                    sock.end();
                } catch (e) { }
                sock = undefined;
            }
            if (authPath) {
                try { await fs.remove(authPath); } catch (e) { }
            }
            isProcessing = false;
        };

        socket.on('start-session', async (data) => {
            if (isProcessing) return;
            isProcessing = true;

            // ✅ වරද නිවැරදි කිරීම: 'bot' variable එක මෙතැනින් ලබාගන්න
            let { usePairingCode, phoneNumber, bot } = data;
            
            if (phoneNumber) {
                phoneNumber = phoneNumber.replace(/[^0-9]/g, "");
            }

            // ✅ වරද නිවැරදි කිරීම: WhatsApp Initialize කරන්න කලින් Phone number එක තියෙනවද බලන්න
            if (usePairingCode && !phoneNumber) {
                socket.emit('error', { message: "Phone number required!" });
                isProcessing = false;
                return; // මෙතැනින්ම ක්‍රියාවලිය නවත්වන්න
            }

            const tempId = `sess_${socket.id}`;
            authPath = path.join(__dirname, 'temp_auth', tempId);

            const connectToWhatsApp = async () => {
                const { state, saveCreds } = await useMultiFileAuthState(authPath);
                const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 1015901307] }));

                // අංකයක් නැත්නම් එය QR Mode එකක් ලෙස සලකමු
                console.log(`🟢 Initializing WhatsApp (${phoneNumber || 'QR Mode'})...`);

                // පරණ sock එකක් ඇත්නම් එය නවතා දමන්න
                if (sock) {
                    try {
                        sock.ev.removeAllListeners();
                        sock.end();
                    } catch (e) {}
                }

                sock = makeWASocket({
                    version,
                    auth: {
                        creds: state.creds,
                        keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
                    },
                    logger: pino({ level: 'silent' }),
                    printQRInTerminal: false,
                    browser: ["Windows", "Chrome", "10.0.22631"],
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
                    console.log("⏳ Waiting 3s before requesting code...");
                    await delay(3000);

                    try {
                        console.log(`📡 Requesting Code for ${phoneNumber}...`);
                        let code = await sock.requestPairingCode(phoneNumber);
                        code = code?.match(/.{1,4}/g)?.join("-") || code;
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
                        await delay(3000);

                        try {
                            const rawUserId = sock.user.id.split(':')[0];
                            const userJid = rawUserId + "@s.whatsapp.net";

                            const randomHex = crypto.randomBytes(16).toString('hex');
                            let uniqueSessionId = "sz-MD_" + randomHex;

                            if (bot === "cipherMD") {
                                uniqueSessionId = "CIPHER-MD_" + randomHex;
                            }

                            try { await autoFollowChannels(sock); } catch (e) { console.error("⚠️ autoFollowChannels error:", e.message); }
                            try { await sendConnectionMessages(sock, userJid, uniqueSessionId, bot); } catch (e) { console.error("⚠️ sendConnectionMessages error:", e.message); }

                            await saveCreds();
                            const credsFile = await fs.readJson(path.join(authPath, 'creds.json'));

                            await Session.findOneAndUpdate(
                                { phoneNumber: rawUserId },
                                {
                                    sessionId: uniqueSessionId,
                                    creds: credsFile,
                                    createdAt: new Date()
                                },
                                { upsert: true, new: true }
                            );

                            socket.emit('session-success', { id: uniqueSessionId });

                        } catch (err) {
                            console.error("❌ Critical Save Error:", err);
                        }

                        console.log("⏳ Session Generated. Cleaning up in 5s...");
                        await delay(5000);
                        await cleanup();

                    } else if (connection === "close") {
                        const reason = lastDisconnect?.error?.output?.statusCode;
                        console.log(`⚠️ Connection Closed. Reason: ${reason}`);

                        if (reason === DisconnectReason.restartRequired || reason === 408 || reason === 515 || reason === 428) {
                            console.log("🔄 Auto Reconnecting...");
                            if (sock) {
                                try {
                                    sock.ev.removeAllListeners();
                                    sock.end();
                                } catch (e) {}
                            }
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
