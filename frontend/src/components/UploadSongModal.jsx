import { FileAudio, ImagePlus, UploadCloud, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import useLibrary from '../hooks/useLibrary';
import useToast from '../hooks/useToast';
import * as musicService from '../services/musicService';
import { getErrorMessage } from '../utils/formatters';
import {
  GENRE_OPTIONS,
  validateAudioFile,
  validateImageFile,
} from '../utils/validators';
import Modal from './Modal';

export default function UploadSongModal({
  isOpen,
  onClose,
  onSuccess,
  editingSong = null,
}) {
  const isEditing = Boolean(editingSong);
  const { showSuccess, showError } = useToast();
  const { notifyCatalogUpdated } = useLibrary();

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Pop');
  const [customGenre, setCustomGenre] = useState('');
  const [description, setDescription] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingSong) {
      setTitle(editingSong.title || '');
      setDescription(editingSong.description || '');
      const existingGenre = editingSong.genre || 'Pop';
      if (GENRE_OPTIONS.includes(existingGenre)) {
        setGenre(existingGenre);
        setCustomGenre('');
      } else {
        setGenre('Other');
        setCustomGenre(existingGenre);
      }
      setCoverPreview(editingSong.coverImageUrl || null);
    } else {
      setTitle('');
      setGenre('Pop');
      setCustomGenre('');
      setDescription('');
      setCoverPreview(null);
    }

    setAudioFile(null);
    setCoverFile(null);
    setUploadProgress(0);
    setFormError('');
  }, [isOpen, editingSong]);

  useEffect(() => {
    return () => {
      if (coverPreview && coverPreview.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreview);
      }
    };
  }, [coverPreview]);

  const handleAudioSelect = (file) => {
    if (!file) return;
    const error = validateAudioFile(file);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError('');
    setAudioFile(file);
  };

  const handleCoverSelect = (file) => {
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      setFormError(error);
      return;
    }
    setFormError('');
    if (coverPreview && coverPreview.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const clearCoverSelection = () => {
    if (coverPreview && coverPreview.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverFile(null);
    setCoverPreview(editingSong?.coverImageUrl || null);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = title.trim();
    const resolvedGenre =
      genre === 'Other' ? customGenre.trim() || 'Other' : genre;

    if (!trimmedTitle) {
      setFormError('Song title is required.');
      return;
    }

    if (!resolvedGenre) {
      setFormError('Please specify a genre.');
      return;
    }

    if (!isEditing && !audioFile) {
      setFormError('Please select an audio file to upload.');
      return;
    }

    const formData = new FormData();
    formData.append('title', trimmedTitle);
    formData.append('genre', resolvedGenre);
    formData.append('description', description.trim());
    if (audioFile) {
      formData.append('audio', audioFile);
    }
    if (coverFile) {
      formData.append('coverImage', coverFile);
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      const onProgress = (event) => {
        if (event.total) {
          setUploadProgress(Math.round((event.loaded * 100) / event.total));
        }
      };

      const data = isEditing
        ? await musicService.updateMusic(editingSong._id, formData, onProgress)
        : await musicService.uploadMusic(formData, onProgress);

      showSuccess(
        isEditing ? 'Song updated successfully!' : 'Song uploaded successfully!'
      );
      notifyCatalogUpdated();
      if (onSuccess) onSuccess(data.music);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(
        err,
        isEditing ? 'Failed to update song.' : 'Failed to upload song.'
      );
      setFormError(msg);
      showError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => {} : onClose}
      title={isEditing ? 'Edit Song' : 'Upload New Song'}
      subtitle={
        isEditing
          ? 'Update song details or optionally replace audio and cover art.'
          : 'Share your track with listeners on Spotify Clone.'
      }
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
            {formError}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter song title"
              required
              disabled={isSubmitting}
              className="w-full rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white placeholder-[#7c7c7c] outline-none focus:border-[#1DB954]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Genre *
            </label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              disabled={isSubmitting}
              className="w-full rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#1DB954]"
            >
              {GENRE_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {genre === 'Other' ? (
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
              Custom Genre *
            </label>
            <input
              type="text"
              value={customGenre}
              onChange={(e) => setCustomGenre(e.target.value)}
              placeholder="e.g., Synthwave"
              disabled={isSubmitting}
              className="w-full rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white placeholder-[#7c7c7c] outline-none focus:border-[#1DB954]"
            />
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell listeners about this track..."
            disabled={isSubmitting}
            className="w-full resize-none rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white placeholder-[#7c7c7c] outline-none focus:border-[#1DB954]"
          />
        </div>

        {/* Drag-and-drop audio upload */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Audio File {isEditing ? '(Optional replacement)' : '*'}
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingAudio(true);
            }}
            onDragLeave={() => setIsDraggingAudio(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingAudio(false);
              handleAudioSelect(e.dataTransfer.files?.[0]);
            }}
            onClick={() => !isSubmitting && audioInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition ${
              isDraggingAudio
                ? 'border-[#1DB954] bg-[#1DB954]/10'
                : 'border-white/15 bg-[#202020] hover:border-white/30'
            }`}
          >
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleAudioSelect(e.target.files?.[0])}
            />
            {audioFile ? (
              <div className="flex items-center gap-2.5 text-sm text-[#1DB954]">
                <FileAudio className="h-5 w-5 shrink-0" />
                <span className="max-w-xs truncate font-medium">
                  {audioFile.name}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAudioFile(null);
                    if (audioInputRef.current) audioInputRef.current.value = '';
                  }}
                  className="rounded-full p-0.5 text-[#b3b3b3] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <UploadCloud className="mb-2 h-7 w-7 text-[#1DB954]" />
                <p className="text-sm font-medium text-white">
                  Drag and drop audio file or click to browse
                </p>
                <p className="mt-1 text-xs text-[#a7a7a7]">
                  MP3, WAV, OGG, MP4, AAC, FLAC (max 50 MB)
                </p>
              </>
            )}
          </div>
        </div>

        {/* Cover image upload + preview */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Cover Image (Optional)
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingCover(true);
              }}
              onDragLeave={() => setIsDraggingCover(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingCover(false);
                handleCoverSelect(e.dataTransfer.files?.[0]);
              }}
              onClick={() => !isSubmitting && coverInputRef.current?.click()}
              className={`flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed p-4 transition ${
                isDraggingCover
                  ? 'border-[#1DB954] bg-[#1DB954]/10'
                  : 'border-white/15 bg-[#202020] hover:border-white/30'
              }`}
            >
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleCoverSelect(e.target.files?.[0])}
              />
              <ImagePlus className="h-6 w-6 shrink-0 text-[#b3b3b3]" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {coverFile ? coverFile.name : 'Choose or drop cover art'}
                </p>
                <p className="text-xs text-[#a7a7a7]">JPEG, PNG, WebP</p>
              </div>
            </div>

            {coverPreview ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
                {coverFile ? (
                  <button
                    type="button"
                    onClick={clearCoverSelection}
                    aria-label="Remove selected cover"
                    className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white hover:bg-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {isSubmitting ? (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[#b3b3b3]">
              <span>
                {uploadProgress < 100
                  ? 'Uploading media...'
                  : 'Processing on server...'}
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#282828]">
              <div
                className="h-full bg-[#1DB954] transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-black transition hover:scale-[1.02] hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? isEditing
                ? 'Saving...'
                : 'Uploading...'
              : isEditing
                ? 'Save Changes'
                : 'Upload Song'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
