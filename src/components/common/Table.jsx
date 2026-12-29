import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

/**
 * Table component with sorting, pagination, and actions
 * @param {Object} props
 * @param {Array} props.columns - Column definitions [{ key, label, sortable, align, width }]
 * @param {Array} props.data - Array of row objects
 * @param {Function} props.renderRow - Custom row renderer (optional)
 * @param {string} props.sortColumn - Currently sorted column key
 * @param {string} props.sortDirection - 'asc' | 'desc'
 * @param {Function} props.onSort - Callback when column header clicked
 * @param {boolean} props.striped - Zebra striping
 * @param {boolean} props.hover - Row hover effect
 * @param {string} props.size - 'sm' | 'md' | 'lg'
 * @param {React.ReactNode} props.emptyState - Component to show when data empty
 */
const Table = ({
  columns = [],
  data = [],
  renderRow,
  keyExtractor,
  sortColumn,
  sortDirection,
  onSort,
  striped = false,
  hover = true,
  size = 'md',
  emptyState,
  className = '',
}) => {
  const safeData = Array.isArray(data) ? data : [];
  const safeColumns = Array.isArray(columns) ? columns : [];
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-sm sm:text-[15px]',
    lg: 'text-lg',
  };

  const handleSort = (column) => {
    if (column.sortable && onSort) {
      onSort(column.key);
    }
  };

  if (safeData.length === 0) {
    return emptyState || (
      <div className="rounded-lg border border-gray-200 py-8 text-center dark:border-gray-700">
        <div className="text-gray-400 dark:text-gray-500">No data available</div>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900/40 ${className}`}>
      <div className="overflow-x-auto">
        <table className={`w-full ${sizeClasses[size]}`}>
          <thead className="border-b border-gray-200 bg-primary-50 dark:border-gray-800 dark:bg-gray-800/60">
          <tr>
            {safeColumns.map((col, columnIndex) => (
              <th
                key={`${col.key}-${columnIndex}`}
                className={`px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-[0.08em] text-gray-600 dark:text-gray-300 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'} ${col.sortable ? 'cursor-pointer select-none' : ''}`}
                style={{ width: col.width }}
                onClick={() => handleSort(col)}
                aria-sort={sortColumn === col.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
              >
                <div className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : col.align === 'center' ? 'justify-center' : 'justify-start'}`}>
                  {col.label ?? col.header ?? col.key}
                  {col.sortable && sortColumn === col.key && (
                    <span className="inline-flex">
                      {sortDirection === 'asc' ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {safeData.map((row, rowIndex) => {
              if (renderRow) {
                return renderRow(row, rowIndex);
              }
              return (
                <tr
                  key={keyExtractor ? keyExtractor(row, rowIndex) : row.id ?? rowIndex}
                  className={`${striped && rowIndex % 2 === 1 ? 'bg-gray-50/60 dark:bg-gray-800/30' : ''} ${hover ? 'hover:bg-primary-50 dark:hover:bg-gray-800 transition-colors' : ''}`}
                >
                  {safeColumns.map((col, columnIndex) => (
                    <td
                      key={`${col.key}-${columnIndex}`}
                      className={`px-3.5 py-2.5 text-gray-800 dark:text-gray-200 ${col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'}`}
                    >
                      {col.render ? col.render(row[col.key], row, rowIndex) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/**
 * Action column component for tables
 */
export const ActionCell = ({ children }) => (
  <div className="flex items-center gap-2">{children}</div>
);

export { Table };
export default Table;
