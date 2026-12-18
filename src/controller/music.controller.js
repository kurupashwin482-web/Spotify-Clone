
const musicModel = require('../models/music.model');

const {
    uploadAudio,
    uploadCoverImage,
    deleteFile
} = require('../services/storage.service');

//1. upload a new song
async function uploadMusic(req, res) {
    try {

        // 1. Get song details from request body
        const { title, description, genre } = req.body;

        // 2. Validate required fields
        if (!title || !genre) {
            return res.status(400).json({
                message: 'Title and genre are required'
            });
        }

        // 3. Check whether audio file exists
        if (!req.files || !req.files.audio) {
            return res.status(400).json({
                message: 'Audio file is required'
            });
        }

        const audioFile = req.files.audio[0];

        // 4. Upload audio to ImageKit
        const audioResult = await uploadAudio(audioFile);

        // 5. Upload cover image if provided
        let coverResult = null;

        if (req.files.coverImage) {
            coverResult = await uploadCoverImage(
                req.files.coverImage[0]
            );
        }

        // 6. Create song document in MongoDB
        const music = await musicModel.create({
            title,
            description,
            genre,
            audioUrl: audioResult.url,
            audioFileId: audioResult.fileId,
            coverImageUrl: coverResult?.url || null,
            coverImageFileId: coverResult?.fileId || null,
            artist: req.user._id
        });

        // 7. Send response
        return res.status(201).json({
            message: 'Song uploaded successfully',
            music
        });

    } catch (error) {

        console.error('Music upload error:', error);

        return res.status(500).json({
            message: 'Failed to upload song',
            error: error.message
        });
    }
}


module.exports = {
    uploadMusic
};

//2. Get all songs

async function getAllMusic(req, res) {
    try {
        const music = await musicModel
            .find()
            .populate('artist', 'username');

        return res.status(200).json({
            count: music.length,
            music
        });

    } catch (error) {
        console.error('Get all music error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve songs'
        });
    }
}

// 3. Get a particular song
async function getMusicById(req, res) {
    try {
        const { id } = req.params;

        const music = await musicModel
            .findById(id)
            .populate('artist', 'username');

        if (!music) {
            return res.status(404).json({
                message: 'Song not found'
            });
        }

        return res.status(200).json({ music });

    } catch (error) {
        console.error('Get music error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve song'
        });
    }
}

// 4. Get songs uploaded by the logged-in artist
async function getMyMusic(req, res) {
    try {
        const music = await musicModel
            .find({ artist: req.user._id })
            .populate('artist', 'username');

        return res.status(200).json({
            count: music.length,
            music
        });

    } catch (error) {
        console.error('Get my music error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve your songs'
        });
    }
}

// 5. Update a song
async function updateMusic(req, res) {
    try {
        const { id } = req.params;
        const { title, description, genre } = req.body;

        // Find song belonging to the logged-in artist
        const music = await musicModel.findOne({
            _id: id,
            artist: req.user._id
        });

        if (!music) {
            return res.status(404).json({
                message: 'Song not found or you do not own this song'
            });
        }

        // Update text fields only if provided
        if (title !== undefined) music.title = title;
        if (description !== undefined) music.description = description;
        if (genre !== undefined) music.genre = genre;

        // Replace audio if a new audio file is provided
        if (req.files?.audio?.[0]) {
            const audioResult = await uploadAudio(req.files.audio[0]);

            music.audioUrl = audioResult.url;
            music.audioFileId = audioResult.fileId;
        }

        // Replace cover image if a new one is provided
        if (req.files?.coverImage?.[0]) {
            const coverResult = await uploadCoverImage(
                req.files.coverImage[0]
            );

            music.coverImageUrl = coverResult.url;
            music.coverImageFileId = coverResult.fileId;
        }

        await music.save();

        return res.status(200).json({
            message: 'Song updated successfully',
            music
        });

    } catch (error) {
        console.error('Update music error:', error);

        return res.status(500).json({
            message: 'Failed to update song'
        });
    }
}


// 6. Delete a song
async function deleteMusic(req, res) {
    try {
        const { id } = req.params;

        // Find song belonging to the logged-in artist
        const music = await musicModel.findOne({
            _id: id,
            artist: req.user._id
        });

        if (!music) {
            return res.status(404).json({
                message: 'Song not found or you do not own this song'
            });
        }

        // Delete audio from ImageKit
        await deleteFile(music.audioFileId);

        // Delete cover image if it exists
        if (music.coverImageFileId) {
            await deleteFile(music.coverImageFileId);
        }

        // Delete song document from MongoDB
        await musicModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: 'Song deleted successfully'
        });

    } catch (error) {
        console.error('Delete music error:', error);

        return res.status(500).json({
            message: 'Failed to delete song'
        });
    }
}


module.exports = {
    uploadMusic,
    getAllMusic,
    getMusicById,
    getMyMusic,
    updateMusic,
    deleteMusic
};