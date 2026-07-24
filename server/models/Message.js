const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    sender: { type: String, required: true }, // username
    receiver: { type: String, required: true }, // username
    type: { type: String, enum: ["text", "image", "audio", "video"], default: "text" },
    text: { type: String, default: "" },
    mediaUrl: { type: String, default: "" },
    duration: { type: Number, default: 0 }, // for audio, in seconds
    status: { type: String, enum: ["sent", "seen"], default: "sent" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
