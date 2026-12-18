
const albumModel = require('../models/album.model');
const musicModel = require('../models/music.model');

const {
    uploadCoverImage,
    deleteFile
} = require('../services/storage.service');


// Helper function to validate MongoDB ObjectIds
function isValidId(id) {
    return /^[0-9a-fA-F]{24}$/.test(id);
}


// 1. Create a new album
async function createAlbum(req, res) {
    let uploadedCoverFileId = null;

    try {
        const { title, description } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Album title is required'
            });
        }

        let coverResult = null;

        // Upload cover image if provided
        if (req.files?.coverImage?.[0]) {
            coverResult = await uploadCoverImage(
                req.files.coverImage[0]
            );

            uploadedCoverFileId = coverResult.fileId;
        }

        const album = await albumModel.create({
            title: title.trim(),
            description: description || '',
            artist: req.user._id,
            coverImageUrl: coverResult?.url || null,
            coverImageFileId: coverResult?.fileId || null
        });

        return res.status(201).json({
            message: 'Album created successfully',
            album
        });

    } catch (error) {
        console.error('Create album error:', error);

        // Clean up uploaded image if database creation fails
        if (uploadedCoverFileId) {
            try {
                await deleteFile(uploadedCoverFileId);
            } catch (cleanupError) {
                console.error('Cover cleanup error:', cleanupError);
            }
        }

        return res.status(500).json({
            message: 'Failed to create album'
        });
    }
}


// 2. Get all public albums
async function getAllAlbums(req, res) {
    try {
        const albums = await albumModel
            .find()
            .populate('artist', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        return res.status(200).json({
            count: albums.length,
            albums
        });

    } catch (error) {
        console.error('Get all albums error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve albums'
        });
    }
}


// 3. Get albums created by the logged-in artist
async function getMyAlbums(req, res) {
    try {
        const albums = await albumModel
            .find({ artist: req.user._id })
            .populate('artist', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        return res.status(200).json({
            count: albums.length,
            albums
        });

    } catch (error) {
        console.error('Get my albums error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve your albums'
        });
    }
}


// 4. Get a particular album
async function getAlbumById(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid album ID'
            });
        }

        const album = await albumModel
            .findById(id)
            .populate('artist', 'username')
            .populate({
                path: 'songs',
                populate: {
                    path: 'artist',
                    select: 'username'
                }
            });

        if (!album) {
            return res.status(404).json({
                message: 'Album not found'
            });
        }

        return res.status(200).json({ album });

    } catch (error) {
        console.error('Get album error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve album'
        });
    }
}


// 5. Update album details and cover image
async function updateAlbum(req, res) {
    let newCoverFileId = null;

    try {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid album ID'
            });
        }

        // Find album belonging to the logged-in artist
        const album = await albumModel.findOne({
            _id: id,
            artist: req.user._id
        });

        if (!album) {
            return res.status(404).json({
                message: 'Album not found or you do not own it'
            });
        }

        // Update title if provided
        if (title !== undefined) {
            if (!title.trim()) {
                return res.status(400).json({
                    message: 'Album title cannot be empty'
                });
            }

            album.title = title.trim();
        }

        // Update description if provided
        if (description !== undefined) {
            album.description = description.trim();
        }

        // Store old cover image ID
        const oldCoverFileId = album.coverImageFileId;

        // Upload new cover image if provided
        if (req.files?.coverImage?.[0]) {
            const coverResult = await uploadCoverImage(
                req.files.coverImage[0]
            );

            newCoverFileId = coverResult.fileId;

            album.coverImageUrl = coverResult.url;
            album.coverImageFileId = coverResult.fileId;
        }

        await album.save();

        // Delete old cover only after successful database update
        if (newCoverFileId && oldCoverFileId) {
            try {
                await deleteFile(oldCoverFileId);
            } catch (cleanupError) {
                console.error('Old cover deletion error:', cleanupError);
            }
        }

        return res.status(200).json({
            message: 'Album updated successfully',
            album
        });

    } catch (error) {
        console.error('Update album error:', error);

        // Delete newly uploaded image if database update failed
        if (newCoverFileId) {
            try {
                await deleteFile(newCoverFileId);
            } catch (cleanupError) {
                console.error('New cover cleanup error:', cleanupError);
            }
        }

        return res.status(500).json({
            message: 'Failed to update album'
        });
    }
}


// 6. Add a song to an album
async function addSongToAlbum(req, res) {
    try {
        const { id } = req.params;
        const { songId } = req.body;

        if (!isValidId(id) || !isValidId(songId)) {
            return res.status(400).json({
                message: 'Invalid album ID or song ID'
            });
        }

        // Find album belonging to the logged-in artist
        const album = await albumModel.findOne({
            _id: id,
            artist: req.user._id
        });

        if (!album) {
            return res.status(404).json({
                message: 'Album not found or you do not own it'
            });
        }

        // Check that song belongs to this artist
        const song = await musicModel.findOne({
            _id: songId,
            artist: req.user._id
        });

        if (!song) {
            return res.status(404).json({
                message: 'Song not found or it does not belong to you'
            });
        }

        // Prevent duplicate songs
        if (album.songs.some(
            existingSong => existingSong.toString() === songId
        )) {
            return res.status(409).json({
                message: 'Song already exists in this album'
            });
        }

        album.songs.push(songId);

        await album.save();

        return res.status(200).json({
            message: 'Song added to album successfully',
            album
        });

    } catch (error) {
        console.error('Add song to album error:', error);

        return res.status(500).json({
            message: 'Failed to add song to album'
        });
    }
}


// 7. Remove a song from an album
async function removeSongFromAlbum(req, res) {
    try {
        const { id, songId } = req.params;

        if (!isValidId(id) || !isValidId(songId)) {
            return res.status(400).json({
                message: 'Invalid album ID or song ID'
            });
        }

        const album = await albumModel.findOne({
            _id: id,
            artist: req.user._id
        });

        if (!album) {
            return res.status(404).json({
                message: 'Album not found or you do not own it'
            });
        }

        const originalLength = album.songs.length;

        album.songs = album.songs.filter(
            song => song.toString() !== songId
        );

        if (album.songs.length === originalLength) {
            return res.status(404).json({
                message: 'Song is not present in this album'
            });
        }

        await album.save();

        return res.status(200).json({
            message: 'Song removed from album successfully',
            album
        });

    } catch (error) {
        console.error('Remove song from album error:', error);

        return res.status(500).json({
            message: 'Failed to remove song from album'
        });
    }
}


// 8. Delete an album
async function deleteAlbum(req, res) {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                message: 'Invalid album ID'
            });
        }

        const album = await albumModel.findOneAndDelete({
            _id: id,
            artist: req.user._id
        });

        if (!album) {
            return res.status(404).json({
                message: 'Album not found or you do not own it'
            });
        }

        // Delete cover image from ImageKit
        if (album.coverImageFileId) {
            try {
                await deleteFile(album.coverImageFileId);
            } catch (cleanupError) {
                console.error('Album cover deletion error:', cleanupError);
            }
        }

        return res.status(200).json({
            message: 'Album deleted successfully'
        });

    } catch (error) {
        console.error('Delete album error:', error);

        return res.status(500).json({
            message: 'Failed to delete album'
        });
    }
}


module.exports = {
    createAlbum,
    getAllAlbums,
    getMyAlbums,
    getAlbumById,
    updateAlbum,
    addSongToAlbum,
    removeSongFromAlbum,
    deleteAlbum
};
