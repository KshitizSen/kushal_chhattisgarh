import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { getApiError } from '../../utils/vtUtils';

/**
 * Apply form in a modal. `validate` returns an error message (or ''), `onSubmit` calls the API.
 */
const VtRequestModal = ({ title, description, validate, onSubmit, onClose, onDone, disabled = false, children }) => {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      toast.error(problem);
      return;
    }
    setSubmitting(true);
    try {
      const result = await onSubmit();
      toast.success(result?.message || 'Request submitted successfully.');
      onDone();
    } catch (error) {
      toast.error(getApiError(error));
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={title} closeOnOverlayClick={false}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <p className="text-sm text-gray-600 dark:text-gray-300">{description}</p>
        {children}
        <div className="flex justify-end gap-2.5 pt-1">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button type="submit" loading={submitting} disabled={disabled}>Submit</Button>
        </div>
      </form>
    </Modal>
  );
};

export default VtRequestModal;
