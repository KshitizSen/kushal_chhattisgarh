import Pagination from '../common/Pagination';
import VtFeedback from './VtFeedback';

/** Paginated list of requests: `request` is the result of useVtRequest for a /my endpoint. */
const VtRequestList = ({ request, emptyText, onPageChange, renderItem }) => {
  const items = request.data?.data || [];
  const pagination = request.data?.pagination || {};

  return (
    <VtFeedback loading={request.loading} error={request.error} isEmpty={!items.length} emptyText={emptyText} onRetry={request.reload}>
      <div className="space-y-4">
        {items.map(renderItem)}
        {pagination.totalPages > 1 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            pageSize={pagination.limit}
            totalItems={pagination.totalRecords}
            onPageChange={onPageChange}
          />
        )}
      </div>
    </VtFeedback>
  );
};

export default VtRequestList;
