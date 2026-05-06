const { delay } = require("@whiskeysockets/baileys");

const sendConnectionMessages = async (sock, userJid, uniqueSessionId, bot) => {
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

    if (bot === "cipherMD") {
        await sendMessageSafe({
            text: `🔐⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *CIPHER-MD SECURITY INFO*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *IMPORTANT NOTICE*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ ⚠️ *DO NOT SHARE YOUR CODE*
┃ 
┃ This session ID is your core 
┃ connection. Keep it safe.
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 🛡️ *CIPHER-MD SECURITY*
┗━━━━━━━━━━━━━❥❥❥`
        });

        await delay(1500);

        await sendMessageSafe({
            image: { url: "https://i.ibb.co/KpBwfdbb/Black-Dark-Futuristic-Cyberpunk-Poster.png" },
            caption: `🚀⃝⃘̉̉̉━⋆─⋆──❂
┊ ┊ ┊ ┊ ┊
┊ ┊ ✫ ˚㋛ ⋆｡ ❀
┊ ☠︎︎
✧  *CIPHER-MD CONNECTED*𓂃✍︎𝄞
╰────────────────❂

┏━━━━━━━━━━━━━❥❥❥
┃ ✅ *SYSTEMS ONLINE*
┗━━━━━━━━━━━━━❥❥❥
┏━━━━━━━━━━━━━❥❥❥
┃ 𝚂𝚃𝙰𝚃𝚄𝚂 - 𝙲𝙾𝙼𝙿𝙻𝙴𝚃𝙴𝙳
┃ 
┃ 💡 *POWERED BY SH4LU_Z*
┃ Welcome to the advanced 
┃ WhatsApp AI Core Engine.
┗━━━━━━━━━━━━━❥❥❥

┏━━━━━━━━━━━━━❥❥❥
┃ 💠 *CIPHER-MD CORE*
┗━━━━━━━━━━━━━❥❥❥`
        });
    } else {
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
    }
};

module.exports = { sendConnectionMessages };
