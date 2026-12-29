import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPinCheck, Smartphone, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthCard from '../../components/auth/AuthCard';
import AuthInput from '../../components/auth/AuthInput';
import AuthLayout from '../../components/auth/AuthLayout';
import VtPasswordInput from '../../components/vt/VtPasswordInput';
import VtSubmitButton from '../../components/vt/VtSubmitButton';
import { getVtByMobile, registerVt, validateRegistrationLocation } from '../../services/vtService';
import { getApiError, getCurrentLocation, getWebDeviceId } from '../../utils/vtUtils';

const DETAIL_FIELDS = [
  ['VT Name', 'vt_name'],
  ['VTP Name', 'vtp_name'],
  ['Teacher Code', 'teacher_code'],
  ['School Name', 'school_name'],
  ['UDISE Code', 'udise_code'],
  ['District', 'district_name'],
  ['Block', 'block_name'],
  ['Trade', 'trade'],
];

const Register = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [verified, setVerified] = useState(null); // { details, location }
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    if (!/^\d{10}$/.test(mobile)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      const location = await getCurrentLocation();
      const details = await getVtByMobile(mobile);
      const result = await validateRegistrationLocation(mobile, location);
      setVerified({ details, location });
      if (result.message) toast.success(result.message);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const submit = async () => {
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const result = await registerVt({
        phone: mobile, password, location: verified.location, deviceId: getWebDeviceId(),
      });
      toast.success(result.message || 'Registration successful!');
      navigate('/vt/login', { replace: true });
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (verified) submit();
    else verify();
  };

  return (
    <AuthLayout>
      <AuthCard
        title="Create Account"
        subtitle="Fill details & verify school location"
        footer={(
          <p className="text-xs font-medium text-white/50">
            Already registered?{' '}
            <Link to="/vt/login" className="font-semibold text-primary-300 hover:text-primary-200 hover:underline">Sign In</Link>
          </p>
        )}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-xs leading-5 text-amber-100/90">
            <p className="font-semibold">Important Registration Guidelines</p>
            <ul className="mt-1 list-disc space-y-1 pl-4">
              <li>You must be physically present at the school premises. Your location is checked against the school.</li>
              <li>Your account is linked to this browser. To use the mobile app for daily login, register from the app on that phone instead.</li>
            </ul>
          </div>

          <AuthInput
            id="vt-mobile"
            label="Mobile Number"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            icon={Smartphone}
            value={mobile}
            disabled={loading}
            onChange={(event) => {
              setMobile(event.target.value.replace(/\D/g, '').slice(0, 10));
              setVerified(null);
            }}
          />

          {verified && (
            <>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-white/[0.08] bg-white/[0.04] p-4">
                {DETAIL_FIELDS.map(([label, key]) => (
                  <div key={key} className="min-w-0">
                    <dt className="text-[11px] font-medium text-white/50">{label}</dt>
                    <dd className="break-words text-sm font-semibold text-white/90">{verified.details[key] || '--'}</dd>
                  </div>
                ))}
              </dl>
              <VtPasswordInput id="vt-new-password" label="Password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
              <VtPasswordInput id="vt-confirm-password" label="Confirm Password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </>
          )}

          <VtSubmitButton
            loading={loading}
            loadingText={verified ? 'Registering…' : 'Verifying…'}
            icon={verified ? UserPlus : MapPinCheck}
          >
            {verified ? 'Register Account' : 'Verify Mobile & Location'}
          </VtSubmitButton>
        </form>
      </AuthCard>
    </AuthLayout>
  );
};

export default Register;
