
const multer = require('multer');

// Store uploaded files temporarily in memory
const storage = multer.memoryStorage();

// Validate uploaded files
function fileFilter(req, file, cb) {

    if (file.fieldname === 'audio') {

        const allowedAudioTypes = [
            'audio/mpeg',
            'audio/mp3',
            'audio/wav',
            'audio/ogg',
            'audio/mp4',
            'audio/aac',
            'audio/flac'
        ];

        if (allowedAudioTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(new Error('Invalid audio file type'));
    }

    if (file.fieldname === 'coverImage') {

        const allowedImageTypes = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (allowedImageTypes.includes(file.mimetype)) {
            return cb(null, true);
        }

        return cb(new Error('Invalid cover image type'));
    }

    return cb(new Error('Unexpected file field'));
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024
    }
});


// Music upload: audio required by controller, cover image optional
const uploadMusicFiles = upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
]);


// Album upload: cover image optional
const uploadCoverImage = upload.fields([
    { name: 'coverImage', maxCount: 1 }
]);

module.exports = {
    uploadMusicFiles,
    uploadCoverImage
};

