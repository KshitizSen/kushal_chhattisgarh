import { useCallback, useState } from 'react';
import { CalendarOff, FileSpreadsheet, FileText, UserCheck, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card, { StatCard } from '../../components/common/Card';
import VtDateFilter from '../../components/vt/VtDateFilter';
import VtFeedback from '../../components/vt/VtFeedback';
import useVtRequest from '../../hooks/useVtRequest';
import { downloadAttendance, getDailyReport } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import {
  countDays, formatDate, formatMonth, formatTime, getApiError, getAttendanceStatus, getFilterRange, getToday,
} from '../../utils/vtUtils';

const FILTER_OPTIONS = [
  { value: 'this-month', label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'this-week', label: 'This Week' },
  { value: 'date', label: 'Single Date' },
  { value: 'range', label: 'Custom Date Range' },
];

const saveFile = (blob, fileName) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

const DailyReport = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const [filter, setFilter] = useState({ type: 'this-month' });
  const [downloading, setDownloading] = useState('');
  const today = getToday();

  // Stop at today: the API marks every future working day as absent.
  const range = getFilterRange(filter);
  const from = range?.from || '';
  const to = range && range.to > today ? today : range?.to || '';
  const isReady = Boolean(from && to && from <= to);

  const fetchReport = useCallback(async () => {
    if (!isReady) return null;
    return getDailyReport({
      userId,
      filter_type: from === to ? 'date' : 'date_range',
      filter_value: from === to ? from : `${from},${to}`,
      limit: countDays(from, to), // The API returns only 31 days by default.
    });
  }, [userId, from, to, isReady]);

  const { data: report, error, loading, reload } = useVtRequest(fetchReport);
  const rows = report?.data || [];
  const summary = report?.summary || {};
  const downloadMonth = (from || today).slice(0, 7);

  const handleDownload = async (format) => {
    setDownloading(format);
    try {
      const file = await downloadAttendance(downloadMonth, format);
      saveFile(file, `status_${downloadMonth}.${format === 'excel' ? 'xlsx' : 'pdf'}`);
    } catch (downloadError) {
      toast.error(getApiError(downloadError, 'Failed to download the report.'));
    } finally {
      setDownloading('');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <VtDateFilter value={filter} onChange={setFilter} options={FILTER_OPTIONS} maxDate={today} />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">Download {formatMonth(downloadMonth)}</span>
          <Button variant="ghost" size="sm" onClick={() => handleDownload('pdf')} loading={downloading === 'pdf'} disabled={Boolean(downloading)} leftIcon={<FileText className="h-4 w-4" />}>PDF</Button>
          <Button variant="ghost" size="sm" onClick={() => handleDownload('excel')} loading={downloading === 'excel'} disabled={Boolean(downloading)} leftIcon={<FileSpreadsheet className="h-4 w-4" />}>Excel</Button>
        </div>
      </div>

      <VtFeedback
        loading={isReady && loading}
        error={error}
        isEmpty={!rows.length}
        emptyText={isReady ? 'No logs found for this period' : 'Select a date to see the report'}
        onRetry={reload}
      >
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard tone="green" title="Present" value={summary.total_present ?? 0} icon={<UserCheck className="h-6 w-6" />} />
            <StatCard tone="red" title="Absent" value={summary.total_absent ?? 0} icon={<UserX className="h-6 w-6" />} />
            <StatCard tone="amber" title="Leave" value={summary.total_leave ?? 0} icon={<CalendarOff className="h-6 w-6" />} />
          </div>

          <Card variant="elevated" padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="bg-primary-50 text-gray-600 dark:bg-gray-800/60 dark:text-gray-300">
                  <tr>
                    {['Date', 'Status', 'Check In', 'Check Out', 'Hours', 'Leave Reason'].map((heading) => (
                      <th key={heading} scope="col" className="px-4 py-3 font-semibold">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-gray-700 dark:divide-gray-800 dark:text-gray-200">
                  {rows.map((row) => {
                    const status = getAttendanceStatus(row.status);
                    return (
                      <tr key={row.date}>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                          {formatDate(row.date, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-4 py-3"><Badge variant={status.variant} outline size="sm">{status.label}</Badge></td>
                        <td className="whitespace-nowrap px-4 py-3">{formatTime(row.check_in)}</td>
                        <td className="whitespace-nowrap px-4 py-3">{formatTime(row.check_out)}</td>
                        <td className="px-4 py-3">{row.working_hours ?? '--'}</td>
                        <td className="px-4 py-3">{status.key === 'leave' ? row.leave_reason || 'Not specified' : '--'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </VtFeedback>
    </div>
  );
};

export default DailyReport;
