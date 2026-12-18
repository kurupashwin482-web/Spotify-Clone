const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true,
        select: false
    },

    role: {
        type: String,
        enum: ['user', 'artist'],
        default: 'user'
    },

    profileImage: {
        type: String,
        default: null
    }

}, {timestamp: true});

const userModel = mongoose.model("user", userSchema)
module.exports = userModel;