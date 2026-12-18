
const ImageKit = require("@imagekit/nodejs").default;
const { toFile } = require("@imagekit/nodejs");

const ImageKitClient = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});


async function uploadAudio(file) {
    const uploadFile = await toFile(
        file.buffer,
        file.originalname
    );

    const result = await ImageKitClient.files.upload({
        file: uploadFile,
        fileName: `music_${Date.now()}_${file.originalname}`,
        folder: "/spotify/music"
    });

    return result;
}


async function uploadCoverImage(file) {
    const uploadFile = await toFile(
        file.buffer,
        file.originalname
    );

    const result = await ImageKitClient.files.upload({
        file: uploadFile,
        fileName: `cover_${Date.now()}_${file.originalname}`,
        folder: "/spotify/covers"
    });

    return result;
}


// Delete a file from ImageKit using its fileId
async function deleteFile(fileId) {
    if (!fileId) {
        return;
    }

    await ImageKitClient.files.delete(fileId);
}


module.exports = {
    uploadAudio,
    uploadCoverImage,
    deleteFile
};
