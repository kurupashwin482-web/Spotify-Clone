import { ImagePlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import useLibrary from '../hooks/useLibrary';
import useToast from '../hooks/useToast';
import * as playlistService from '../services/playlistService';
import { getErrorMessage } from '../utils/formatters';
import { validateImageFile } from '../utils/validators';
import Modal from './Modal';

export default function CreatePlaylistModal({
  isOpen,
  onClose,
  onSuccess,
  editingPlaylist = null,
}) {
  const isEditing = Boolean(editingPlaylist);
  const { showSuccess, showError } = useToast();
  const { refreshLibrary } = useLibrary();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPlaylist) {
      setTitle(editingPlaylist.title || '');
      setDescription(editingPlaylist.description || '');
      setCoverPreview(editingPlaylist.coverImageUrl || null);
    } else {
      setTitle('');
      setDescription('');
      setCoverPreview(null);
    }
    setCoverFile(null);
    setFormError('');
  }, [isOpen, editingPlaylist]);

  useEffect(() => {
    return () => {
      if (coverPreview && coverPreview.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreview);
      }
    };
  }, [coverPreview]);

  const handleCoverSelect = (file) => {
    if (!file) return;
    const err = validateImageFile(file);
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    if (coverPreview && coverPreview.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Playlist title is required.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    if (coverFile) {
      formData.append('coverImage', coverFile);
    }

    setIsSubmitting(true);
    try {
      const data = isEditing
        ? await playlistService.updatePlaylist(editingPlaylist._id, formData)
        : await playlistService.createPlaylist(formData);

      await refreshLibrary();
      showSuccess(
        isEditing
          ? 'Playlist updated successfully!'
          : 'Playlist created successfully!'
      );
      if (onSuccess) onSuccess(data.playlist);
      onClose();
    } catch (err) {
      const msg = getErrorMessage(
        err,
        isEditing ? 'Failed to update playlist.' : 'Failed to create playlist.'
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
      title={isEditing ? 'Edit Playlist' : 'Create Playlist'}
      subtitle="Build a collection of songs from any artist."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError ? (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
            {formError}
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Playlist Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Late Night Focus"
            required
            disabled={isSubmitting}
            className="w-full rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white placeholder-[#7c7c7c] outline-none focus:border-[#1DB954]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add an optional description..."
            disabled={isSubmitting}
            className="w-full resize-none rounded-lg border border-white/10 bg-[#242424] px-3.5 py-2.5 text-sm text-white placeholder-[#7c7c7c] outline-none focus:border-[#1DB954]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#b3b3b3]">
            Cover Image (Optional)
          </label>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="flex flex-1 items-center gap-3 rounded-xl border border-dashed border-white/20 bg-[#202020] p-4 text-left transition hover:border-white/40"
            >
              <ImagePlus className="h-6 w-6 shrink-0 text-[#b3b3b3]" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {coverFile ? coverFile.name : 'Select cover image'}
                </p>
                <p className="text-xs text-[#a7a7a7]">JPEG, PNG, WebP</p>
              </div>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => handleCoverSelect(e.target.files?.[0])}
            />

            {coverPreview ? (
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <img
                  src={coverPreview}
                  alt="Playlist cover preview"
                  className="h-full w-full object-cover"
                />
                {coverFile ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCoverFile(null);
                      setCoverPreview(editingPlaylist?.coverImageUrl || null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-black transition hover:scale-[1.02] hover:bg-[#1ed760] disabled:opacity-50"
          >
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save Changes'
                : 'Create Playlist'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
