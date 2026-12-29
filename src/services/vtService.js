import api from './api';
import { getToday, toApiDate } from '../utils/vtUtils';

// Vocational Trainer APIs. Same endpoints and payloads as Mobile_app/lib/core/api_config.dart.

const VT_ROLE_ID = 6;

// A browser cannot tell whether GPS is mocked (the app can), so this is always false on web.
// The server still checks the 300 m school radius.
const toLocationPayload = ({ latitude, longitude }) => ({
  latitude: String(latitude),
  longitude: String(longitude),
  isFakeGPS: false,
});

// ─── Auth ────────────────────────────────────────────────────────────────────
export const loginVt = async ({ code, password, deviceId }) => (
  await api.post('/auth/app/login', { phone: code, password, device_id: deviceId })
).data;

export const requestDeviceChange = async ({ token, reason = '' }) => (
  await api.post('/device-change/request', { device_change_token: token, reason })
).data;

export const getVtByMobile = async (mobile) => (
  await api.post('/vt/by-mobile', { mobile: Number(mobile) })
).data.data;

export const validateRegistrationLocation = async (phone, location) => (
  await api.post('/auth/validate-registration-location', {
    phone,
    latitude: location.latitude,
    longitude: location.longitude,
    isFakeGPS: false,
  })
).data;

export const registerVt = async ({ phone, password, location, deviceId }) => (
  await api.post('/auth/register', {
    phone,
    password,
    role_id: VT_ROLE_ID,
    ...toLocationPayload(location),
    device_id: deviceId,
  })
).data;

// ─── Attendance ──────────────────────────────────────────────────────────────
export const getTodayAttendance = async (userId) => (
  await api.post('/auth/me', { userId, date: toApiDate(getToday()) })
).data.data;

export const checkIn = async (location) => (
  await api.post('/attendance/check-in', { ...toLocationPayload(location), remarks: 'School check-in' })
).data;

export const checkOut = async (location) => (
  await api.patch('/attendance/check-out', toLocationPayload(location))
).data;

export const getDailyReport = async (payload) => (
  await api.post('/attendance/report/daily', payload)
).data;

export const downloadAttendance = async (month, format) => {
  try {
    const response = await api.get('/leaves/attendance/download', {
      params: { format, month },
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    // With responseType "blob" the server's JSON error also arrives as a blob.
    const body = error?.response?.data;
    if (body instanceof Blob) {
      error.response.data = await body.text().then(JSON.parse).catch(() => null);
    }
    throw error;
  }
};

// ─── Requests ────────────────────────────────────────────────────────────────
export const getMyLeaves = async (params) => (await api.get('/leaves/my', { params })).data;

export const applyLeave = async ({ from, to, reason }) => (
  await api.post('/leaves/apply', {
    leave_type: 'full-day',
    from_date: toApiDate(from),
    to_date: toApiDate(to),
    reason,
  })
).data;

export const requestLeaveCancellation = async (userId, reason) => (
  await api.post('/leaves/cancellation-request', { user_id: userId, reason })
).data;

export const getMyOnDuty = async (params) => (await api.get('/od/my', { params })).data;

export const applyOnDuty = async ({ from, to, reason, attachment }) => {
  const form = new FormData();
  form.append('from_date', toApiDate(from));
  form.append('to_date', toApiDate(to));
  form.append('onDuty_type', 'full-day');
  form.append('reason', reason);
  if (attachment) form.append('attachment', attachment, attachment.name);
  return (await api.post('/od/apply', form)).data;
};

export const getMyRegularizations = async (params) => (await api.get('/regularization/my', { params })).data;

export const applyRegularization = async ({ date, reason }) => (
  await api.post('/regularization/apply', { date: toApiDate(date), reason })
).data;

// ─── Profile ─────────────────────────────────────────────────────────────────
export const updateVtProfile = async (profile) => (
  await api.patch('/vt/update-profile', {
    vt_name: profile.vt_name,
    vt_email: profile.vt_email,
    vt_mob: Number(profile.vt_mob),
    dob: toApiDate(profile.dob),
    educational_qualification: profile.educational_qualification,
    date_of_joining: toApiDate(profile.date_of_joining),
  })
).data;
