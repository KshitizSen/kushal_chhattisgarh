import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import VtRequestCard from '../../components/vt/VtRequestCard';
import VtRequestList from '../../components/vt/VtRequestList';
import VtRequestModal from '../../components/vt/VtRequestModal';
import VtTextArea from '../../components/vt/VtTextArea';
import useVtRequest from '../../hooks/useVtRequest';
import { applyRegularization, getMyRegularizations } from '../../services/vtService';
import { addDays, formatDate, getToday } from '../../utils/vtUtils';

const ApplyRegularizationModal = ({ onClose, onDone }) => {
  const [form, setForm] = useState({ date: '', reason: '' });
  const today = getToday();
  const minDate = addDays(today, -30);

  const validate = () => {
    if (!form.date) return 'Please select Date.';
    if (form.date < minDate || form.date > today) return 'Please select a date from the last 30 days.';
    if (!form.reason.trim()) return 'Please enter a reason.';
    return '';
  };

  return (
    <VtRequestModal
      title="Apply Request Form"
      description="Please provide the date and reason for your regularization request. You can select a date from the last 30 days."
      validate={validate}
      onSubmit={() => applyRegularization({ ...form, reason: form.reason.trim() })}
      onClose={onClose}
      onDone={onDone}
    >
      <Input
        label="Select Date" name="regularization-date" type="date" required min={minDate} max={today}
        value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })}
      />
      <VtTextArea label="Reason" required value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
    </VtRequestModal>
  );
};

const Regularization = () => {
  const [page, setPage] = useState(1);
  const [applying, setApplying] = useState(false);
  const request = useVtRequest(useCallback(() => getMyRegularizations({ page, limit: 10 }), [page]));

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button onClick={() => setApplying(true)} leftIcon={<Plus className="h-4 w-4" />}>New Request</Button>
      </div>
      <VtRequestList
        request={request}
        emptyText="No requests found"
        onPageChange={setPage}
        renderItem={(item) => (
          <VtRequestCard
            key={item.id}
            title={formatDate(item.date)}
            hmStatus={item.hm_status || item.status}
            vtpStatus={item.vtp_status}
            reason={item.reason}
          />
        )}
      />
      {applying && <ApplyRegularizationModal onClose={() => setApplying(false)} onDone={() => { setApplying(false); setPage(1); request.reload(); }} />}
    </div>
  );
};

export default Regularization;
