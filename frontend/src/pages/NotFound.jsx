import { Disc3 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#1DB954]/15 text-[#1DB954]">
        <Disc3 className="h-9 w-9" />
      </div>
      <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#b3b3b3]">
        We can&apos;t seem to find the page you are looking for.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-full bg-white px-7 py-3 text-sm font-bold text-black transition hover:scale-105 hover:bg-neutral-200"
      >
        Home
      </Link>
    </div>
  );
}
