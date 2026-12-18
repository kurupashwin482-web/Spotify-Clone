
const express = require('express');
const router = express.Router();

// Import controller functions
const musicController = require('../controller/music.controller');

// Import middlewares
const authMiddleware = require('../middlewares/auth.middleware');
const authArtist = require('../middlewares/artist.middleware');
const { uploadMusicFiles } = require('../middlewares/upload.middleware');


// 1. Get all songs (Public)
router.get('/', musicController.getAllMusic);


// 2. Get songs uploaded by the logged-in artist
router.get(
    '/my-songs',
    authMiddleware,
    authArtist,
    musicController.getMyMusic
);


// 3. Get a particular song (Public)
router.get('/:id', musicController.getMusicById);


// 4. Upload a new song
router.post(
    '/upload',
    authMiddleware,
    authArtist,
    uploadMusicFiles,
    musicController.uploadMusic
);


// 5. Update a song
router.patch(
    '/:id',
    authMiddleware,
    authArtist,
    uploadMusicFiles,
    musicController.updateMusic
);


// 6. Delete a song
router.delete(
    '/:id',
    authMiddleware,
    authArtist,
    musicController.deleteMusic
);


module.exports = router;
