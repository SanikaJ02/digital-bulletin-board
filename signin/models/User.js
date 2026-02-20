const mongoose = require('mongoose');


const UserSchema = new mongoose.Schema({
username: { type: String, required: true, unique: true },
password: { type: String, required: true }, // hashed
role: { type: String, enum: ['student', 'admin'], default: 'student' },
createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('User', UserSchema);
