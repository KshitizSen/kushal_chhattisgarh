import { Filter } from 'lucide-react';

const inputClass = 'min-h-9 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100';

/** @param {{type: string, date?: string, from?: string, to?: string}} value */
const VtDateFilter = ({ value, onChange, options, maxDate }) => {
  const setField = (field) => (event) => onChange({ ...value, [field]: event.target.value });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Filter className="h-4 w-4 text-gray-400" aria-hidden="true" />
      <select
        aria-label="Filter by date"
        value={value.type}
        onChange={(event) => onChange({ type: event.target.value })}
        className={inputClass}
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {value.type === 'date' && (
        <input type="date" aria-label="Date" max={maxDate} value={value.date || ''} onChange={setField('date')} className={inputClass} />
      )}
      {value.type === 'range' && (
        <>
          <input type="date" aria-label="From date" max={value.to || maxDate} value={value.from || ''} onChange={setField('from')} className={inputClass} />
          <span className="text-sm text-gray-500 dark:text-gray-400">to</span>
          <input type="date" aria-label="To date" min={value.from} max={maxDate} value={value.to || ''} onChange={setField('to')} className={inputClass} />
        </>
      )}
    </div>
  );
};

export default VtDateFilter;
