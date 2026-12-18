
const express = require('express');
const router = express.Router();

const albumController = require('../controller/album.controller');

const authMiddleware = require('../middlewares/auth.middleware');
const authArtist = require('../middlewares/artist.middleware');

const { uploadCoverImage } = require('../middlewares/upload.middleware');


// 1. Create an album
router.post(
    '/',
    authMiddleware,
    authArtist,
    uploadCoverImage,
    albumController.createAlbum
);


// 2. Get all public albums
router.get(
    '/',
    albumController.getAllAlbums
);


// 3. Get my albums
router.get(
    '/my-albums',
    authMiddleware,
    authArtist,
    albumController.getMyAlbums
);


// 4. Get a particular album
router.get(
    '/:id',
    albumController.getAlbumById
);


// 5. Update album details or cover image
router.patch(
    '/:id',
    authMiddleware,
    authArtist,
    uploadCoverImage,
    albumController.updateAlbum
);


// 6. Add a song to an album
router.post(
    '/:id/songs',
    authMiddleware,
    authArtist,
    albumController.addSongToAlbum
);


// 7. Remove a song from an album
router.delete(
    '/:id/songs/:songId',
    authMiddleware,
    authArtist,
    albumController.removeSongFromAlbum
);


// 8. Delete an album
router.delete(
    '/:id',
    authMiddleware,
    authArtist,
    albumController.deleteAlbum
);


module.exports = router;
