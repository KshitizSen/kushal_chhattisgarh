import { UserCheck, UserMinus, Users } from 'lucide-react';
import DonutChart from '../charts/DonutChart';
import Card, { CardTitle } from '../common/Card';

const EMPTY_SUMMARY = {
  total_vts: 0,
  registered_vts: 0,
  unregistered_vts: 0,
  attendance_eligible_vts: 0,
  present: 0,
  absent: 0,
  on_duty: 0,
  on_leave: 0,
  percentages: {},
};

const formatCount = (value) => Number(value || 0).toLocaleString('en-IN');
const formatPercentage = (value) => `${Number(value || 0).toFixed(1)}%`;

/** VT registration and today's attendance, side by side. */
const VtSummaryCards = ({ summary, loading = false }) => {
  const data = { ...EMPTY_SUMMARY, ...(summary || {}) };
  const registeredPercentage = formatPercentage(data.percentages?.registered);
  const show = (value) => (loading ? '...' : formatCount(value));

  const roster = [
    { label: 'Total VTs', value: data.total_vts, Icon: Users, tone: 'bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300' },
    { label: 'Registered VTs', value: data.registered_vts, Icon: UserCheck, tone: 'bg-success-100 text-success-600 dark:bg-success-900/40 dark:text-success-300' },
    { label: 'Unregistered VTs', value: data.unregistered_vts, Icon: UserMinus, tone: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-300' },
  ];
  const attendance = [
    { label: 'Present', value: Number(data.present || 0), color: '#22b07d' },
    { label: 'Absent', value: Number(data.absent || 0), color: '#fb7f72' },
    { label: 'On Leave', value: Number(data.on_leave || 0), color: '#f7b52c' },
    { label: 'On Duty', value: Number(data.on_duty || 0), color: '#2f74fb' },
  ];
  const attendanceTotal = attendance.reduce((total, item) => total + item.value, 0);

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2" aria-label="VT summary">
      <Card variant="elevated" padding="lg">
        <CardTitle className="text-xl">VT Overview</CardTitle>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Role-scoped registration and today&apos;s attendance summary</p>
        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <DonutChart
            label={`${registeredPercentage} of VTs are registered`}
            total={Number(data.total_vts || 0)}
            segments={[{ label: 'Registered VTs', value: Number(data.registered_vts || 0), color: '#1257f5' }]}
          >
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{loading ? '...' : registeredPercentage}</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">Registered</span>
          </DonutChart>
          <dl className="w-full flex-1 space-y-4 sm:border-l sm:border-gray-200 sm:pl-5 dark:sm:border-gray-800">
            {roster.map(({ label, value, Icon, tone }) => (
              <div key={label} className="flex items-center gap-3">
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tone}`}><Icon className="h-5 w-5" /></span>
                <dt className="min-w-0 flex-1 text-gray-600 dark:text-gray-300">{label}</dt>
                <dd className="text-xl font-bold text-gray-900 dark:text-white">{show(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card>

      <Card variant="elevated" padding="lg">
        <CardTitle className="text-xl">Today&apos;s Attendance</CardTitle>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">VT attendance by status</p>
        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
          <DonutChart
            label={attendance.map((item) => `${item.label} ${item.value}`).join(', ')}
            segments={attendance}
          >
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{show(attendanceTotal)}</span>
            <span className="text-sm leading-5 text-gray-500 dark:text-gray-400">VT<br />Attendance</span>
          </DonutChart>
          <dl className="w-full flex-1 space-y-4 sm:border-l sm:border-gray-200 sm:pl-5 dark:sm:border-gray-800">
            {attendance.map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                <dt className="min-w-0 flex-1 text-gray-600 dark:text-gray-300">{label}</dt>
                <dd className="text-xl font-bold text-gray-900 dark:text-white">{show(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Card>
    </section>
  );
};

export { EMPTY_SUMMARY };
export default VtSummaryCards;
