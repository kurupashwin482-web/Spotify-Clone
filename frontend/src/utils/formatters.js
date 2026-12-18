export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function getEntityId(entityOrId) {
  if (!entityOrId) return null;
  if (typeof entityOrId === 'string') return entityOrId;
  return entityOrId._id || entityOrId.id || null;
}

export function getArtistName(artist, fallback = 'Unknown Artist') {
  if (!artist) return fallback;
  if (typeof artist === 'object' && artist.username) return artist.username;
  return fallback;
}

export function getOwnerName(owner, fallback = 'User') {
  if (!owner) return fallback;
  if (typeof owner === 'object' && owner.username) return owner.username;
  return fallback;
}

export function isResourceOwner(ownerField, user) {
  const ownerId = getEntityId(ownerField);
  const userId = getEntityId(user);
  if (!ownerId || !userId) return false;
  return String(ownerId) === String(userId);
}

export function getErrorMessage(error, fallback = 'Something went wrong') {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
