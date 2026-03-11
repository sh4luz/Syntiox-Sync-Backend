const { spawn } = require('child_process');
const kill = require('tree-kill'); 
const cron = require('node-cron'); // අලුත් Timezone ප්ලගින් එක

let serverProcess;

function startServer() {
    if (serverProcess) {
        console.log("🛑 Midnight Restart: Killing server.js and ALL child scripts...");
        
        kill(serverProcess.pid, 'SIGKILL', (err) => {
            if (err) console.error("⚠️ Error killing process tree:", err);
            
            //console.log("🧹 RAM cleared! Starting fresh...");
            spawnNewServer(); 
        });
    } else {
        spawnNewServer();
    }
}

function spawnNewServer() {
    //console.log("🚀 Starting server.js...");
    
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

// ⏳ හරියටම ලංකාවේ වෙලාවෙන් රෑ 12ට Restart කරන්න දාපු Cron Job එක
cron.schedule('0 0 * * *', () => {
    //console.log("🕛 Sri Lanka Midnight reached! Executing Full Restart...");
    startServer(); 
}, {
    scheduled: true,
    timezone: "Asia/Colombo" // ලංකාවේ වෙලාව (මේකෙන් තමයි මැජික් එක වෙන්නේ)
});

//console.log("🕒 Server manager started. Auto-restart set for 12:00 AM (Asia/Colombo).");

// මුලින්ම බොට්ව ස්ටාට් කරනවා
startServer();
