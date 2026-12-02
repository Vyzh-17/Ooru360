import { httpsCallable } from 'firebase/functions';
import { functions, isFirebaseConfigured, isDevFallbackMode } from './firebase';

export const EXPLAIN_MODES = [
  { id: 'simple', label: 'Explain in simple language', labelTa: 'எளிய தமிழில் விளக்கம்' },
  { id: 'why_it_matters', label: 'Why does this matter?', labelTa: 'இது ஏன் முக்கியம்?' },
  { id: 'ordinary_citizens', label: 'How does this affect ordinary citizens?', labelTa: 'சாமானிய மக்களுக்கு என்ன தாக்கம்?' },
  { id: 'india_impact', label: 'What is the impact on India?', labelTa: 'இந்தியாவிற்கு என்ன தாக்கம்?' },
  { id: 'local_impact', label: 'What is the impact on my state or city?', labelTa: 'என் மாநிலம் / ஊருக்கு என்ன தாக்கம்?' },
  { id: 'students', label: 'What should students know?', labelTa: 'மாணவர்கள் அறிய வேண்டியது என்ன?' },
  { id: 'exam_aspirants', label: 'What should government exam aspirants remember?', labelTa: 'போட்டித் தேர்வு மாணவர்கள் கவனிக்க வேண்டியது' },
];

export async function generateArticleExplanation({ article, mode, language = 'en', locationLabel = 'India' }) {
  if (isFirebaseConfigured) {
    const callable = httpsCallable(functions, 'explainArticle');
    const result = await callable({
      title: article.title,
      summary: article.summary,
      content: article.content || '',
      mode,
      language,
      locationLabel,
    });
    return result.data;
  }

  if (isDevFallbackMode) {
    const modeObj = EXPLAIN_MODES.find((m) => m.id === mode) || EXPLAIN_MODES[0];
    const isTamil = language === 'ta';
    const headline = isTamil && article.title_ta ? article.title_ta : article.title;
    const baseSummary = isTamil && article.summary_ta ? article.summary_ta : article.summary;

    const contextHint = {
      simple: isTamil ? `சுருக்கமாக: ${baseSummary}` : `In plain terms: ${baseSummary}`,
      why_it_matters: isTamil
        ? `முக்கியத்துவம்: ${headline} என்ற செய்தி பொது சேவைகள் மற்றும் கொள்கை முடிவுகளுடன் நேரடியாக தொடர்புடையது.`
        : `Why it matters: Developments around "${article.title}" shape public infrastructure, household decisions, or institutional policy.`,
      ordinary_citizens: isTamil
        ? `மக்களுக்கான தாக்கம்: அன்றாட செலவுகள், சேவைகள் மற்றும் உள்ளூர் வசதிகளில் இதன் தாக்கத்தை ${article.source_name} வெளியீட்டின் மூலம் தொடர்ந்து கவனிக்கலாம்.`
        : `Citizen lens: Check how this affects local services, household budgets, or eligibility timelines using the official source (${article.source_name}).`,
      india_impact: isTamil
        ? `தேசிய தாக்கம்: இது இந்திய அளவிலான கொள்கை மற்றும் பொருளாதார சூழலுடன் இணைந்து பார்க்கப்பட வேண்டிய செய்தியாகும்.`
        : `India perspective: This connects with national priorities across public infrastructure, digital governance, or macroeconomic stability.`,
      local_impact: isTamil
        ? `${locationLabel} பகுதிக்கான பார்வை: மாநில மற்றும் மாவட்ட அளவிலான அறிவிப்புகளைக் கவனத்தில் கொள்ளுங்கள்.`
        : `For ${locationLabel}: Watch for follow-up district or state-level implementation notices linked to this update.`,
      students: isTamil
        ? `மாணவர்கள் கவனிக்க: கல்வி, தொழில்நுட்பம் மற்றும் வேலைவாய்ப்புத் திட்டங்களுடன் இதற்குத் தொடர்பு உள்ளதா என்பதைப் பாருங்கள்.`
        : `Student takeaway: Note the institutions involved and watch Ooru360 Opportunities for related internships, scholarships, or skill programs.`,
      exam_aspirants: isTamil
        ? `தேர்வுக் குறிப்பு: அமைப்பு (${article.source_name}), முக்கியத் திட்டம் மற்றும் தொடர்புடைய துறைகளைக் குறித்துக் கொள்ளுங்கள்.`
        : `Exam pointer: Note the issuing body (${article.source_name}), policy mechanism, and constitutional/institutional relevance for UPSC/TNPSC/SSC.`,
    }[mode];

    return {
      configured: true,
      ai_generated: true,
      disclaimer:
        'Development preview explanation. Connect Firebase + GEMINI_API_KEY / OPENAI_API_KEY Cloud Functions secret for live AI explanations.',
      mode,
      modeLabel: isTamil ? modeObj.labelTa : modeObj.label,
      explanation: contextHint,
    };
  }

  throw new Error('AI explanation requires Firebase Cloud Functions to be configured.');
}

export async function translateArticleText({ text, targetLanguage, sourceLanguage = 'en' }) {
  if (!text) return { translatedText: text, configured: true };
  if (isFirebaseConfigured) {
    const callable = httpsCallable(functions, 'translateContent');
    const result = await callable({ text, targetLanguage, sourceLanguage });
    return result.data;
  }
  return {
    configured: false,
    translatedText: null,
    message: 'Live server-side translation activates when Firebase Cloud Functions are configured.',
  };
}
