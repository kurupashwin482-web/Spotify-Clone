
const express = require('express');
const router = express.Router();

// Import playlist controller
const playlistController = require('../controller/playlist.controller');

// Import authentication middleware
const authMiddleware = require('../middlewares/auth.middleware');

// Import cover image upload middleware
const { uploadCoverImage } = require('../middlewares/upload.middleware');


// 1. Create a playlist (Authenticated users and artists)
router.post(
    '/',
    authMiddleware,
    uploadCoverImage,
    playlistController.createPlaylist
);


// 2. Get all public playlists
router.get(
    '/',
    playlistController.getAllPlaylists
);


// 3. Get playlists created by the logged-in user
router.get(
    '/my-playlists',
    authMiddleware,
    playlistController.getMyPlaylists
);


// 4. Get a particular playlist
router.get(
    '/:id',
    playlistController.getPlaylistById
);


// 5. Update playlist details and cover image
router.patch(
    '/:id',
    authMiddleware,
    uploadCoverImage,
    playlistController.updatePlaylist
);


// 6. Add a song to a playlist
router.post(
    '/:id/songs',
    authMiddleware,
    playlistController.addSongToPlaylist
);


// 7. Remove a song from a playlist
router.delete(
    '/:id/songs/:songId',
    authMiddleware,
    playlistController.removeSongFromPlaylist
);


// 8. Delete a playlist
router.delete(
    '/:id',
    authMiddleware,
    playlistController.deletePlaylist
);


module.exports = router;
