import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

const DismissibleNotice = ({ children, className = '', icon = true, closeLabel = 'Dismiss notice' }) => {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div
      role="status"
      className={`flex items-center gap-3 rounded-xl border border-yellow-200 bg-yellow-50 p-4 text-yellow-800 dark:border-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200 ${className}`}
    >
      {icon && <AlertCircle className="h-5 w-5 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />}
      <div className="min-w-0 flex-1">{children}</div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="inline-flex flex-shrink-0 rounded-md p-1 text-yellow-700 transition hover:bg-yellow-100 hover:text-yellow-900 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 dark:text-yellow-300 dark:hover:bg-yellow-800/40 dark:hover:text-yellow-100 dark:focus:ring-offset-gray-950"
        aria-label={closeLabel}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default DismissibleNotice;
