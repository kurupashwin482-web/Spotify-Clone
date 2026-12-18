
const mongoose = require('mongoose');

const playlistModel = require('../models/playlist.model');
const musicModel = require('../models/music.model');

const {
    uploadCoverImage,
    deleteFile
} = require('../services/storage.service');


// Helper function to validate MongoDB ObjectIds
function isValidId(id) {
    return mongoose.Types.ObjectId.isValid(id);
}


// 1. Create a new playlist
async function createPlaylist(req, res) {
    let uploadedCoverFileId = null;

    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Playlist title is required'
            });
        }

        let coverImageUrl = null;

        // Upload cover image if provided
        if (req.files?.coverImage?.[0]) {
            const uploadedCover = await uploadCoverImage(
                req.files.coverImage[0]
            );

            coverImageUrl = uploadedCover.url;
            uploadedCoverFileId = uploadedCover.fileId;
        }

        const playlist = await playlistModel.create({
            title: title.trim(),
            description: description || '',
            owner: req.user._id,
            coverImageUrl,
            coverImageFileId: uploadedCoverFileId
        });

        return res.status(201).json({
            message: 'Playlist created successfully',
            playlist
        });

    } catch (error) {
        console.error('Create playlist error:', error);

        // Clean up uploaded image if playlist creation failed
        if (uploadedCoverFileId) {
            try {
                await deleteFile(uploadedCoverFileId);
            } catch (cleanupError) {
                console.error('Cover image cleanup error:', cleanupError);
            }
        }

        return res.status(500).json({
            message: 'Failed to create playlist'
        });
    }
}


// 2. Get all public playlists
async function getAllPlaylists(req, res) {
    try {
        const playlists = await playlistModel
            .find()
            .populate('owner', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        return res.status(200).json({
            count: playlists.length,
            playlists
        });

    } catch (error) {
        console.error('Get all playlists error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve playlists'
        });
    }
}


// 3. Get playlists created by the logged-in user
async function getMyPlaylists(req, res) {
    try {
        const playlists = await playlistModel
            .find({ owner: req.user._id })
            .populate('owner', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        return res.status(200).json({
            count: playlists.length,
            playlists
        });

    } catch (error) {
        console.error('Get my playlists error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve your playlists'
        });
    }
}


// 4. Get a particular playlist
async function getPlaylistById(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid playlist ID'
            });
        }

        const playlist = await playlistModel
            .findById(id)
            .populate('owner', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found'
            });
        }

        return res.status(200).json({ playlist });

    } catch (error) {
        console.error('Get playlist error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve playlist'
        });
    }
}


// 5. Update playlist details and cover image
async function updatePlaylist(req, res) {
    let newCoverFileId = null;
    let oldCoverFileId = null;
    let playlistSaved = false;

    try {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid playlist ID'
            });
        }

        // Find playlist belonging to the logged-in user
        const playlist = await playlistModel.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found or you do not own it'
            });
        }

        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: 'Playlist title cannot be empty'
                });
            }

            playlist.title = title.trim();
        }

        if (description !== undefined) {
            playlist.description = description.trim();
        }

        // Replace cover image if a new one is provided
        if (req.files?.coverImage?.[0]) {

            // Keep the old image ID for deletion after saving
            oldCoverFileId = playlist.coverImageFileId;

            const uploadedCover = await uploadCoverImage(
                req.files.coverImage[0]
            );

            newCoverFileId = uploadedCover.fileId;

            playlist.coverImageUrl = uploadedCover.url;
            playlist.coverImageFileId = uploadedCover.fileId;
        }

        await playlist.save();
        playlistSaved = true;

        // Delete old image only after the new image is saved in MongoDB
        if (oldCoverFileId) {
            try {
                await deleteFile(oldCoverFileId);
            } catch (cleanupError) {
                console.error('Old cover image deletion error:', cleanupError);
            }
        }

        return res.status(200).json({
            message: 'Playlist updated successfully',
            playlist
        });

    } catch (error) {
        console.error('Update playlist error:', error);

        // If database update failed, delete the newly uploaded image
        if (newCoverFileId && !playlistSaved) {
            try {
                await deleteFile(newCoverFileId);
            } catch (cleanupError) {
                console.error('New cover image cleanup error:', cleanupError);
            }
        }

        return res.status(500).json({
            message: 'Failed to update playlist'
        });
    }
}


// 6. Add a song to a playlist
async function addSongToPlaylist(req, res) {
    try {
        const { id } = req.params;
        const { songId } = req.body;

        if (!isValidId(id) || !isValidId(songId)) {
            return res.status(400).json({
                message: 'Invalid playlist ID or song ID'
            });
        }

        const playlist = await playlistModel.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found or you do not own it'
            });
        }

        // Check whether the song exists
        const song = await musicModel.findById(songId);

        if (!song) {
            return res.status(404).json({
                message: 'Song not found'
            });
        }

        // Prevent duplicate songs
        if (playlist.songs.some(
            existingSong => existingSong.toString() === songId
        )) {
            return res.status(409).json({
                message: 'Song already exists in this playlist'
            });
        }

        playlist.songs.push(songId);

        await playlist.save();

        return res.status(200).json({
            message: 'Song added to playlist successfully',
            playlist
        });

    } catch (error) {
        console.error('Add song to playlist error:', error);

        return res.status(500).json({
            message: 'Failed to add song to playlist'
        });
    }
}


// 7. Remove a song from a playlist
async function removeSongFromPlaylist(req, res) {
    try {
        const { id, songId } = req.params;

        if (!isValidId(id) || !isValidId(songId)) {
            return res.status(400).json({
                message: 'Invalid playlist ID or song ID'
            });
        }

        const playlist = await playlistModel.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found or you do not own it'
            });
        }

        const originalLength = playlist.songs.length;

        playlist.songs = playlist.songs.filter(
            song => song.toString() !== songId
        );

        if (playlist.songs.length === originalLength) {
            return res.status(404).json({
                message: 'Song is not present in this playlist'
            });
        }

        await playlist.save();

        return res.status(200).json({
            message: 'Song removed from playlist successfully',
            playlist
        });

    } catch (error) {
        console.error('Remove song from playlist error:', error);

        return res.status(500).json({
            message: 'Failed to remove song from playlist'
        });
    }
}


// 8. Delete a playlist and its cover image
async function deletePlaylist(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid playlist ID'
            });
        }

        const playlist = await playlistModel.findOneAndDelete({
            _id: id,
            owner: req.user._id
        });

        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found or you do not own it'
            });
        }

        // Delete cover image from ImageKit
        if (playlist.coverImageFileId) {
            try {
                await deleteFile(playlist.coverImageFileId);
            } catch (cleanupError) {
                console.error('Cover image deletion error:', cleanupError);
            }
        }

        return res.status(200).json({
            message: 'Playlist deleted successfully'
        });

    } catch (error) {
        console.error('Delete playlist error:', error);

        return res.status(500).json({
            message: 'Failed to delete playlist'
        });
    }
}


module.exports = {
    createPlaylist,
    getAllPlaylists,
    getMyPlaylists,
    getPlaylistById,
    updatePlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist,
    deletePlaylist
};
