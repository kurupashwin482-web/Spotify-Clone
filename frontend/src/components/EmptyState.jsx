import { Music } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Music,
  title,
  description,
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-[#181818]/70 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#242424] text-[#b3b3b3]">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm text-[#b3b3b3]">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
