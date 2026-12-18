
const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema(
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

        artist: {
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

const albumModel = mongoose.model('album', albumSchema);

module.exports = albumModel;

