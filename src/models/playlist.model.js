
const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            default: '',
            trim: true
        },

        songs: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'music'
            }
        ],

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'user',
            required: true
        },

        coverImageUrl: {
            type: String,
            default: null
        },

        coverImageFileId: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

const playlistModel = mongoose.model('playlist', playlistSchema);

module.exports = playlistModel;
