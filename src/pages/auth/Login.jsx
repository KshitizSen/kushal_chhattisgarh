import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import { API_BASE_URL, ROLE_DASHBOARDS } from '../../utils/constants';
import AuthLayout from '../../components/auth/AuthLayout';
import AuthCard from '../../components/auth/AuthCard';
import AuthInput from '../../components/auth/AuthInput';
import RoleSelector from '../../components/auth/RoleSelector';
import api from '../../services/api';
import { getVskSsoBindUrl } from '../../services/vskSso';

const EXCLUDED_ROLES = ['programmer', 'super_admin', 'vocational_teacher'];
const BACKEND_TO_FRONTEND_ROLE = {
  headmaster: 'principal',
  vocational_teacher_provider: 'vtp',
  admin: 'admin',
  super_admin: 'admin',
  deo: 'deo',
};

const loginSchema = z.object({
  identifier: z.string().min(1, 'Required field'),
  password: z.string().min(1, 'Required field'),
  role_id: z.number({ required_error: 'Please select a role', invalid_type_error: 'Please select a role' }),
});

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const ssoError = useAuthStore((state) => state.ssoError);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', role_id: null },
  });

  const selectedRoleId = watch('role_id');
  const selectedRole = roles.find((role) => role.id === selectedRoleId) || null;
  const isVtp = selectedRole?.name === 'vocational_teacher_provider';

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await api.get(`${API_BASE_URL}/auth/roles`);
        if (response.data?.status) {
          const filteredRoles = response.data.data.filter(
            (role) => role.is_active && !EXCLUDED_ROLES.includes(role.name)
          );
          setRoles(filteredRoles);
          if (filteredRoles.length) setValue('role_id', filteredRoles[0].id);
        }
      } catch {
        toast.error('Could not load roles. Please refresh.');
      } finally {
        setRolesLoading(false);
      }
    };
    fetchRoles();
  }, [setValue]);

  const onSubmit = async (data) => {
    if (!selectedRole) return;
    setIsLoading(true);
    try {
      const response = isVtp
        ? await api.post(`${API_BASE_URL}/auth/web/login`, {
          role_id: data.role_id,
          email: data.identifier,
          password: data.password,
        })
        : await api.post(`${API_BASE_URL}/auth/sso/login`, {
          role_id: data.role_id,
          identifier: data.identifier,
          password: data.password,
        });
      const result = response.data;

      if (!result.status) {
        toast.error(result.message || 'Invalid credentials. Please try again.');
        return;
      }

      const { user, tokens, vtp_details, headmaster_details, deo_details, sso_bind_code } = result.data;
      const frontendRole = BACKEND_TO_FRONTEND_ROLE[user.role] || user.role;
      const loggedInUser = {
        ...user,
        ...(vtp_details || {}),
        ...(headmaster_details || {}),
        ...(deo_details || {}),
        role: frontendRole,
        auth_method: isVtp ? 'local' : 'sso',
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      };

      login(loggedInUser);
      toast.success(`Welcome back, ${user.name}!`);
      const bindUrl = !isVtp ? getVskSsoBindUrl(sso_bind_code) : null;
      if (bindUrl) {
        window.location.assign(bindUrl);
        return;
      }
      navigate(ROLE_DASHBOARDS[frontendRole] || '/');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Login failed. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title="Welcome back" subtitle="Sign in to your account to continue managing the platform">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5" noValidate>
          {!isVtp && (
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 sm:p-4">
              <p className="text-sm font-semibold text-white">Sign in with VSK SSO</p>
              <p className="mt-1 text-xs leading-5 text-white/50">
                Developer, State, District, Block and Headmaster accounts sign in with their VSK username or
                teacher code. Your role and area come from your VSK account.
              </p>
              {ssoError && <p className="mt-3 text-xs leading-5 text-amber-200" role="alert">{ssoError}</p>}
            </div>
          )}

          <AuthInput
            label={isVtp ? 'Email' : 'VSK Username / Teacher Code'}
            type="text"
            icon={Mail}
            error={errors.identifier?.message}
            autoComplete="username"
            {...register('identifier')}
          />
          <AuthInput
            label={isVtp ? 'Password (registered mobile number)' : 'Password'}
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            error={errors.password?.message}
            autoComplete="current-password"
            rightElement={(
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="rounded-lg p-1.5 text-white/30 transition-all duration-200 hover:bg-white/[0.06] hover:text-white/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            )}
            {...register('password')}
          />

          <Controller
            name="role_id"
            control={control}
            render={({ field }) => (
              <RoleSelector
                value={field.value}
                onChange={field.onChange}
                error={errors.role_id?.message}
                roles={roles}
                isLoading={rolesLoading}
              />
            )}
          />

          {isVtp && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="group flex cursor-pointer items-center gap-2.5">
                <input type="checkbox" className="auth-checkbox" />
                <span className="text-xs font-medium text-white/40 transition-colors group-hover:text-white/55">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary-400/80 underline-offset-2 transition-colors hover:text-primary-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          )}

          <motion.button
            type="submit"
            disabled={isLoading || rolesLoading || !selectedRole}
            whileHover={{ scale: isLoading ? 1 : 1.01 }}
            whileTap={{ scale: isLoading ? 1 : 0.985 }}
            className={`auth-submit-btn flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${isLoading || rolesLoading || !selectedRole
              ? 'cursor-not-allowed bg-primary-600/30 text-white/40'
              : 'cursor-pointer bg-gradient-to-r from-primary-600 via-primary-500 to-primary-600 bg-[length:200%_100%] text-white hover:bg-right hover:shadow-[0_8px_30px_rgba(47,116,251,0.35)]'
            }`}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
            {isLoading ? 'Signing in…' : isVtp ? 'Sign In' : 'Sign in with VSK SSO'}
          </motion.button>

          <div className="flex items-center justify-center gap-2 pt-2">
            <div className="flex items-center gap-1.5 rounded-full border border-white/[0.06] bg-white/[0.04] px-3 py-1.5">
              <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400/70" />
              <span className="text-[10px] font-medium tracking-wide text-white/30">
                {isVtp ? 'VTP Login' : 'VSK Single Sign-On'}
              </span>
            </div>
          </div>
        </form>
      </AuthCard>
    </AuthLayout>
  );
};

export default Login;
