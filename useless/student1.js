const express = require("express");
const router = express.Router();
const Notice = require("../models/Notice");

// --- Login Page ---
router.get("/", (req, res) => {
  res.render("signin", { message: null });
});

// --- Handle login POST ---
router.post("/signin", (req, res) => {
  const { username, password, role } = req.body;

  // Temporary demo authentication
  if (role === "admin") {
    if (username === "admin" && password === "admin123") {
      req.session.user = { username, role };
      return res.redirect("/admin/dashboard");
    } else {
      return res.render("signin", { message: "❌ Invalid admin credentials" });
    }
  } else if (role === "student") {
    if (username === "student01" && password === "1234") {
      req.session.user = { username, role };
      return res.redirect("/student/new");
    } else {
      return res.render("signin", { message: "❌ Invalid student credentials" });
    }
  } else {
    return res.render("signin", { message: "Unknown user role" });
  }
});

// --- Student dashboard (new) ---
router.get("/student/new", async (req, res) => {
  if (!req.session.user) return res.redirect("/"); // redirect if not logged in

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
