require('dotenv').config();
const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const bodyParser = require('body-parser');


const authRoutes = require('./routes/auth');


const app = express();
const PORT = process.env.PORT || 3000;


// --- View engine & static ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));


// --- MongoDB connection ---
mongoose.connect(process.env.MONGO_URI, {
useNewUrlParser: true,
useUnifiedTopology: true,
}).then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));


// --- Sessions stored in Mongo ---
app.use(session({
secret: process.env.SESSION_SECRET || 'devsecret',
resave: false,
saveUninitialized: false,
store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));


// --- Routes ---
app.use('/', authRoutes);


// --- Simple protected pages (for demonstration) ---
app.get('/admin-dashboard', (req, res) => {
// In production, verify session / role
res.render('admin-dashboard', { user: req.session.user || null });
});
app.get('/new_students_dashboard', (req, res) => {
res.render('new_students_dashboard', { user: req.session.user || null });
});
app.get('/existing_students_dashboard', (req, res) => {
res.render('existing_students_dashboard', { user: req.session.user || null });
});


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));