import { useState } from 'react';
import { Flag, X, CheckCircle2 } from 'lucide-react';
import { submitContentReport } from '../../services/userService';

const REPORT_REASONS = [
  'Inaccurate or outdated information',
  'Broken or unofficial link',
  'Expired opportunity still marked active',
  'Misleading headline or translation error',
  'Spam or duplicate entry',
];

export default function ReportModal({ isOpen, onClose, contentType, contentId, contentTitle, userId }) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await submitContentReport({
        userId,
        contentType,
        contentId,
        reason,
        details: details.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Could not submit report. Please sign in and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-[#9B1B1B]">
            <Flag className="h-5 w-5" />
            <h3 className="text-lg font-bold text-zinc-900">Report Incorrect Information</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-700" />
            <p className="mt-2 text-sm font-semibold text-emerald-950">Thank you for helping keep Ooru360 accurate.</p>
            <p className="mt-1 text-xs text-emerald-800">Our editorial moderation team will review this report shortly.</p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setDetails('');
                onClose();
              }}
              className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <p className="text-xs text-zinc-500 line-clamp-2">
              Reporting: <span className="font-medium text-zinc-800">{contentTitle}</span>
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                Reason
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-zinc-600">
                Additional Details (optional)
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Provide correct source URL or details..."
                className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900"
              />
            </div>

            {error && <p className="text-xs font-medium text-rose-700">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#7F1515] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
