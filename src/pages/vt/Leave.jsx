import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import VtDateFilter from '../../components/vt/VtDateFilter';
import VtRequestCard from '../../components/vt/VtRequestCard';
import VtRequestList from '../../components/vt/VtRequestList';
import VtRequestModal from '../../components/vt/VtRequestModal';
import VtTextArea from '../../components/vt/VtTextArea';
import useVtRequest from '../../hooks/useVtRequest';
import { applyLeave, getMyLeaves } from '../../services/vtService';
import { addDays, formatDateRange, getFilterRange, getToday } from '../../utils/vtUtils';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'this-month', label: 'This Month' },
  { value: 'last-month', label: 'Last Month' },
  { value: 'this-week', label: 'This Week' },
  { value: 'date', label: 'Single Date' },
  { value: 'range', label: 'Custom Date Range' },
];

const METRICS = [
  ['Total days', 'total_leaves'],
  ['Pending', 'pending'],
  ['Approved', 'accepted'],
  ['Rejected', 'rejected'],
];

const ApplyLeaveModal = ({ onClose, onDone }) => {
  const [form, setForm] = useState({ from: '', to: '', reason: '' });
  const today = getToday();

  const validate = () => {
    if (!form.from) return 'Please select a start date.';
    if (!form.to) return 'Please select an end date.';
    if (form.from < today || form.to < form.from) return 'Please select valid dates.';
    if (!form.reason.trim()) return 'Please enter a reason for the leave.';
    return '';
  };

  return (
    <VtRequestModal
      title="Apply for Casual Leave"
      description="Your request will be sent to the Headmaster and VTP for approval."
      validate={validate}
      onSubmit={() => applyLeave({ ...form, reason: form.reason.trim() })}
      onClose={onClose}
      onDone={onDone}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Start Date" name="leave-from" type="date" required
          min={today} max={addDays(today, 365)} value={form.from}
          onChange={(event) => {
            const from = event.target.value;
            setForm((current) => ({ ...current, from, to: current.to && current.to < from ? '' : current.to }));
          }}
        />
        <Input
          label="End Date" name="leave-to" type="date" required
          min={form.from || today} max={addDays(form.from || today, 365)} value={form.to}
          onChange={(event) => setForm({ ...form, to: event.target.value })}
        />
      </div>
      <VtTextArea label="Reason for application" required value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
    </VtRequestModal>
  );
};

const Leave = () => {
  const [filter, setFilter] = useState({ type: 'all' });
  const [page, setPage] = useState(1);
  const [applying, setApplying] = useState(false);
  const range = getFilterRange(filter);
  const from = range?.from;
  const to = range?.to;

  const request = useVtRequest(useCallback(
    () => getMyLeaves({ from_date: from, to_date: to, page, limit: 10 }),
    [from, to, page],
  ));
  const metrics = request.data?.metrics;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <VtDateFilter value={filter} onChange={(value) => { setFilter(value); setPage(1); }} options={FILTER_OPTIONS} />
        <Button onClick={() => setApplying(true)} leftIcon={<Plus className="h-4 w-4" />}>Apply Leave</Button>
      </div>

      {metrics && (
        <Card variant="elevated">
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">Leave days, all time</p>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {METRICS.map(([label, key]) => (
              <div key={key}>
                <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="text-2xl font-bold text-gray-900 dark:text-white">{Number(metrics[key] || 0)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      )}

      <VtRequestList
        request={request}
        emptyText="No leaves found"
        onPageChange={setPage}
        renderItem={(leave) => (
          <VtRequestCard
            key={leave.id}
            title={formatDateRange(leave.from_date, leave.to_date)}
            hmStatus={leave.status}
            vtpStatus={leave.vtp_status}
            reason={leave.reason}
          />
        )}
      />

      {applying && <ApplyLeaveModal onClose={() => setApplying(false)} onDone={() => { setApplying(false); setPage(1); request.reload(); }} />}
    </div>
  );
};

export default Leave;
