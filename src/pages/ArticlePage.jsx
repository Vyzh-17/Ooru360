import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  ExternalLink,
  Flag,
  Languages,
  MapPin,
  Share2,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchArticleById, fetchRelatedArticles } from '../services/newsService';
import { translateArticleText } from '../services/aiService';
import { formatRelativeTime, setPageTitle } from '../utils/formatters';
import { formatLocationLabel } from '../utils/locationHelpers';
import { getDictionary } from '../utils/i18n';
import VerificationBadge from '../components/ui/VerificationBadge';
import ExplainThisPanel from '../components/news/ExplainThisPanel';
import NewsCard from '../components/news/NewsCard';
import ReportModal from '../components/ui/ReportModal';
import { LoadingState, ErrorState } from '../components/ui/StatusState';

export default function ArticlePage() {
  const { id } = useParams();
  const routeState = useLocation().state;
  const { language, location, user, dashboardData, handleBookmarkArticle, showToast } = useApp();
  const dict = getDictionary(language);

  const [article, setArticle] = useState(routeState?.article || null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(!routeState?.article);
  const [error, setError] = useState('');
  const [reportOpen, setReportOpen] = useState(false);

  const [translatedSummary, setTranslatedSummary] = useState('');
  const [translating, setTranslating] = useState(false);

  const loadArticle = async () => {
    const savedMatch = (dashboardData.savedArticles || []).find((a) => a.id === id);
    const initial = routeState?.article || savedMatch;
    if (initial) {
      setArticle(initial);
      setPageTitle(initial.title, initial.summary);
      setLoading(false);
      fetchRelatedArticles(initial).then(setRelated).catch(console.error);
      return;
    }

    setLoading(true);
    setError('');
    setTranslatedSummary('');
    try {
      const data = await fetchArticleById(id);
      setArticle(data);
      setPageTitle(data.title, data.summary);
      const rel = await fetchRelatedArticles(data);
      setRelated(rel);
    } catch (err) {
      setError(err.message || 'Could not load article.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArticle();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  async function handleServerTranslate() {
    if (!article) return;
    if (language === 'ta' && article.summary_ta) {
      setTranslatedSummary(article.summary_ta);
      return;
    }
    setTranslating(true);
    try {
      const res = await translateArticleText({
        text: article.summary,
        targetLanguage: language === 'ta' ? 'ta' : 'en',
        sourceLanguage: article.language || 'en',
      });
      if (res.translatedText) {
        setTranslatedSummary(res.translatedText);
      } else {
        showToast(res.message || 'Translation requires Edge Function API key.');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setTranslating(false);
    }
  }

  async function handleShare() {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: article.title, text: article.summary, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(shareUrl);
    showToast(dict.common.copied);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <LoadingState label="Loading article..." />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <ErrorState message={error || 'Article not found.'} onRetry={loadArticle} />
      </div>
    );
  }

  const isSaved = (dashboardData.savedArticles || []).some((a) => a.id === article.id);
  const displayTitle = language === 'ta' && article.title_ta ? article.title_ta : article.title;
  const displaySummary =
    translatedSummary ||
    (language === 'ta' && article.summary_ta ? article.summary_ta : article.summary);

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6">
      <Link
        to="/news"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-[#9B1B1B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to News
      </Link>

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[#9B1B1B]/10 px-2.5 py-0.5 text-xs font-bold text-[#9B1B1B] uppercase">
            {language === 'ta' && article.category?.name_ta
              ? article.category.name_ta
              : article.category?.name || 'News'}
          </span>
          <VerificationBadge status={article.verification_status} language={language} />
          {article.location && (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
              <MapPin className="h-3.5 w-3.5 text-[#9B1B1B]" />
              {formatLocationLabel(article.location)}
            </span>
          )}
        </div>

        <h1 className="font-editorial text-3xl font-bold leading-tight text-zinc-950 sm:text-4xl">
          {displayTitle}
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-200 py-3 text-xs text-zinc-600">
          <div className="flex flex-wrap items-center gap-2">
            <span>
              Source: <strong className="text-zinc-900">{article.source_name}</strong>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {new Date(article.published_at).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}{' '}
              ({formatRelativeTime(article.published_at, language)})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleBookmarkArticle(article)}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold transition ${
                isSaved
                  ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                  : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? dict.common.saved : dict.common.save}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              <Share2 className="h-3.5 w-3.5" />
              {dict.common.share}
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-semibold text-zinc-700 hover:text-rose-700"
            >
              <Flag className="h-3.5 w-3.5" />
              {dict.common.report}
            </button>
          </div>
        </div>
      </header>

      {article.image_url && (
        <figure className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
          <img
            src={article.image_url}
            alt={displayTitle}
            className="max-h-[440px] w-full object-cover"
          />
        </figure>
      )}

      {/* Summary & Permitted Editorial Excerpt */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Verified Summary • Original Language: {(article.language || 'en').toUpperCase()}
          </span>
          {language === 'ta' && !article.summary_ta && (
            <button
              type="button"
              onClick={handleServerTranslate}
              disabled={translating}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1 text-xs font-semibold text-zinc-700 hover:border-[#9B1B1B]"
            >
              <Languages className="h-3.5 w-3.5 text-[#9B1B1B]" />
              {translating ? 'Translating...' : 'Translate Summary to Tamil'}
            </button>
          )}
        </div>

        <p className="text-base leading-relaxed text-zinc-800 sm:text-lg">{displaySummary}</p>

        {article.content && (
          <p className="text-sm leading-relaxed text-zinc-600">{article.content}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
          <p className="text-xs text-zinc-500">
            Attribution preserved. Full reporting remains the copyright of{' '}
            <strong className="text-zinc-800">{article.source_name}</strong>.
          </p>
          <a
            href={article.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B1B1B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#7F1515]"
          >
            {dict.common.originalSource}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      {/* Explain This Interactive AI Feature */}
      <ExplainThisPanel article={article} language={language} userLocation={location} />

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="font-editorial text-2xl font-bold text-zinc-950">Related Stories</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {related.map((item) => (
              <NewsCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        contentType="news"
        contentId={article.id}
        contentTitle={article.title}
        userId={user?.id}
      />
    </article>
  );
}
