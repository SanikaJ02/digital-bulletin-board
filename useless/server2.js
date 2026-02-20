const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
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
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(methodOverride("_method"));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// --- Session ---
app.use(session({
  secret: "mysecret",
  resave: false,
  saveUninitialized: true
}));

// --- Routes ---
app.use("/", require("./routes/student"));
app.use("/admin", require("./routes/admin"));

// --- Start server ---
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
