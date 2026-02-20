require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

/* -------------------- MongoDB & Mongoose -------------------- */
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/digital_bulletin', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

/* -------------------- User model (inline for single-file) -------------------- */
const { Schema } = mongoose;
const UserSchema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // hashed
  role: { type: String, enum: ['student', 'admin'], default: 'student' },
  createdAt: { type: Date, default: Date.now }
});
const User = mongoose.model('User', UserSchema);

/* -------------------- App config -------------------- */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'devsecret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/digital_bulletin' }),
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

/* -------------------- Routes -------------------- */

// Home -> redirect to /login
app.get('/', (req, res) => res.redirect('/login'));

// Show login page
app.get('/login', (req, res) => {
  // if already logged in redirect to appropriate dashboard
  if (req.session.user) {
    if (req.session.user.role === 'admin') return res.redirect('/admin-dashboard');
    return res.redirect('/existing_students_dashboard');
  }
  res.render('login', { message: null });
});

// POST /login - handles both student and admin flows
app.post('/login', async (req, res) => {
  try {
    const role = req.body.role || 'student';
    const username = (req.body.username || '').trim();
    const password = (req.body.password || '').trim();

    if (!username || !password) {
      return res.render('login', { message: 'Please enter both fields.' });
    }

    if (role === 'admin') {
      const admin = await User.findOne({ username, role: 'admin' });
      if (!admin) return res.render('login', { message: 'Admin user not found.' });
      const match = await bcrypt.compare(password, admin.password);
      if (!match) return res.render('login', { message: 'Invalid credentials.' });
      req.session.user = { id: admin._id.toString(), username: admin.username, role: 'admin' };
      return res.redirect('/admin-dashboard');
    }

    // Student flow
    let student = await User.findOne({ username, role: 'student' });
    if (student) {
      // returning student: check password
      const match = await bcrypt.compare(password, student.password);
      if (!match) return res.render('login', { message: 'Invalid credentials.' });
      req.session.user = { id: student._id.toString(), username: student.username, role: 'student' };
      return res.redirect('/existing_students_dashboard');
    }

    // first-time student: create account and log in
    const hashed = await bcrypt.hash(password, 10);
    student = new User({ username, password: hashed, role: 'student' });
    await student.save();
    req.session.user = { id: student._id.toString(), username: student.username, role: 'student' };
    return res.redirect('/new_students_dashboard');

  } catch (err) {
    console.error('Login error:', err);
    res.render('login', { message: 'An error occurred. Try again.' });
  }
});

// Helper route to create an admin (use once or protect in production)
app.post('/create-admin', async (req, res) => {
  try {
    const username = (req.body.username || '').trim();
    const password = (req.body.password || '').trim();
    if (!username || !password) return res.status(400).send('username & password required');
    const existing = await User.findOne({ username });
    if (existing) return res.status(400).send('User exists');
    const hashed = await bcrypt.hash(password, 10);
    await new User({ username, password: hashed, role: 'admin' }).save();
    res.send('admin created');
  } catch (err) {
    console.error(err);
    res.status(500).send('error');
  }
});

// Logout
app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

/* -------------------- Dashboards (simple) -------------------- */

// Admin dashboard (requires login as admin)
app.get('/admin-dashboard', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'admin') return res.redirect('/login');
  res.render('admin-dashboard', { user: req.session.user });
});

// New student dashboard (first-time)
app.get('/new_students_dashboard', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
  // You can add data fetch logic for notices/announcements here
  res.render('new_students_dashboard', { user: req.session.user });
});

// Existing student dashboard
app.get('/existing_students_dashboard', (req, res) => {
  if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
  res.render('existing_students_dashboard', { user: req.session.user });
});

/* -------------------- Start server -------------------- */
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
