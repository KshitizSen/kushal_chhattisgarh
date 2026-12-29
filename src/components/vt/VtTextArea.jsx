import { useId } from 'react';

const VtTextArea = ({ label, required = false, ...rest }) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-danger-500">*</span>}
      </label>
      <textarea
        id={id}
        rows={4}
        maxLength={1000}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 sm:text-base"
        {...rest}
      />
    </div>
  );
};

export default VtTextArea;
