import { useCallback, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import VtFeedback from '../../components/vt/VtFeedback';
import useVtRequest from '../../hooks/useVtRequest';
import { getDailyReport } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import {
  ATTENDANCE_LEGEND, addMonths, formatDate, formatMonth, formatTime, getAttendanceStatus, getToday, getWeekday,
} from '../../utils/vtUtils';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// The API marks days that have not happened yet as absent.
const getDay = (row, today) => (row.date > today && row.status === 'absent' ? { ...row, status: null } : row);

const AttendanceCalendar = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const today = getToday();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedDate, setSelectedDate] = useState(today);

  const { data, error, loading, reload } = useVtRequest(useCallback(
    () => getDailyReport({ userId, filter_type: 'month', filter_value: month, limit: 31 }),
    [userId, month],
  ));

  const days = [...(data?.data || [])]
    .sort((first, second) => first.date.localeCompare(second.date))
    .map((row) => getDay(row, today));
  const selected = days.find((day) => day.date === selectedDate);
  const selectedStatus = selected?.status ? getAttendanceStatus(selected.status) : null;

  const changeMonth = (step) => {
    const nextMonth = addMonths(month, step);
    setMonth(nextMonth);
    setSelectedDate(nextMonth === today.slice(0, 7) ? today : `${nextMonth}-01`);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card variant="elevated">
        <div className="mb-4 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft className="h-5 w-5" /></Button>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{formatMonth(month)}</p>
          <Button variant="ghost" size="sm" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight className="h-5 w-5" /></Button>
        </div>

        <VtFeedback loading={loading} error={error} isEmpty={!days.length} emptyText="No records found" onRetry={reload}>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {WEEKDAYS.map((weekday) => (
              <div key={weekday} className="pb-1 text-center text-xs font-semibold text-gray-500 dark:text-gray-400">{weekday}</div>
            ))}
            {days.map((day, index) => {
              const status = day.status ? getAttendanceStatus(day.status) : null;
              const isSelected = day.date === selectedDate;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDate(day.date)}
                  style={index === 0 ? { gridColumnStart: getWeekday(day.date) + 1 } : undefined}
                  aria-label={`${formatDate(day.date)}${status ? `, ${status.label}` : ''}`}
                  aria-pressed={isSelected}
                  aria-current={day.date === today ? 'date' : undefined}
                  className={`flex h-12 flex-col items-center justify-center rounded-lg text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:h-16 ${status?.cell || 'bg-gray-50 text-gray-500 dark:bg-gray-800/40 dark:text-gray-400'} ${isSelected ? 'ring-2 ring-primary-600 dark:ring-primary-400' : ''}`}
                >
                  <span className={day.date === today ? 'underline decoration-2 underline-offset-4' : ''}>{Number(day.date.slice(8))}</span>
                  {status && <span className="mt-0.5 hidden max-w-full truncate px-1 text-[11px] font-medium sm:block">{status.label}</span>}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {ATTENDANCE_LEGEND.map(({ key, label, cell }) => (
              <span key={key} className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                <span className={`h-3 w-3 rounded ${cell}`} />
                {label}
              </span>
            ))}
          </div>
        </VtFeedback>
      </Card>

      <Card variant="elevated">
        <p className="font-semibold text-gray-900 dark:text-white">
          {formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
        {selectedStatus ? (
          <div className="mt-3 space-y-3 text-sm text-gray-700 dark:text-gray-200">
            <Badge variant={selectedStatus.variant} outline size="sm">{selectedStatus.label}</Badge>
            {(selected.check_in || selected.check_out) && (
              <dl className="space-y-1.5">
                {[['Check In', formatTime(selected.check_in)], ['Check Out', formatTime(selected.check_out)], ['Hours', selected.working_hours ?? '--']].map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {selectedStatus.key === 'leave' && <p>Reason: {selected.leave_reason || 'Not specified'}</p>}
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">No record for this day</p>
        )}
      </Card>
    </div>
  );
};

export default AttendanceCalendar;
