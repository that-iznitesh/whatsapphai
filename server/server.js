require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const messageRoutes = require("./routes/messages");
const socketHandler = require("./socket/socketHandler");
const morgan =require('morgan');

const app = express();
app.use(morgan('dev')); // 'dev' ek predefined format hai
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

connectDB();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.get("/", (req, res) => res.send("Chat server running"));
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CLIENT_URL },
});

socketHandler(io);

server.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
