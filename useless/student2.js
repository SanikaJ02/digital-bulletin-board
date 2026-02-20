const express = require("express");
const router = express.Router();
const Notice = require("../models/Notice");
const User = require("../models/User"); // ✅ Import the User model

// --- Login Page ---
router.get("/", (req, res) => {
  res.render("signin", { message: null });
});

// --- Handle login POST ---
router.post("/signin", async (req, res) => {
  const { username, password, role } = req.body;

  try {
    // 1️⃣ Find user in MongoDB by username + role
    const user = await User.findOne({ username, role });
    if (!user) {
      return res.render("signin", { message: "❌ User not found" });
    }

    // 2️⃣ Compare hashed password
    const isValid = await user.validatePassword(password);
    if (!isValid) {
      return res.render("signin", { message: "❌ Invalid password" });
    }

    // 3️⃣ Store session
    req.session.user = { username: user.username, role: user.role };

    // 4️⃣ Redirect by role
    if (user.role === "admin") {
      return res.redirect("/admin/dashboard");
    } else {
      return res.redirect("/student/new");
    }

  } catch (err) {
    console.error("Login error:", err);
    return res.render("signin", { message: "⚠️ Server error, please try again." });
  }
});

// --- Student dashboard (new) ---
router.get("/student/new", async (req, res) => {
  if (!req.session.user) return res.redirect("/");

  const currentUser = req.session.user;
  const notices = await Notice.find({ expiry: { $gte: new Date() } }).sort({ createdAt: -1 });
  res.render("new_student_dashboard", { notices, currentUser });
});

// --- Student dashboard (existing) ---
router.get("/student/existing", async (req, res) => {
  if (!req.session.user) return res.redirect("/");

  const currentUser = req.session.user;
  const notices = await Notice.find().sort({ createdAt: -1 });
  res.render("existing_student_dashboard", { notices, currentUser });
});

// --- Logout ---
router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/");
});

module.exports = router;
