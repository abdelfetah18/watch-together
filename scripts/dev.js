const { spawn } = require("child_process");
const path = require("path");

const children = [
    spawn(process.execPath, [path.join(__dirname, "../node_modules/next/dist/bin/next"), "dev"], { stdio: "inherit" }),
    spawn(process.execPath, [path.join(__dirname, "../dist/src/web_socket/server.js")], { stdio: "inherit" }),
];

let shuttingDown = false;
function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    for (const child of children) {
        if (!child.killed) child.kill(signal);
    }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
for (const child of children) {
    child.on("exit", (code, signal) => {
        if (!shuttingDown) shutdown(signal || "SIGTERM");
        process.exitCode = code || (signal ? 1 : 0);
    });
}
