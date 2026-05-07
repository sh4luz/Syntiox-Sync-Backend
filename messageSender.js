const { delay } = require("@whiskeysockets/baileys");

const sendConnectionMessages = async (sock, userJid, uniqueSessionId, bot) => {
    // Helper Function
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

    if (bot === "cipherMD") {
        
        // Cipher MD - 1 වෙනි මැසේජ් එක 
        await sendMessageSafe({
            text: `🔐⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *CIPHER-MD WARNING*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ✅ *SUCCESSFULLY*
┃ *CONNECTED*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ ⚠️ *DO NOT SHARE*
┃ *YOUR SESSION ID*
┃ 
┃ Your bot has
┃ been connected 
┃ successfully. 
┃ Please DO NOT 
┃ share your 
┃ Session ID 
┃ with anyone. 
┃ It can be used 
┃ to access your 
┃ WhatsApp!
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *SECURITY CORE*
┗━━━━━━━━━━━━━❥❥❥`,
            contextInfo: {
                externalAdReply: {
                    title: "⚠️ SECURE YOUR SESSION",
                    body: "Do not share your Session ID",
                    thumbnailUrl: "https://i.ibb.co/Fqkx25c5/balloon-Minimalist-Desktop-Wallpaper-1.png",
                    sourceUrl: "https://cipher-md.vercel.app/",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        });

        await delay(1500);

        // Cipher MD - 2 වෙනි මැසේජ් එක 
        await sendMessageSafe({
            text: `🚀⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *DEPLOYMENT GUIDE*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ⚙️ *DEVELOP BOT*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ 💡 *HOW TO DEPLOY:*
┃ 
┃ Want to host 
┃ and develop 
┃ your own 
┃ Cipher-MD bot? 
┃ Read our 
┃ official 
┃ deployment 
┃ guide here:
┃ 
┃ 🔗 https://cipher-md.vercel.app/deployment
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 💠 *CIPHER-MD*
┗━━━━━━━━━━━━━❥❥❥`
        });
        
    } else {

        // අනිත් බොට්ලාගේ - 1 වෙනි මැසේජ් එක 
        await sendMessageSafe({
            text: `🔐⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *SYNTIOX WARNING*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ✅ *SUCCESSFULLY*
┃ *CONNECTED*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ ⚠️ *DO NOT SHARE*
┃ *YOUR SESSION ID*
┃ 
┃ Your session 
┃ has been 
┃ created 
┃ successfully. 
┃ Please DO NOT 
┃ share this 
┃ code with 
┃ anyone to keep 
┃ your account 
┃ safe.
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *SYNTIOX SAFE*
┗━━━━━━━━━━━━━❥❥❥`,
            contextInfo: {
                externalAdReply: {
                    title: "⚠️ SECURE YOUR SESSION",
                    body: "Keep your Session ID safe",
                    thumbnailUrl: "https://i.ibb.co/KpBwfdbb/Black-Dark-Futuristic-Cyberpunk-Poster.png",
                    sourceUrl: "https://syntiox-sync.vercel.app/",
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        });

        await delay(1500);

        // අනිත් බොට්ලාගේ - 2 වෙනි මැසේජ් එක 
        await sendMessageSafe({
            text: `🚀⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *DEVELOPER GUIDE*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ⚙️ *API & DOCS*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ 💡 *SYNTIOX SERVER:*
┃ 
┃ The complete 
┃ guide to 
┃ connecting 
┃ your WhatsApp 
┃ Bot with 
┃ Syntiox.
┃ 
┃ 🔹 How to Get 
┃ Session ID
┃ 🔹 API Docs
┃ 
┃ 🔗 *Read More:*
┃ https://syntiox-sync.vercel.app/dev
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 💠 *SYNTIOX CLOUD*
┗━━━━━━━━━━━━━❥❥❥`
        });
    }
};

module.exports = { sendConnectionMessages };
