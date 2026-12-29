const IST = 'Asia/Kolkata';
const DEVICE_ID_KEY = 'vtWebDeviceId';
const MAX_IMAGE_SIDE = 1280;
export const MAX_ATTACHMENT_BYTES = 500 * 1024; // Same limit as the backend (onDutyUpload.js)

// ─── Errors ──────────────────────────────────────────────────────────────────
export const getApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (data?.message) return String(data.message);
  if (typeof data?.error === 'string') return data.error;
  if (error?.request && !error?.response) return 'Unable to reach the server. Check your internet connection.';
  return error?.message || fallback;
};

// ─── Dates (plain YYYY-MM-DD strings, always in IST) ─────────────────────────
export const getToday = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

export const addDays = (isoDate, days) => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const addMonths = (month, count) => {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + count, 1)).toISOString().slice(0, 7);
};

export const getMonthEnd = (month) => addDays(`${addMonths(month, 1)}-01`, -1);

export const getWeekday = (isoDate) => (new Date(`${isoDate}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0

export const countDays = (from, to) => (
  Math.round((new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000) + 1
);

// The mobile app sends DD-MM-YYYY to the apply and profile APIs.
export const toApiDate = (isoDate) => (isoDate ? isoDate.split('-').reverse().join('-') : '');

// Server value (YYYY-MM-DD, DD-MM-YYYY or a timestamp) → YYYY-MM-DD for date inputs.
export const toInputDate = (value) => {
  const text = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  if (/^\d{2}-\d{2}-\d{4}$/.test(text)) return text.split('-').reverse().join('-');
  const date = new Date(text);
  if (!text || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
};

export const formatDate = (value, options = { day: '2-digit', month: 'short', year: 'numeric' }) => {
  const isoDate = toInputDate(value);
  if (!isoDate) return value ? String(value) : '--';
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' });
};

export const formatMonth = (month) => formatDate(`${month}-01`, { month: 'long', year: 'numeric' });

export const formatDateRange = (from, to) => (
  !to || from === to ? formatDate(from) : `${formatDate(from)} to ${formatDate(to)}`
);

export const formatTime = (value) => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('en-IN', {
    timeZone: IST, hour: '2-digit', minute: '2-digit', hour12: true,
  }).toUpperCase();
};

// ─── Device ID ───────────────────────────────────────────────────────────────
// The login and register APIs bind each VT account to one device_id. A browser has no hardware ID, so one
// random ID is created per browser and kept here. Clearing site data creates a new ID (= a new device).
export const getWebDeviceId = () => {
  const saved = window.localStorage.getItem(DEVICE_ID_KEY);
  if (saved) return saved;
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  const deviceId = `web-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  window.localStorage.setItem(DEVICE_ID_KEY, deviceId);
  return deviceId;
};

// ─── Location ────────────────────────────────────────────────────────────────
export const getCurrentLocation = () => new Promise((resolve, reject) => {
  if (!window.isSecureContext) {
    reject(new Error('Location works only on HTTPS (or localhost). Open the portal with an https:// address.'));
    return;
  }
  if (!navigator.geolocation) {
    reject(new Error('This browser does not support location.'));
    return;
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({
      latitude: coords.latitude,
      longitude: coords.longitude,
      accuracy: Math.round(coords.accuracy),
    }),
    (error) => reject(new Error(error.code === 1
      ? 'Location permission denied. Allow location for this site in the browser settings.'
      : 'Failed to get location. Ensure your GPS is turned on.')),
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
  );
});

// ─── On-duty attachment ──────────────────────────────────────────────────────
const canvasToJpeg = (canvas, quality) => new Promise((resolve) => {
  canvas.toBlob(resolve, 'image/jpeg', quality);
});

// Same as the app: resize images to 1280px, JPEG 70%. Quality drops further only if still above the limit.
const compressImage = async (file) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = null;
  for (const quality of [0.7, 0.5, 0.35]) {
    blob = await canvasToJpeg(canvas, quality);
    if (blob && blob.size <= MAX_ATTACHMENT_BYTES) break;
  }
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
};

export const prepareAttachment = async (file) => {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
    throw new Error('Attachment must be a PDF, JPG, JPEG, or PNG file.');
  }
  let prepared = file;
  if (!/\.pdf$/i.test(file.name)) {
    try {
      prepared = await compressImage(file);
    } catch {
      throw new Error('This image could not be read. Please choose another file.');
    }
  }
  if (prepared.size > MAX_ATTACHMENT_BYTES) throw new Error('Attachment must not exceed 500 KB.');
  return prepared;
};

// ─── Date filter (Daily Report and Leave) ────────────────────────────────────
export const getFilterRange = ({ type, date, from, to }) => {
  const today = getToday();
  const month = today.slice(0, 7);
  switch (type) {
    case 'this-month': return { from: `${month}-01`, to: getMonthEnd(month) };
    case 'last-month': {
      const lastMonth = addMonths(month, -1);
      return { from: `${lastMonth}-01`, to: getMonthEnd(lastMonth) };
    }
    case 'this-week': {
      const monday = addDays(today, -getWeekday(today));
      return { from: monday, to: addDays(monday, 6) };
    }
    case 'date': return date ? { from: date, to: date } : null;
    case 'range': return from && to && from <= to ? { from, to } : null;
    default: return null;
  }
};

// ─── Attendance status ───────────────────────────────────────────────────────
const STATUS_META = {
  present: { label: 'Present', variant: 'success', cell: 'bg-success-100 text-success-800 dark:bg-success-900/40 dark:text-success-200' },
  absent: { label: 'Absent', variant: 'danger', cell: 'bg-danger-100 text-danger-800 dark:bg-danger-900/40 dark:text-danger-200' },
  late: { label: 'Late', variant: 'warning', cell: 'bg-warning-100 text-warning-800 dark:bg-warning-900/40 dark:text-warning-200' },
  half_day: { label: 'Half Day', variant: 'warning', cell: 'bg-warning-100 text-warning-800 dark:bg-warning-900/40 dark:text-warning-200' },
  leave: { label: 'On Leave', variant: 'warning', cell: 'bg-warning-100 text-warning-800 dark:bg-warning-900/40 dark:text-warning-200' },
  onduty: { label: 'On Duty', variant: 'info', cell: 'bg-accent-100 text-accent-800 dark:bg-accent-900/40 dark:text-accent-200' },
  holiday: { label: 'Holiday', variant: 'gray', cell: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200' },
};

const STATUS_ALIASES = {
  on_leave: 'leave',
  od: 'onduty',
  'gov holiday': 'holiday',
  'school holiday': 'holiday',
};

export const getAttendanceStatus = (status) => {
  const value = String(status || '').toLowerCase();
  const key = STATUS_ALIASES[value] || value;
  const meta = STATUS_META[key] || { label: value || '--', variant: 'gray', cell: '' };
  if (value === 'gov holiday') return { ...meta, key, label: 'Govt. Holiday' };
  if (value === 'school holiday') return { ...meta, key, label: 'School Holiday' };
  return { ...meta, key };
};

export const ATTENDANCE_LEGEND = ['present', 'absent', 'leave', 'onduty', 'holiday'].map((key) => ({
  key, ...STATUS_META[key],
}));
