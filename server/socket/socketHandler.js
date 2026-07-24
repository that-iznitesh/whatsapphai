const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const User = require("../models/User");
const { getOtherUser } = require("../config/allowedUsers");

// Since there are only ever 2 users, we use one shared room for everything.
const ROOM = "the-only-chat-room";

// username -> Set of socket ids (a user could have >1 tab open)
const onlineSockets = {};

const socketHandler = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("No token"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded; // { username, name }
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", async (socket) => {
    const { username, name } = socket.user;
    socket.join(ROOM);

    onlineSockets[username] = onlineSockets[username] || new Set();
    onlineSockets[username].add(socket.id);

    await User.findOneAndUpdate(
      { username },
      { name, isOnline: true },
      { upsert: true }
    );

    io.to(ROOM).emit("presence-update", { username, isOnline: true, lastSeen: null });

    // ---- send message (text) ----
    socket.on("send-message", async (payload, callback) => {
      try {
        const other = getOtherUser(username);
        const message = await Message.create({
          sender: username,
          receiver: other.username,
          type: payload.type || "text",
          text: payload.text || "",
          mediaUrl: payload.mediaUrl || "",
          duration: payload.duration || 0,
          status: "sent",
        });
        io.to(ROOM).emit("receive-message", message);
        if (callback) callback({ ok: true, message });
      } catch (err) {
        console.error(err);
        if (callback) callback({ ok: false, error: "Failed to send message" });
      }
    });

    // ---- mark messages as seen (blue tick) ----
    socket.on("mark-seen", async ({ messageIds }) => {
      try {
        if (!Array.isArray(messageIds) || messageIds.length === 0) return;
        await Message.updateMany(
          { _id: { $in: messageIds }, receiver: username },
          { $set: { status: "seen" } }
        );
        io.to(ROOM).emit("messages-seen", { messageIds });
      } catch (err) {
        console.error(err);
      }
    });

    // ---- delete all chats (both sides) ----
    socket.on("delete-all", async () => {
      try {
        const other = getOtherUser(username);
        await Message.deleteMany({
          $or: [
            { sender: username, receiver: other.username },
            { sender: other.username, receiver: username },
          ],
        });
        io.to(ROOM).emit("all-deleted");
      } catch (err) {
        console.error(err);
      }
    });

    // ---- delete selected messages (both sides) ----
    socket.on("delete-messages", async ({ ids }) => {
      try {
        if (!Array.isArray(ids) || ids.length === 0) return;
        await Message.deleteMany({ _id: { $in: ids } });
        io.to(ROOM).emit("messages-deleted", { ids });
      } catch (err) {
        console.error(err);
      }
    });

    // ---- typing-less press-and-hold voice note: no signal needed, upload happens over REST ----

    socket.on("disconnect", async () => {
      onlineSockets[username]?.delete(socket.id);
      if (!onlineSockets[username] || onlineSockets[username].size === 0) {
        delete onlineSockets[username];
        const lastSeen = new Date();
        await User.findOneAndUpdate({ username }, { isOnline: false, lastSeen });
        io.to(ROOM).emit("presence-update", { username, isOnline: false, lastSeen });
      }
    });
  });
};

module.exports = socketHandler;
