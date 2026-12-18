
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    refreshTokenHash: {
        type: String,
        required: true
    },

    expiresAt: {
        type: Date,
        required: true
    },

    revokedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });

const sessionModel = mongoose.model('Session', sessionSchema);

module.exports = sessionModel;
