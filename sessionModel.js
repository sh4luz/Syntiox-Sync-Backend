const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
    sessionId: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true, unique: true }, 
    creds: { type: Object, required: true },
    createdAt: { type: Date, default: Date.now, expires: 604800 } // දවස් 7කින් මැකෙන්න
});

module.exports = mongoose.model('Session', SessionSchema);
