import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';

export function LoadingState({ label = 'Loading latest updates...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200/80 bg-white/70 py-14 px-6 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#9B1B1B]" />
      <p className="mt-3 text-sm font-medium text-zinc-600">{label}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong while fetching data.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 py-10 px-6 text-center">
      <AlertTriangle className="h-7 w-7 text-rose-700" />
      <p className="mt-2.5 text-sm font-medium text-rose-900">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7F1515]"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title = 'No matching entries found',
  description = 'Try clearing active filters or expanding your selected location.',
  action,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white/60 py-12 px-6 text-center">
      <Inbox className="h-8 w-8 text-zinc-400" />
      <h3 className="mt-3 text-base font-semibold text-zinc-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-zinc-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
