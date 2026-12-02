import { useState } from 'react';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { EXPLAIN_MODES, generateArticleExplanation } from '../../services/aiService';
import { formatLocationLabel } from '../../utils/locationHelpers';

export default function ExplainThisPanel({ article, language = 'en', userLocation }) {
  const [activeMode, setActiveMode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  async function handleExplain(modeId) {
    setActiveMode(modeId);
    setLoading(true);
    setError('');
    try {
      const response = await generateArticleExplanation({
        article,
        mode: modeId,
        language,
        locationLabel: formatLocationLabel(userLocation),
      });
      setResult(response);
    } catch (err) {
      setError(err.message || 'Unable to generate explanation right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      aria-labelledby="explain-this-heading"
      className="rounded-2xl border border-[#9B1B1B]/20 bg-gradient-to-br from-white to-[#FAF8F5] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#9B1B1B] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 id="explain-this-heading" className="text-lg font-bold text-zinc-950">
              {language === 'ta' ? 'இதை எளிமையாகப் புரிந்துகொள்ளுங்கள் (Explain This)' : 'Explain This'}
            </h2>
            <p className="text-xs text-zinc-500">
              {language === 'ta'
                ? 'உங்களுக்குத் தேவையான கோணத்தைத் தேர்ந்தெடுக்கவும்'
                : 'Choose a perspective to understand what this news means for you.'}
            </p>
          </div>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
          AI-Assisted Explanation
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {EXPLAIN_MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => handleExplain(mode.id)}
            disabled={loading && activeMode === mode.id}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              activeMode === mode.id
                ? 'border-[#9B1B1B] bg-[#9B1B1B] text-white shadow-xs'
                : 'border-zinc-200 bg-white text-zinc-800 hover:border-[#9B1B1B]/50 hover:text-[#9B1B1B]'
            }`}
          >
            {language === 'ta' ? mode.labelTa : mode.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-zinc-200 bg-white p-4 text-xs font-medium text-zinc-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#9B1B1B]" />
          <span>Generating clear explanation...</span>
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && result && (
        <div className="mt-4 rounded-xl border border-zinc-200 bg-white p-4">
          {result.explanation ? (
            <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-800">{result.explanation}</p>
          ) : (
            <p className="text-xs text-amber-800">{result.disclaimer}</p>
          )}
          <p className="mt-3 border-t border-zinc-100 pt-2.5 text-[11px] text-zinc-500">
            <strong>Notice:</strong> {result.disclaimer}
          </p>
        </div>
      )}
    </section>
  );
}
