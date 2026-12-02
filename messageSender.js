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

    await sendMessageSafe({
        text: `╭┈┈༺ ✿ ༻┈┈╮
✿ *CIPHER-MD*
╰┈┈༺ ✿ ༻┈┈╯

꒰ა ┈┈ 𝗖𝗢𝗡𝗡𝗘𝗖𝗧𝗘𝗗 ┈┈ ໒꒱
┊ ✅ Your bot has been
┊ successfully connected!
┊
┊ You can now start using
┊ your CIPHER-MD bot.

꒰ა ┈┈ 𝗦𝗘𝗖𝗨𝗥𝗜𝗧𝗬 𝗔𝗟𝗘𝗥𝗧 ┈┈ ໒꒱
┊ ⚠️ *KEEP YOUR SESSION ID PRIVATE*
┊
┊ Never share your Session ID
┊ with anyone.
┊ Anyone who gets access to it
┊ may gain access to your
┊ WhatsApp account.
┊
┊ 🛡️ Protect your connection!

꒰ა ┈┈ 𝗗𝗘𝗣𝗟𝗢𝗬𝗠𝗘𝗡𝗧 ┈┈ ໒꒱
┊ ⚙️ Want to host and develop
┊ your own CIPHER-MD bot?
┊
┊ 📖 Official Deployment Guide
┊ https://md.s4z.top/deployment

꒰ა ┈┈ ✿ ┈┈ ໒꒱
✧ *CIPHER-MD* · Secure Connection`,
        contextInfo: {
            externalAdReply: {
                title: "🔐 CIPHER-MD • SESSION CONNECTED",
                body: "Keep your WhatsApp Session ID private",
                thumbnailUrl: "https://i.ibb.co/Fqkx25c5/balloon-Minimalist-Desktop-Wallpaper-1.png",
                sourceUrl: "https://md.s4z.top/",
                mediaType: 1,
                renderLargerThumbnail: true
            }
        }
    });

    } else {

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
