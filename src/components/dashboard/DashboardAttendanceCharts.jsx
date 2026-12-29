import { useEffect, useMemo, useState } from 'react';
import Card, { CardTitle } from '../common/Card';
import api from '../../services/api';

const STATUS_ITEMS = [
  { key: 'present', label: 'Present' },
  { key: 'absent', label: 'Absent' },
  { key: 'on_leave', label: 'On Leave' },
  { key: 'on_duty', label: 'On Duty' },
];

const formatCount = (value) => Number(value || 0).toLocaleString('en-IN');

/** Present, absent, leave and on-duty counts for each district, block or school. */
const DashboardAttendanceCharts = ({ endpoint, summary, groupBy, enabled = true }) => {
  const [chart, setChart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    if (!enabled) {
      return () => {
        active = false;
        controller.abort();
      };
    }

    const fetchAttendance = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await api.get(endpoint, {
          params: { date: summary?.as_of_date, group_by: groupBy },
          signal: controller.signal,
        });
        if (active) setChart(response.data?.data?.chart || null);
      } catch (requestError) {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setError(requestError.response?.data?.message || 'Attendance charts could not be loaded.');
          setChart(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAttendance();
    return () => {
      active = false;
      controller.abort();
    };
  }, [enabled, endpoint, groupBy, summary?.as_of_date]);

  const areaData = useMemo(() => {
    const categories = chart?.categories || [];
    return categories.map((name, index) => ({
      name,
      ...Object.fromEntries(STATUS_ITEMS.map(({ key }) => [key, Number(chart?.[key]?.[index] || 0)])),
    }));
  }, [chart]);
  const areaLabel = groupBy === 'district' ? 'District' : groupBy === 'block' ? 'Block' : 'School';

  return (
    <Card variant="elevated" padding="lg">
      <CardTitle className="text-xl">Attendance by {areaLabel}</CardTitle>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Present, absent, leave and on-duty VTs for each {areaLabel.toLowerCase()}
      </p>

      {error ? (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300" role="status">
          {error}
        </div>
      ) : loading ? (
        <div className="flex h-40 items-center justify-center text-sm text-gray-500 dark:text-gray-400" role="status">Loading attendance...</div>
      ) : areaData.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
          No attendance data available for this {areaLabel.toLowerCase()} scope.
        </div>
      ) : (
        <div className="mt-4 max-h-[440px] overflow-auto rounded-lg border border-gray-200 dark:border-gray-800">
          <table className="w-full min-w-[560px] text-sm sm:text-[15px]">
            <thead className="sticky top-0 bg-primary-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-left font-semibold">{areaLabel}</th>
                {STATUS_ITEMS.map((item) => <th key={item.key} scope="col" className="px-4 py-2.5 text-center font-semibold">{item.label}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-gray-800 dark:divide-gray-800 dark:text-gray-200">
              {areaData.map((area, index) => (
                <tr key={`${area.name}-${index}`}>
                  <th scope="row" className="px-4 py-2 text-left font-semibold text-gray-900 dark:text-white">{area.name}</th>
                  {STATUS_ITEMS.map(({ key }) => (
                    <td key={key} className="px-2 py-1.5 text-center">
                      <span className={`block rounded-md py-1.5 ${key === 'absent' && area.absent > 0 ? 'bg-danger-50 text-danger-700 dark:bg-danger-900/30 dark:text-danger-200' : ''}`}>
                        {formatCount(area[key])}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default DashboardAttendanceCharts;
