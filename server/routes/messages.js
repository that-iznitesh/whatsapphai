const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const User = require("../models/User");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const { getOtherUser } = require("../config/allowedUsers");

router.use(authMiddleware);

// GET /api/messages -> full chat history between the 2 users
router.get("/", async (req, res) => {
  try {
    const me = req.user.username;
    const other = getOtherUser(me);
    const messages = await Message.find({
      $or: [
        { sender: me, receiver: other.username },
        { sender: other.username, receiver: me },
      ],
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/messages/other-status -> other user's online/last seen
router.get("/other-status", async (req, res) => {
  try {
    const other = getOtherUser(req.user.username);
    const doc = await User.findOne({ username: other.username });
    res.json({
      username: other.username,
      name: other.name,
      isOnline: doc ? doc.isOnline : false,
      lastSeen: doc ? doc.lastSeen : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Helper to upload a buffer to Cloudinary
const uploadBufferToCloudinary = (buffer, resourceType) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder: "whatsapp-clone" },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

// POST /api/messages/upload -> upload image or audio, returns URL (message is then sent via socket)
// router.post("/upload", upload.single("file"), async (req, res) => {
//   try {
//     if (!req.file) return res.status(400).json({ message: "No file uploaded" });

//     const isAudio = req.file.mimetype.startsWith("audio");
//     const resourceType = isAudio ? "video" : "image"; // cloudinary treats audio under 'video'

//     const result = await uploadBufferToCloudinary(req.file.buffer, resourceType);

//     res.json({ url: result.secure_url, type: isAudio ? "audio" : "image" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Upload failed" });
//   }
// });
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const mime = req.file.mimetype;
    let type = "image";
    let resourceType = "image";

    if (mime.startsWith("audio")) {
      type = "audio";
      resourceType = "video"; // cloudinary stores audio under the 'video' resource type
    } else if (mime.startsWith("video")) {
      type = "video";
      resourceType = "video";
    }

    const result = await uploadBufferToCloudinary(req.file.buffer, resourceType);

    res.json({ url: result.secure_url, type });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Upload failed" });
  }
});

// DELETE /api/messages/all -> delete the entire conversation (both sides)
router.delete("/all", async (req, res) => {
  try {
    const me = req.user.username;
    const other = getOtherUser(me);
    await Message.deleteMany({
      $or: [
        { sender: me, receiver: other.username },
        { sender: other.username, receiver: me },
      ],
    });
    res.json({ message: "All chats deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE /api/messages -> delete selected messages (body: { ids: [...] }), both sides
router.delete("/", async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No message ids provided" });
    }
    await Message.deleteMany({ _id: { $in: ids } });
    res.json({ message: "Messages deleted", ids });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
