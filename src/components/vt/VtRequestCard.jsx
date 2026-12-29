import { CalendarDays, ChevronRight } from 'lucide-react';
import Card from '../common/Card';
import { StatusBadge } from '../common/Badge';

const normalizeStatus = (status) => {
  const value = String(status || '').toLowerCase().trim();
  if (value === 'accepted' || value === 'approved') return 'approved';
  if (value === 'rejected') return 'rejected';
  if (value === 'cancelled' || value === 'canceled') return 'cancelled';
  return 'pending';
};

const Approval = ({ label, status }) => (
  <span className="flex items-center gap-2">
    <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</span>
    <StatusBadge status={normalizeStatus(status)} />
  </span>
);

/** One leave, on-duty or regularization request with its HM → VTP approval status. */
const VtRequestCard = ({ title, hmStatus, vtpStatus, reason, reasonLabel = 'Reason', children }) => (
  <Card variant="elevated">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
        <CalendarDays className="h-5 w-5 text-primary-500" />
        {title}
      </p>
      {normalizeStatus(hmStatus) === 'cancelled' ? (
        <Approval label="Status" status="cancelled" />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Approval label="HM" status={hmStatus} />
          <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden="true" />
          <Approval label="VTP" status={vtpStatus} />
        </div>
      )}
    </div>
    <div className="mt-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-800/60">
      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{reasonLabel}</p>
      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-700 dark:text-gray-200">{reason || 'No reason provided'}</p>
    </div>
    {children}
  </Card>
);

export default VtRequestCard;
