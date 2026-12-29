import { useCallback, useState } from 'react';
import { Clock3, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import VtFeedback from '../../components/vt/VtFeedback';
import useVtRequest from '../../hooks/useVtRequest';
import { getTodayAttendance, getVtByMobile, updateVtProfile } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import { getApiError, getToday, toInputDate } from '../../utils/vtUtils';

const FIELDS = [
  { name: 'vt_name', label: 'Name' },
  { name: 'vt_email', label: 'Email', type: 'email' },
  { name: 'vt_mob', label: 'Phone', type: 'tel', inputMode: 'numeric' },
  { name: 'dob', label: 'Date of Birth', type: 'date' },
  { name: 'educational_qualification', label: 'Qualification' },
  { name: 'date_of_joining', label: 'Date of Joining', type: 'date' },
];

const toForm = (details) => Object.fromEntries(FIELDS.map(({ name, type }) => [
  name, type === 'date' ? toInputDate(details[name]) : String(details[name] ?? ''),
]));

const ProfileForm = ({ details, onSaved }) => {
  const original = toForm(details);
  const [form, setForm] = useState(original);
  const [saving, setSaving] = useState(false);
  const hasChanges = FIELDS.some(({ name }) => form[name] !== original[name]);

  const handleChange = ({ target }) => {
    const value = target.name === 'vt_mob' ? target.value.replace(/\D/g, '').slice(0, 10) : target.value;
    setForm((current) => ({ ...current, [target.name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!/^\d{10}$/.test(form.vt_mob)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    setSaving(true);
    try {
      const result = await updateVtProfile(form);
      toast.success(result.message || 'Profile updated successfully!');
      onSaved();
    } catch (error) {
      toast.error(getApiError(error));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <Input
            key={field.name}
            {...field}
            max={field.type === 'date' ? getToday() : undefined}
            value={form[field.name]}
            onChange={handleChange}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">A new phone number is used only after VTP approval.</p>
      <div className="mt-4 flex justify-end">
        <Button type="submit" disabled={!hasChanges} loading={saving} leftIcon={<Save className="h-4 w-4" />}>Update Profile</Button>
      </div>
    </form>
  );
};

const Profile = () => {
  const user = useAuthStore((state) => state.user);

  // Same as the app: read the current phone from auth/me, then load the staff record by that number.
  const { data, error, loading, reload } = useVtRequest(useCallback(async () => {
    const attendance = await getTodayAttendance(user.id);
    return getVtByMobile(attendance.vt_profile?.phone || user.phone);
  }, [user.id, user.phone]));

  const details = data || {};
  const schoolRows = [
    ['Teacher Code', details.teacher_code],
    ['School Name', details.school_name],
    ['UDISE Code', details.udise_code],
    ['VTP Name', details.vtp_name],
    ['Trade', details.trade],
    ['District / Block', `${details.district_name || 'N/A'} / ${details.block_name || 'N/A'}`],
  ];

  return (
    <VtFeedback loading={loading} error={error} onRetry={reload}>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card title="Personal Information" variant="elevated">
          {details.vtp_mobile_approved_status === 'pending' && details.old_mobile_number && (
            <p className="mb-4 flex items-start gap-2 rounded-lg bg-warning-50 p-3 text-sm text-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
              New phone number {details.old_mobile_number} is waiting for VTP approval.
            </p>
          )}
          <ProfileForm details={details} onSaved={reload} />
        </Card>
        <Card title="School & Trade Details" variant="elevated">
          <dl className="space-y-3">
            {schoolRows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-gray-500 dark:text-gray-400">{label}</dt>
                <dd className="break-words font-medium text-gray-900 dark:text-white">{value || 'N/A'}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </VtFeedback>
  );
};

export default Profile;
