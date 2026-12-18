const mongoose = require('mongoose');

const musicSchema = new mongoose.Schema({
    title: {
        type: String,
        require: true,
        trim: true
    },

    description: {
        type: String,
        trim: true,
        default: ''
    },

    genre: {
        type: String,
        required: true,
        trim: true
    },

    audioUrl: {
        type: String,
        required: true
    },

    coverImageUrl: {
        type: String,
        default: null
    },

    artist: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },

    audioFileId: {
        type: String,
        required: true
    },

    coverImageFileId: {
        type: String,
        default: null
    },

}, {timestamps: true});

const musicModel = mongoose.model('music', musicSchema);

module.exports = musicModel;