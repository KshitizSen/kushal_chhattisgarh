import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BriefcaseBusiness, CalendarCheck, CalendarDays, CalendarX2, CheckCircle2, ChevronRight, ClipboardPen, Clock3, LogIn, LogOut, Percent, UserCheck, UserX,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card, { StatCard } from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import VtFeedback from '../../components/vt/VtFeedback';
import VtLocationModal from '../../components/vt/VtLocationModal';
import VtTextArea from '../../components/vt/VtTextArea';
import useVtRequest from '../../hooks/useVtRequest';
import { getTodayAttendance, requestLeaveCancellation } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import { formatDate, formatTime, getApiError, getAttendanceStatus, getToday } from '../../utils/vtUtils';

const ACTIONS = [
  { to: '/vt/daily-report', title: 'Daily Report', description: 'View hours & logs', icon: Clock3 },
  { to: '/vt/leave', title: 'Apply Leave', description: 'Request time off', icon: CalendarCheck },
  { to: '/vt/regularization', title: 'Request Form', description: 'Regularize a missed attendance', icon: ClipboardPen },
  { to: '/vt/on-duty', title: 'On Duty', description: 'Apply for and track on-duty requests', icon: BriefcaseBusiness },
  { to: '/vt/calendar', title: 'Calendar', description: 'Month view of attendance and holidays', icon: CalendarDays },
];

const getTodayState = (attendance) => {
  const checkedIn = Boolean(attendance.check_in);
  const checkedOut = Boolean(attendance.check_out);
  if (attendance.status === 'on_leave') return { label: 'On Leave', action: 'cancel-leave' };
  if (attendance.status === 'od') return { label: 'On Duty', action: null };
  if (checkedIn && checkedOut) return { label: 'Work Completed', action: null };
  if (checkedIn) return { label: 'Checked In', action: 'check-out' };
  return { label: 'Ready to Start', action: 'check-in' };
};

const LeaveCancellationModal = ({ userId, onClose, onDone }) => {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (!reason.trim()) {
      toast.error('Please enter a reason.');
      return;
    }
    setSubmitting(true);
    try {
      const result = await requestLeaveCancellation(userId, reason.trim());
      toast.success(result.message || 'Leave cancellation request submitted.');
      onDone();
    } catch (error) {
      toast.error(getApiError(error));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Request Leave Cancellation"
      size="sm"
      closeOnOverlayClick={!submitting}
      footer={(
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Close</Button>
          <Button onClick={submit} loading={submitting}>Submit Request</Button>
        </>
      )}
    >
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">
        This cancels your approved leave for today only. You can check in after the request is approved.
      </p>
      <VtTextArea label="Reason" required value={reason} onChange={(event) => setReason(event.target.value)} />
    </Modal>
  );
};

const Dashboard = () => {
  const user = useAuthStore((state) => state.user);
  const [modal, setModal] = useState(null);
  const { data, error, loading, reload } = useVtRequest(useCallback(() => getTodayAttendance(user.id), [user.id]));

  const closeAndReload = () => {
    setModal(null);
    reload();
  };

  const renderContent = () => {
    const today = getTodayState(data);
    const dayStatus = getAttendanceStatus(data.status);
    const summary = data.monthly_summary || {};
    const present = Number(summary.present || 0);
    const absent = Number(summary.absent || 0);
    const totalDays = present + absent + Number(summary.late || 0) + Number(summary.half_day || 0) + Number(summary.on_leave || 0);
    const rate = totalDays ? Math.round((present / totalDays) * 100) : 0;
    // Before check-in the API answers "absent"; show the day type only when it says something more.
    const showDayStatus = !['absent', 'present'].includes(dayStatus.key);

    return (
      <div className="space-y-5">
        <Card variant="elevated" padding="lg">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {formatDate(getToday(), { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-gray-900 dark:text-white">
                Hello, {data.vt_profile?.name || user.name}
              </h2>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{today.label}</span>
                {showDayStatus && today.action !== 'cancel-leave' && (
                  <Badge variant={dayStatus.variant} outline size="sm">{dayStatus.label}</Badge>
                )}
              </div>
              <dl className="mt-3 flex gap-6 text-sm">
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">In Time</dt>
                  <dd className="text-base font-semibold text-gray-900 dark:text-white">{formatTime(data.check_in)}</dd>
                </div>
                <div>
                  <dt className="text-gray-500 dark:text-gray-400">Out Time</dt>
                  <dd className="text-base font-semibold text-gray-900 dark:text-white">{formatTime(data.check_out)}</dd>
                </div>
              </dl>
            </div>

            <div className="md:min-w-64">
              {today.action === 'check-in' && (
                <Button size="lg" variant="success" className="min-h-14 w-full" onClick={() => setModal('check-in')} leftIcon={<LogIn className="h-5 w-5" />}>Check-In</Button>
              )}
              {today.action === 'check-out' && (
                <Button size="lg" variant="danger" className="min-h-14 w-full" onClick={() => setModal('check-out')} leftIcon={<LogOut className="h-5 w-5" />}>Check-Out</Button>
              )}
              {today.action === 'cancel-leave' && (
                <Button size="lg" variant="outline" className="min-h-14 w-full" onClick={() => setModal('cancel-leave')} leftIcon={<CalendarX2 className="h-5 w-5" />}>Request Leave Cancellation</Button>
              )}
              {!today.action && (
                <p className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-gray-100 px-4 font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <CheckCircle2 className="h-5 w-5 text-success-600" />
                  {today.label}
                </p>
              )}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard tone="green" title="Present this month" value={present} icon={<UserCheck className="h-6 w-6" />} />
          <StatCard tone="red" title="Absent this month" value={absent} icon={<UserX className="h-6 w-6" />} />
          <StatCard title="Attendance rate" value={`${rate}%`} icon={<Percent className="h-6 w-6" />} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {ACTIONS.map(({ to, title, description, icon: Icon }) => (
            <Link key={to} to={to} className="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
              <Card variant="elevated" hover className="h-full">
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 shrink-0 text-primary-600 dark:text-primary-400" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">{title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <VtFeedback loading={loading && !data} error={error} onRetry={reload}>
        {data && renderContent()}
      </VtFeedback>
      {(modal === 'check-in' || modal === 'check-out') && (
        <VtLocationModal isCheckOut={modal === 'check-out'} onClose={() => setModal(null)} onDone={closeAndReload} />
      )}
      {modal === 'cancel-leave' && (
        <LeaveCancellationModal userId={user.id} onClose={() => setModal(null)} onDone={closeAndReload} />
      )}
    </>
  );
};

export default Dashboard;
