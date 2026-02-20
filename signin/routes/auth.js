const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/User');


// show login page
router.get(['/','/login'], (req, res) => {
res.render('login', { message: null });
});


// POST login (handles student and admin)
router.post('/login', async (req, res) => {
try {
const { role, username, password } = req.body;
if (!username || !password) {
return res.render('login', { message: 'Please provide both fields.' });
}


// Admin: check an admin account exists and password matches
if (role === 'admin') {
const admin = await User.findOne({ username, role: 'admin' });
if (!admin) return res.render('login', { message: 'Admin user not found.' });
const match = await bcrypt.compare(password, admin.password);
if (!match) return res.render('login', { message: 'Invalid credentials.' });


// set session and redirect
req.session.user = { id: admin._id, username: admin.username, role: 'admin' };
return res.redirect('/admin-dashboard');
}


// Student flow
let student = await User.findOne({ username, role: 'student' });
if (student) {
// existing student -> check password
const match = await bcrypt.compare(password, student.password);
if (!match) return res.render('login', { message: 'Invalid credentials.' });
req.session.user = { id: student._id, username: student.username, role: 'student' };
return res.redirect('/existing_students_dashboard');
}


// first-time student -> create account and redirect to new students dashboard
const hashed = await bcrypt.hash(password, 10);
student = new User({ username, password: hashed, role: 'student' });
await student.save();
req.session.user = { id: student._id, username: student.username, role: 'student' };
return res.redirect('/new_students_dashboard');


} catch (err) {
console.error(err);
module.exports = router;
}
});


// Helper route to create an admin (one-time). In production, remove or protect this!
router.post('/create-admin', async (req, res) => {
const { username, password } = req.body;
if (!username || !password) return res.status(400).send('username & password required');
const existing = await User.findOne({ username });
if (existing) return res.status(400).send('User exists');
const hashed = await bcrypt.hash(password, 10);
await new User({ username, password: hashed, role: 'admin' }).save();
res.send('admin created');
});


// logout
router.post('/logout', (req, res) => {
req.session.destroy(() => {
res.redirect('/login');
});
});


module.exports = router;