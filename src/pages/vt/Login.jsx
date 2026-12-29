import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Badge as BadgeIcon, LogIn, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthCard from '../../components/auth/AuthCard';
import AuthInput from '../../components/auth/AuthInput';
import AuthLayout from '../../components/auth/AuthLayout';
import Button from '../../components/common/Button';
import { StatusBadge } from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import VtPasswordInput from '../../components/vt/VtPasswordInput';
import VtSubmitButton from '../../components/vt/VtSubmitButton';
import { loginVt, requestDeviceChange } from '../../services/vtService';
import useAuthStore from '../../store/authStore';
import { getApiError, getWebDeviceId } from '../../utils/vtUtils';

const PENDING_CODES = ['PENDING_APPROVAL OF HM (Head Master) and VTP', 'VTP_PENDING_APPROVAL', 'HM_PENDING_APPROVAL'];
const REJECTED_CODES = ['HM_REJECTED', 'VTP_REJECTED', 'REJECTED'];

const ApprovalStatus = ({ approval, onBack }) => (
  <AuthCard
    title={approval.rejected ? 'Access Denied' : 'Registration Pending'}
    subtitle={approval.message}
  >
    <div className="space-y-3">
      {[['Headmaster', approval.hm], ['VTP', approval.vtp]].map(([label, status]) => (
        <div key={label} className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3">
          <span className="text-sm font-medium text-white/80">{label}</span>
          <StatusBadge status={['accepted', 'rejected'].includes(status) ? status : 'pending'} />
        </div>
      ))}
      {approval.vtpMobile && (
        <a
          href={`tel:${approval.vtpMobile}`}
          className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-sm font-medium text-white/80 transition hover:bg-white/[0.08]"
        >
          <Phone className="h-4 w-4 text-primary-400" />
          Contact VTP: {approval.vtpMobile}
        </a>
      )}
      <button
        type="button"
        onClick={onBack}
        className="flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold text-primary-300 transition hover:text-primary-200"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Login
      </button>
    </div>
  </AuthCard>
);

const Login = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [approval, setApproval] = useState(null);
  const [mismatch, setMismatch] = useState(null);

  const handleFailure = (error) => {
    const data = error?.response?.data || {};
    if (data.code === 'DEVICE_MISMATCH') {
      setMismatch({
        message: data.message,
        token: data.device_change_token,
        canRequest: Boolean(data.can_request_device_change),
      });
      return;
    }
    if (PENDING_CODES.includes(data.code) || REJECTED_CODES.includes(data.code)) {
      setApproval({
        rejected: REJECTED_CODES.includes(data.code),
        message: data.message,
        hm: data.hm_approval,
        vtp: data.vtp_approval,
        vtpMobile: data.vtp_mobile,
      });
      return;
    }
    toast.error(getApiError(error, 'Login failed. Please try again.'));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!code.trim() || !password) {
      toast.error('Please enter ID and Password');
      return;
    }
    setLoading(true);
    try {
      const result = await loginVt({ code: code.trim(), password, deviceId: getWebDeviceId() });
      const { user, tokens } = result.data;
      login({
        ...user,
        role: 'vt',
        auth_method: 'local',
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      });
      toast.success(`Welcome, ${user.name}!`);
      navigate('/vt/dashboard', { replace: true });
    } catch (error) {
      handleFailure(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeviceChange = async () => {
    setLoading(true);
    try {
      const result = await requestDeviceChange({ token: mismatch.token });
      toast.success(result.message);
      setMismatch(null);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      {approval ? <ApprovalStatus approval={approval} onBack={() => setApproval(null)} /> : (
        <AuthCard
          title="Vocational Trainer Login"
          subtitle="Use the same ID and password as the Kushal mobile app"
          footer={(
            <div className="space-y-3 text-xs font-medium text-white/50">
              <p>
                New to Kushal?{' '}
                <Link to="/vt/register" className="font-semibold text-primary-300 hover:text-primary-200 hover:underline">Create New Account</Link>
              </p>
              <p>
                <Link to="/login" className="hover:text-white/80 hover:underline">Officer, Headmaster or VTP login</Link>
              </p>
            </div>
          )}
        >
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5" noValidate>
            <AuthInput
              id="vt-code"
              label="VT Number / Teacher Code"
              icon={BadgeIcon}
              autoComplete="username"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
            />
            <VtPasswordInput
              id="vt-password"
              label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <p className="text-xs leading-5 text-white/50">
              Your account works on one registered device at a time. If no device is registered yet, this browser becomes that device.
            </p>
            <VtSubmitButton loading={loading} loadingText="Signing in…" icon={LogIn}>Sign In</VtSubmitButton>
          </form>
        </AuthCard>
      )}

      <Modal
        isOpen={Boolean(mismatch)}
        onClose={() => setMismatch(null)}
        title="Device Mismatch"
        size="sm"
        closeOnOverlayClick={false}
        footer={(
          <>
            <Button variant="ghost" onClick={() => setMismatch(null)} disabled={loading}>Cancel</Button>
            {mismatch?.canRequest && <Button onClick={handleDeviceChange} loading={loading}>Request Change</Button>}
          </>
        )}
      >
        <p className="text-sm text-gray-700 dark:text-gray-200">{mismatch?.message || 'Different Device ID Detected.'}</p>
        {mismatch?.canRequest && (
          <p className="mt-3 rounded-lg bg-warning-50 p-3 text-sm text-warning-800 dark:bg-warning-900/20 dark:text-warning-200">
            After HM and VTP approve the request, this browser replaces your registered phone and the mobile app will stop logging in on that phone.
          </p>
        )}
      </Modal>
    </AuthLayout>
  );
};

export default Login;
