export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#282828] border-t-[#1DB954]" />
      {label ? <p className="text-sm text-[#b3b3b3]">{label}</p> : null}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-black">
        {content}
      </div>
    );
  }

  return content;
}
