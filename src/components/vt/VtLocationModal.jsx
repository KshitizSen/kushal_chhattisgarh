import { useCallback, useState } from 'react';
import { CheckCircle2, LogIn, LogOut, MapPin, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import Loader from '../common/Loader';
import Modal from '../common/Modal';
import useVtRequest from '../../hooks/useVtRequest';
import { checkIn, checkOut } from '../../services/vtService';
import { getApiError, getCurrentLocation } from '../../utils/vtUtils';

/** Check-in / check-out confirmation. Mount it only while open: the location is read on mount. */
const VtLocationModal = ({ isCheckOut, onClose, onDone }) => {
  const [submitting, setSubmitting] = useState(false);
  const { data: location, error, loading, reload } = useVtRequest(useCallback(() => getCurrentLocation(), []));
  const action = isCheckOut ? 'Check-Out' : 'Check-In';
  const ready = Boolean(location) && !loading && !error;

  const submit = async () => {
    setSubmitting(true);
    try {
      const result = await (isCheckOut ? checkOut(location) : checkIn(location));
      toast.success(result?.message || `${action} successful.`);
      onDone();
    } catch (requestError) {
      toast.error(getApiError(requestError));
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={action}
      size="sm"
      closeOnOverlayClick={!submitting}
      footer={(
        <>
          <Button variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button
            variant={isCheckOut ? 'danger' : 'success'}
            onClick={submit}
            disabled={!ready}
            loading={submitting}
            leftIcon={isCheckOut ? <LogOut className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          >
            {action}
          </Button>
        </>
      )}
    >
      <p className="text-sm text-gray-600 dark:text-gray-300">Are you sure you want to {action}?</p>
      <div className="mt-4 flex items-center gap-3 rounded-lg border border-gray-200 p-3 dark:border-gray-700" aria-live="polite">
        <MapPin className={`h-6 w-6 shrink-0 ${ready ? 'text-success-600' : 'text-gray-400'}`} />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-semibold text-gray-900 dark:text-white">{ready ? 'Location Verified' : 'Verify Location'}</p>
          {loading && <p className="text-gray-500 dark:text-gray-400">Fetching automatically...</p>}
          {error && <p className="text-danger-600 dark:text-danger-400">{error}</p>}
          {ready && (
            <p className="text-gray-500 dark:text-gray-400">
              Lat {location.latitude.toFixed(4)}, Lng {location.longitude.toFixed(4)} (accuracy ±{location.accuracy} m)
            </p>
          )}
        </div>
        {loading && <Loader size="sm" />}
        {ready && <CheckCircle2 className="h-5 w-5 shrink-0 text-success-600" />}
        {!loading && !submitting && (
          <button
            type="button"
            onClick={reload}
            aria-label="Fetch location again"
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}
      </div>
      {ready && location.accuracy > 300 && (
        <p className="mt-3 text-xs text-warning-700 dark:text-warning-300">
          Location accuracy is low on this device, so the 300 m school check may fail. A phone with GPS on gives a better location.
        </p>
      )}
    </Modal>
  );
};

export default VtLocationModal;
