export const MAX_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB (matches backend Multer limit)

export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/flac',
];

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export const GENRE_OPTIONS = [
  'Pop',
  'Hip-Hop',
  'Rock',
  'Electronic',
  'R&B',
  'Indie',
  'Jazz',
  'Classical',
  'Lo-Fi',
  'Ambient',
  'Metal',
  'Country',
  'Other',
];

export function validateAudioFile(file) {
  if (!file) return 'Please select an audio file.';
  if (!ALLOWED_AUDIO_TYPES.includes(file.type)) {
    return 'Unsupported audio format. Allowed: MP3, WAV, OGG, MP4, AAC, FLAC.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Audio file must be 50 MB or smaller.';
  }
  return null;
}

export function validateImageFile(file) {
  if (!file) return null;
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Unsupported image format. Allowed: JPEG, PNG, WebP.';
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return 'Cover image must be 50 MB or smaller.';
  }
  return null;
}
