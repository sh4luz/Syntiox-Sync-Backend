const { spawn } = require('child_process');
const kill = require('tree-kill');
const cron = require('node-cron');

let serverProcess;

function startServer() {
    if (serverProcess) {
        console.log("🛑 Midnight Restart: Killing server.js and ALL child scripts...");

        kill(serverProcess.pid, 'SIGKILL', (err) => {
            if (err) console.error("⚠️ Error killing process tree:", err);

            spawnNewServer();
        });
    } else {
        spawnNewServer();
    }
}

function spawnNewServer() {

    serverProcess = spawn('node', ['server.js'], {
        stdio: 'inherit'
    });

    // Crash වුණොත් Auto-restart වෙන්න
    serverProcess.on('exit', (code) => {
        if (code !== null && code !== 0) {
            console.log(`⚠️ Server crashed (Code: ${code}). Auto-restarting in 3 seconds...`);
            setTimeout(startServer, 3000);
        }
    });
}


cron.schedule('0 0 * * *', () => {

    startServer();
}, {
    scheduled: true,
    timezone: "Asia/Colombo"
});


startServer();
