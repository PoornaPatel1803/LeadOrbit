import http from "http";
import { Server } from "socket.io";
import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { sequelize } from "./config/database.js";
import "./models/index.js";
import { startWorkers } from "./jobs/worker.js";

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin(origin, callback) {
      if (!origin || origin === env.clientUrl || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Socket CORS blocked origin: ${origin}`));
    }
  }
});
app.set("io", io);

io.on("connection", (socket) => {
  socket.emit("connected", { ok: true });
});

await sequelize.authenticate();
await sequelize.sync();
startWorkers();

server.listen(env.port, () => {
  console.log(`LeadOrbit API running on http://localhost:${env.port}`);
});
