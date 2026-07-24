const multer = require("multer");

// Use memory storage — we stream the buffer straight to Cloudinary,
// nothing is saved on our own disk.
const storage = multer.memoryStorage();

const upload = multer({
  storage,
 limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max (covers voice notes, images & videos)
});

module.exports = upload;
