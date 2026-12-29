import { useCallback, useState } from 'react';
import { Loader2, Paperclip, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import VtRequestCard from '../../components/vt/VtRequestCard';
import VtRequestList from '../../components/vt/VtRequestList';
import VtRequestModal from '../../components/vt/VtRequestModal';
import VtTextArea from '../../components/vt/VtTextArea';
import useVtRequest from '../../hooks/useVtRequest';
import { applyOnDuty, getMyOnDuty, getTodayAttendance } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import { addDays, formatDateRange, getToday, prepareAttachment } from '../../utils/vtUtils';

const ApplyOnDutyModal = ({ onClose, onDone }) => {
  const [form, setForm] = useState({ from: '', to: '', reason: '' });
  const [attachment, setAttachment] = useState(null);
  const [preparing, setPreparing] = useState(false);
  const today = getToday();
  const maxDate = addDays(today, 365);

  const validate = () => {
    if (!form.from) return 'Please select start date.';
    if (!form.to) return 'Please select end date.';
    if (form.from < today || form.to < form.from) return 'Please select valid dates.';
    if (!form.reason.trim()) return 'Please enter a reason for on duty request.';
    return '';
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPreparing(true);
    try {
      setAttachment(await prepareAttachment(file));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setPreparing(false);
    }
  };

  return (
    <VtRequestModal
      title="Apply On Duty"
      description="Please provide the dates and reason for your On Duty request."
      validate={validate}
      onSubmit={() => applyOnDuty({ ...form, reason: form.reason.trim(), attachment })}
      onClose={onClose}
      onDone={onDone}
      disabled={preparing}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Start Date" name="od-from" type="date" required min={today} max={maxDate} value={form.from}
          onChange={(event) => {
            const from = event.target.value;
            setForm((current) => ({ ...current, from, to: current.to && current.to < from ? '' : current.to }));
          }}
        />
        <Input
          label="End Date" name="od-to" type="date" required min={form.from || today} max={maxDate} value={form.to}
          onChange={(event) => setForm({ ...form, to: event.target.value })}
        />
      </div>
      <VtTextArea label="Reason" required value={form.reason} onChange={(event) => setForm({ ...form, reason: event.target.value })} />
      <div>
        <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">Attachment (optional)</p>
        {attachment ? (
          <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200">
            <Paperclip className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
            <span className="shrink-0 text-gray-500 dark:text-gray-400">{Math.ceil(attachment.size / 1024)} KB</span>
            <button type="button" onClick={() => setAttachment(null)} aria-label="Remove attachment" className="rounded p-1 hover:bg-gray-100 dark:hover:bg-gray-800"><X className="h-4 w-4" /></button>
          </div>
        ) : (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-3 text-sm text-gray-600 focus-within:ring-2 focus-within:ring-primary-500 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800">
            {preparing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
            {preparing ? 'Compressing...' : 'Add a PDF, JPG or PNG (max 500 KB, images are compressed)'}
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={handleFile} disabled={preparing} />
          </label>
        )}
      </div>
    </VtRequestModal>
  );
};

const OnDuty = () => {
  const userId = useAuthStore((state) => state.user?.id);
  const [page, setPage] = useState(1);
  const [applying, setApplying] = useState(false);
  const request = useVtRequest(useCallback(() => getMyOnDuty({ page, limit: 10 }), [page]));
  const { data: attendance } = useVtRequest(useCallback(() => getTodayAttendance(userId), [userId]));

  const handleApply = () => {
    if (attendance?.status === 'on_leave') {
      toast.error('You cannot apply for On-Duty while you are on leave.');
      return;
    }
    setApplying(true);
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <Button onClick={handleApply} leftIcon={<Plus className="h-4 w-4" />}>Apply On Duty</Button>
      </div>
      <VtRequestList
        request={request}
        emptyText="No On Duty requests found"
        onPageChange={setPage}
        renderItem={(od) => (
          <VtRequestCard
            key={od.id}
            title={formatDateRange(od.from_date, od.to_date)}
            hmStatus={od.hm_status || od.status}
            vtpStatus={od.vtp_status}
            reason={od.reason}
          />
        )}
      />
      {applying && <ApplyOnDutyModal onClose={() => setApplying(false)} onDone={() => { setApplying(false); setPage(1); request.reload(); }} />}
    </div>
  );
};

export default OnDuty;
