import { ShieldCheck, CheckCircle2, UserCheck, AlertCircle, Clock } from 'lucide-react';
import { getDictionary } from '../../utils/i18n';

const BADGE_STYLES = {
  officially_verified: {
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    icon: ShieldCheck,
    key: 'verified',
  },
  source_checked: {
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    icon: CheckCircle2,
    key: 'sourceChecked',
  },
  user_submitted: {
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    icon: UserCheck,
    key: 'userSubmitted',
  },
  unverified: {
    classes: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    icon: AlertCircle,
    key: 'unverified',
  },
  expired: {
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: Clock,
    key: 'expired',
  },
};

export default function VerificationBadge({ status = 'source_checked', language = 'en' }) {
  const dict = getDictionary(language);
  const config = BADGE_STYLES[status] || BADGE_STYLES.unverified;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${config.classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{dict.common[config.key]}</span>
    </span>
  );
}
