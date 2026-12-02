import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  ExternalLink,
  History,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  CURRENT_AFFAIRS_SUBJECTS,
  EXAM_OPTIONS,
  fetchCurrentAffairs,
  fetchDailyQuizQuestions,
  fetchQuizHistory,
  saveQuizAttempt,
} from '../services/currentAffairsService';
import { fetchOpportunities } from '../services/opportunitiesService';
import { updateUserPreferences } from '../services/userService';
import { setPageTitle } from '../utils/formatters';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/StatusState';

export default function CurrentAffairsPage() {
  const {
    user,
    language,
    dashboardData,
    refreshDashboard,
    handleBookmarkCurrentAffairs,
    showToast,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'notes';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [subject, setSubject] = useState('All Subjects');
  const [examFilter, setExamFilter] = useState('All');
  const [revisionRange, setRevisionRange] = useState('all');

  const [entries, setEntries] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);
  const [govtDeadlines, setGovtDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Target exams (optional)
  const [targetExams, setTargetExams] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ooru360_target_exams') || '[]');
    } catch {
      return [];
    }
  });

  // Quiz state
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);

  useEffect(() => {
    if (dashboardData.preferences?.preferred_exam_types?.length) {
      setTargetExams(dashboardData.preferences.preferred_exam_types);
    }
  }, [dashboardData.preferences]);

  const loadExamHub = async () => {
    setLoading(true);
    setError('');
    try {
      const [caData, qData, histData, opps] = await Promise.all([
        fetchCurrentAffairs({ subject, exam: examFilter, range: revisionRange }),
        fetchDailyQuizQuestions(),
        fetchQuizHistory(user?.id),
        fetchOpportunities({ sector: 'government' }),
      ]);
      setEntries(caData);
      setQuizQuestions(qData);
      setQuizHistory(histData);
      setGovtDeadlines(opps.slice(0, 4));
    } catch (err) {
      setError(err.message || 'Could not load current affairs hub.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageTitle('Current Affairs & Exam Prep');
    loadExamHub();
  }, [subject, examFilter, revisionRange, user?.id]);

  async function toggleTargetExam(examName) {
    const next = targetExams.includes(examName)
      ? targetExams.filter((e) => e !== examName)
      : [...targetExams, examName];
    setTargetExams(next);
    localStorage.setItem('ooru360_target_exams', JSON.stringify(next));
    if (user) {
      try {
        await updateUserPreferences(user.id, {
          ...(dashboardData.preferences || {}),
          preferred_exam_types: next,
        });
        await refreshDashboard();
      } catch (err) {
        console.error(err);
      }
    }
  }

  function handleDownloadNotes() {
    const sourceList =
      activeTab === 'bookmarked' ? dashboardData.savedCurrentAffairs || [] : entries;
    if (sourceList.length === 0) {
      showToast('No notes available to download for current selection.', 'error');
      return;
    }

    const lines = [
      '# Ooru360 Current Affairs Revision Notes',
      `Generated on: ${new Date().toLocaleDateString('en-IN')}`,
      `Filter: ${subject} | ${examFilter}`,
      '',
      ...sourceList.flatMap((item, idx) => [
        `## ${idx + 1}. ${item.headline}`,
        `Subject: ${item.subject} | Exams: ${(item.exam_category || []).join(', ')}`,
        '',
        item.simplified_explanation,
        '',
        'Important Facts:',
        ...(item.important_facts || []).map((f) => `- ${f}`),
        '',
        `Why it matters: ${item.why_it_matters}`,
        `Exam relevance: ${item.exam_relevance}`,
        `Source: ${item.source_url}`,
        '---',
        '',
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ooru360-current-affairs-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Revision material downloaded!');
  }

  async function handleSubmitQuiz() {
    let score = 0;
    quizQuestions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correct_option) score += 1;
    });
    setQuizScore(score);
    setQuizSubmitted(true);

    try {
      await saveQuizAttempt({
        userId: user?.id,
        quizId: `daily-${new Date().toISOString().slice(0, 10)}`,
        totalQuestions: quizQuestions.length,
        score,
        answers: selectedAnswers,
      });
      const hist = await fetchQuizHistory(user?.id);
      setQuizHistory(hist);
      await refreshDashboard();
      showToast(`Quiz completed! Score: ${score}/${quizQuestions.length}`);
    } catch (err) {
      console.error(err);
    }
  }

  function handleResetQuiz() {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setCurrentIdx(0);
  }

  const displayedEntries =
    activeTab === 'bookmarked' ? dashboardData.savedCurrentAffairs || [] : entries;

  const currentQuestion = quizQuestions[currentIdx];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header & Optional Exam Profile */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#9B1B1B]">
              <Award className="h-4 w-4" />
              Government Exam Preparation & Daily Current Affairs
            </span>
            <h1 className="mt-1 font-editorial text-3xl font-bold text-zinc-950">
              Current Affairs, Revision Notes & Daily Quiz
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Structured facts, exam relevance, and MCQs for UPSC, TNPSC, SSC, Banking, and Railway aspirants.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setActiveTab('notes');
                setSearchParams({});
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'notes'
                  ? 'bg-[#9B1B1B] text-white'
                  : 'border border-zinc-300 bg-white text-zinc-700'
              }`}
            >
              Daily Notes
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('quiz');
                setSearchParams({ tab: 'quiz' });
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'quiz'
                  ? 'bg-[#9B1B1B] text-white'
                  : 'border border-zinc-300 bg-white text-zinc-700'
              }`}
            >
              Daily Quiz ({quizQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookmarked')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'bookmarked'
                  ? 'bg-[#9B1B1B] text-white'
                  : 'border border-zinc-300 bg-white text-zinc-700'
              }`}
            >
              Saved Notes ({(dashboardData.savedCurrentAffairs || []).length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === 'dashboard'
                  ? 'bg-[#9B1B1B] text-white'
                  : 'border border-zinc-300 bg-white text-zinc-700'
              }`}
            >
              Exam Dashboard
            </button>
          </div>
        </div>

        {/* Optional Target Exam Selector */}
        <div className="mt-5 border-t border-zinc-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-700">
              Optional: Select target exams for personalized topic focus
            </span>
            <button
              type="button"
              onClick={handleDownloadNotes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:border-[#9B1B1B] hover:text-[#9B1B1B]"
            >
              <Download className="h-3.5 w-3.5" />
              Download Revision Notes (.md)
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {EXAM_OPTIONS.map((ex) => {
              const active = targetExams.includes(ex);
              return (
                <button
                  key={ex}
                  type="button"
                  onClick={() => toggleTargetExam(ex)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300'
                  }`}
                >
                  {ex}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {loading && <LoadingState label="Loading exam preparation hub..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadExamHub} />}

      {/* NOTES & BOOKMARKS TAB */}
      {!loading && !error && (activeTab === 'notes' || activeTab === 'bookmarked') && (
        <div className="space-y-5">
          {activeTab === 'notes' && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-3">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-label="Filter by subject"
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                {CURRENT_AFFAIRS_SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={examFilter}
                onChange={(e) => setExamFilter(e.target.value)}
                aria-label="Filter by exam"
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="All">All Exams</option>
                {EXAM_OPTIONS.map((ex) => (
                  <option key={ex} value={ex}>
                    {ex}
                  </option>
                ))}
              </select>

              <select
                value={revisionRange}
                onChange={(e) => setRevisionRange(e.target.value)}
                aria-label="Revision period"
                className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm"
              >
                <option value="all">All Recent Notes</option>
                <option value="today">Today&apos;s Briefing</option>
                <option value="week">Weekly Revision (7d)</option>
                <option value="month">Monthly Revision (30d)</option>
              </select>
            </div>
          )}

          {displayedEntries.length === 0 ? (
            <EmptyState
              title={activeTab === 'bookmarked' ? 'No bookmarked notes yet' : 'No current affairs match this filter'}
              description="Bookmark key current affairs topics while reading to build your quick revision deck."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {displayedEntries.map((item) => {
                const isSaved = (dashboardData.savedCurrentAffairs || []).some((c) => c.id === item.id);
                const headline = language === 'ta' && item.headline_ta ? item.headline_ta : item.headline;
                const explanation =
                  language === 'ta' && item.simplified_explanation_ta
                    ? item.simplified_explanation_ta
                    : item.simplified_explanation;

                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-md bg-[#9B1B1B]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#9B1B1B] uppercase">
                            {item.subject}
                          </span>
                          {(item.exam_category || []).map((ex) => (
                            <span
                              key={ex}
                              className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[10px] font-semibold text-zinc-700"
                            >
                              {ex}
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleBookmarkCurrentAffairs(item.id)}
                          className={`rounded-lg border p-1.5 transition ${
                            isSaved
                              ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 text-[#9B1B1B]'
                              : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <h2 className="mt-3 font-editorial text-xl font-bold text-zinc-950">{headline}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-700">{explanation}</p>

                      <div className="mt-4 rounded-xl bg-[#FAF8F5] p-3.5">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                          Important Facts
                        </h3>
                        <ul className="mt-2 space-y-1.5">
                          {(item.important_facts || []).map((fact, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-zinc-700">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                              <span>{fact}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-3 space-y-1 text-xs text-zinc-600">
                        <p>
                          <strong className="text-zinc-900">Why it matters:</strong> {item.why_it_matters}
                        </p>
                        <p>
                          <strong className="text-zinc-900">Exam relevance:</strong> {item.exam_relevance}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500">
                      <span>Date: {item.published_date}</span>
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#9B1B1B] hover:underline"
                      >
                        Official Source <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* INTERACTIVE DAILY QUIZ TAB */}
      {!loading && !error && activeTab === 'quiz' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {quizQuestions.length === 0 ? (
              <EmptyState title="No quiz questions loaded yet" />
            ) : quizSubmitted ? (
              <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#9B1B1B]">
                      Quiz Completed
                    </span>
                    <h2 className="mt-1 font-editorial text-2xl font-bold text-zinc-950">
                      Your Score: {quizScore} / {quizQuestions.length}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetQuiz}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B1B1B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retake Quiz
                  </button>
                </div>

                <div className="space-y-4">
                  {quizQuestions.map((q, idx) => {
                    const userAns = selectedAnswers[q.id];
                    const isCorrect = userAns === q.correct_option;
                    return (
                      <div key={q.id} className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-zinc-900">
                            {idx + 1}. {q.question}
                          </p>
                          {isCorrect ? (
                            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                          ) : (
                            <XCircle className="h-5 w-5 shrink-0 text-rose-700" />
                          )}
                        </div>
                        <p className="mt-2 text-xs text-zinc-700">
                          Your answer: <strong>{userAns || 'Unanswered'}</strong> • Correct:{' '}
                          <strong className="text-emerald-800">{q.correct_option}</strong>
                        </p>
                        <p className="mt-2 rounded-lg bg-white p-3 text-xs leading-relaxed text-zinc-700 border border-zinc-200">
                          <strong>Explanation:</strong> {q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                  <span>
                    Question {currentIdx + 1} of {quizQuestions.length}
                  </span>
                  <span>
                    {Object.keys(selectedAnswers).length} / {quizQuestions.length} answered
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className="h-full bg-[#9B1B1B] transition-all"
                    style={{ width: `${((currentIdx + 1) / quizQuestions.length) * 100}%` }}
                  />
                </div>

                {currentQuestion && (
                  <div className="mt-6 space-y-4">
                    <h2 className="font-editorial text-xl font-bold text-zinc-950">
                      {currentQuestion.question}
                    </h2>

                    <div className="space-y-2.5">
                      {['A', 'B', 'C', 'D'].map((optKey) => {
                        const optText = currentQuestion[`option_${optKey.toLowerCase()}`];
                        const isSelected = selectedAnswers[currentQuestion.id] === optKey;
                        return (
                          <button
                            key={optKey}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({
                                ...prev,
                                [currentQuestion.id]: optKey,
                              }))
                            }
                            className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                              isSelected
                                ? 'border-[#9B1B1B] bg-[#9B1B1B]/10 font-semibold text-[#9B1B1B]'
                                : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300'
                            }`}
                          >
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                isSelected ? 'bg-[#9B1B1B] text-white' : 'bg-zinc-100 text-zinc-700'
                              }`}
                            >
                              {optKey}
                            </span>
                            <span>{optText}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-100 pt-4">
                      <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => i - 1)}
                        className="rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <div className="flex gap-2">
                        {currentIdx < quizQuestions.length - 1 ? (
                          <button
                            type="button"
                            onClick={() => setCurrentIdx((i) => i + 1)}
                            className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-[#9B1B1B]"
                          >
                            Next Question
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            className="rounded-xl bg-[#9B1B1B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#7F1515]"
                          >
                            Submit & Check Score
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-zinc-950">
                <History className="h-4 w-4 text-[#9B1B1B]" />
                Recent Quiz History
              </div>
              {quizHistory.length === 0 ? (
                <p className="mt-3 text-xs text-zinc-500">
                  Complete today&apos;s quiz to record your score and track progress.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {quizHistory.slice(0, 6).map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-zinc-700">
                        {new Date(h.completed_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </span>
                      <span className="font-bold text-[#9B1B1B]">
                        {h.score} / {h.total_questions}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* PERSONALIZED EXAM DASHBOARD TAB */}
      {!loading && !error && activeTab === 'dashboard' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs lg:col-span-2 space-y-4">
            <h2 className="font-editorial text-xl font-bold text-zinc-950">
              Recommended Topics {targetExams.length > 0 ? `(${targetExams.join(', ')})` : ''}
            </h2>
            <div className="space-y-3">
              {entries
                .filter(
                  (e) =>
                    targetExams.length === 0 ||
                    (e.exam_category || []).some((cat) => targetExams.includes(cat))
                )
                .map((e) => (
                  <div key={e.id} className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-4">
                    <span className="text-[10px] font-bold uppercase text-[#9B1B1B]">{e.subject}</span>
                    <h3 className="mt-1 font-editorial text-base font-bold text-zinc-950">
                      {e.headline}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600">{e.exam_relevance}</p>
                  </div>
                ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-950">
                <BookOpen className="h-4 w-4 text-[#9B1B1B]" />
                Upcoming Govt Recruitment Deadlines
              </h3>
              <ul className="mt-3 space-y-2.5">
                {govtDeadlines.map((opp) => (
                  <li key={opp.id} className="border-b border-zinc-100 pb-2 text-xs last:border-none">
                    <Link
                      to={`/opportunities/${opp.id}`}
                      className="font-semibold text-zinc-900 hover:text-[#9B1B1B]"
                    >
                      {opp.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {opp.organization} • Deadline: {opp.application_deadline || 'Open'}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-zinc-950">Preparation Summary</h3>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Saved Revision Notes</dt>
                  <dd className="font-bold text-zinc-900">
                    {(dashboardData.savedCurrentAffairs || []).length}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600">Quizzes Completed</dt>
                  <dd className="font-bold text-zinc-900">{quizHistory.length}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
