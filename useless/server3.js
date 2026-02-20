const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const methodOverride = require("method-override");
const path = require("path");
const session = require("express-session");

dotenv.config();
const app = express();

// --- Database ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.log("DB Error:", err));

// --- Middleware ---
// parse URL-encoded data (for normal HTML forms)
app.use(express.urlencoded({ extended: true }));
// parse JSON data (optional, for APIs)
app.use(express.json());
// serve static files
app.use(express.static(path.join(__dirname, "public")));
// method override for PUT/DELETE in forms
app.use(methodOverride("_method"));
// set view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// --- Session ---
app.use(session({
  secret: "mysecret",
  resave: false,
  saveUninitialized: true
}));

// --- Routes ---
app.use("/", require("./routes/student")); // student routes
app.use("/admin", require("./routes/admin")); // admin routes
app.use("/notices", require("./routes/notices")); // notices API (for AJAX / file upload)

// --- Start server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
