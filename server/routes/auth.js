const express = require("express");
const jwt = require("jsonwebtoken");
const router = express.Router();
const User = require("../models/User");
const { findUser, getOtherUser } = require("../config/allowedUsers");

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    const user = findUser(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Make sure this user + the other user exist in DB (for lastSeen tracking)
    await User.findOneAndUpdate(
      { username: user.username },
      { $setOnInsert: { name: user.name } },
      { upsert: true, new: true }
    );
    const other = getOtherUser(user.username);
    if (other) {
      await User.findOneAndUpdate(
        { username: other.username },
        { $setOnInsert: { name: other.name } },
        { upsert: true, new: true }
      );
    }

    const token = jwt.sign(
      { username: user.username, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.json({
      token,
      user: { username: user.username, name: user.name },
      otherUser: other ? { username: other.username, name: other.name } : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
