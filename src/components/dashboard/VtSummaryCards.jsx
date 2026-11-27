import {
  BriefcaseBusiness,
  ClipboardCheck,
  ClipboardX,
  UserCheck,
  UserMinus,
  Users,
  UserX,
} from 'lucide-react';
import { StatCard, StatCardGrid } from '../common/Card';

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

const VtSummaryCards = ({ summary, loading = false }) => {
  const data = { ...EMPTY_SUMMARY, ...(summary || {}) };
  const percentages = { ...EMPTY_SUMMARY.percentages, ...(data.percentages || {}) };
  const totalPercentage = data.total_vts > 0 ? 100 : 0;
  const cards = [
    { title: 'Total VTs', count: data.total_vts, percentage: totalPercentage, Icon: Users, denominator: 'scoped VT roster' },
    { title: 'Registered VTs', count: data.registered_vts, percentage: percentages.registered, Icon: ClipboardCheck, denominator: 'total VTs' },
    { title: 'Unregistered VTs', count: data.unregistered_vts, percentage: percentages.unregistered, Icon: ClipboardX, denominator: 'total VTs' },
    { title: 'Present Today', count: data.present, percentage: percentages.present, Icon: UserCheck, denominator: 'active registered VTs' },
    { title: 'Absent Today', count: data.absent, percentage: percentages.absent, Icon: UserX, denominator: 'active registered VTs' },
    { title: 'On Duty Today', count: data.on_duty, percentage: percentages.on_duty, Icon: BriefcaseBusiness, denominator: 'active registered VTs' },
    { title: 'On Leave Today', count: data.on_leave, percentage: percentages.on_leave, Icon: UserMinus, denominator: 'active registered VTs' },
  ];

  return (
    <section className="space-y-3" aria-labelledby="vt-summary-heading">
      <div>
        <h2 id="vt-summary-heading" className="text-xl font-semibold text-gray-900 dark:text-white">VT Overview</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Role-scoped registration and today&apos;s attendance summary</p>
      </div>
      <StatCardGrid>
        {cards.map(({ title, count, percentage, Icon, denominator }) => (
          <StatCard
            key={title}
            title={title}
            value={loading ? '...' : formatCount(count)}
            icon={<Icon className="h-6 w-6" />}
            description={loading ? 'Loading...' : `${formatPercentage(percentage)} of ${denominator}`}
          />
        ))}
      </StatCardGrid>
    </section>
  );
};

export { EMPTY_SUMMARY };
export default VtSummaryCards;
