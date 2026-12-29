import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import Button from '../common/Button';
import Loader from '../common/Loader';

/** Loading, error and empty states shared by the VT pages. Renders children when there is data. */
const VtFeedback = ({ loading, error, isEmpty, emptyText, onRetry, children }) => {
  if (loading) return <Loader size="lg" text="Loading..." className="py-16" />;

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-14 text-center" role="alert">
        <AlertCircle className="h-9 w-9 text-danger-500" />
        <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">{error}</p>
        <Button variant="ghost" size="sm" onClick={onRetry} leftIcon={<RefreshCw className="h-4 w-4" />}>Try again</Button>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-3 py-14 text-center">
        <Inbox className="h-9 w-9 text-gray-400" />
        <p className="text-sm text-gray-500 dark:text-gray-400">{emptyText}</p>
      </div>
    );
  }

  return children;
};

export default VtFeedback;
