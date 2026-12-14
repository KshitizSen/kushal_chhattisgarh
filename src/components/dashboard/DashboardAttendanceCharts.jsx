import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Card, { CardTitle } from '../common/Card';
import api from '../../services/api';

const STATUS_ITEMS = [
  { key: 'present', label: 'Present', color: '#10b981' },
  { key: 'absent', label: 'Absent', color: '#f97316' },
  { key: 'on_leave', label: 'On Leave', color: '#f59e0b' },
  { key: 'on_duty', label: 'On Duty', color: '#3b82f6' },
];

const numberFormat = new Intl.NumberFormat('en-IN');
const formatCount = (value) => numberFormat.format(Number(value) || 0);

const AttendanceTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <p className="mb-1 text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
      {payload.map((item) => (
        <p key={item.dataKey} className="text-sm" style={{ color: item.color }}>
          {item.name}: <span className="font-semibold">{formatCount(item.value)}</span>
        </p>
      ))}
    </div>
  );
};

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

  const statusData = useMemo(() => STATUS_ITEMS.map((item) => ({
    ...item,
    value: Number(summary?.[item.key] || 0),
  })), [summary]);
  const statusTotal = statusData.reduce((total, item) => total + item.value, 0);
  const areaData = useMemo(() => {
    const categories = chart?.categories || [];
    return categories.map((name, index) => ({
      name,
      total_vts: Number(chart?.total_vts?.[index] || 0),
      ...Object.fromEntries(STATUS_ITEMS.map(({ key }) => [key, Number(chart?.[key]?.[index] || 0)])),
    }));
  }, [chart]);
  const chartHeight = Math.max(260, areaData.length * 40);
  const areaLabel = groupBy === 'district' ? 'District' : groupBy === 'block' ? 'Block' : 'School';

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-5" aria-label="Attendance charts">
      <Card className="xl:col-span-2" padding="lg">
        <div className="mb-1">
          <CardTitle className="text-xl">Today&apos;s attendance</CardTitle>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">VT attendance by status</p>
        </div>

        <div className="mt-3 grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(125px,0.8fr)]">
          <div className="relative h-64 min-w-0">
            {statusTotal > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData.filter((item) => item.value > 0)} dataKey="value" nameKey="label" innerRadius="66%" outerRadius="88%" paddingAngle={2}>
                      {statusData.filter((item) => item.value > 0).map((item) => <Cell key={item.key} fill={item.color} />)}
                    </Pie>
                    <Tooltip formatter={(value, name) => [formatCount(value), name]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{formatCount(statusTotal)}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">Attendance</span>
                </div>
              </>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-gray-500 dark:text-gray-400">
                {loading ? 'Loading attendance...' : 'No attendance data for today'}
              </div>
            )}
          </div>

          <div className="space-y-3">
            {statusData.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2 text-gray-600 dark:text-gray-300">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-semibold text-gray-900 dark:text-white">{formatCount(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card className="xl:col-span-3" padding="lg">
        <div className="mb-1">
          <CardTitle className="text-xl">Attendance by {areaLabel.toLowerCase()}</CardTitle>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Present, absent, leave and on-duty VTs for each {areaLabel.toLowerCase()}
          </p>
        </div>

        {error ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300" role="status">
            {error}
          </div>
        ) : loading ? (
          <div className="flex h-64 items-center justify-center text-sm text-gray-500 dark:text-gray-400" role="status">
            Loading attendance chart...
          </div>
        ) : areaData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
            No attendance data available for this {areaLabel.toLowerCase()} scope.
          </div>
        ) : (
          <div className="mt-3 max-h-[420px] overflow-y-auto pr-2" aria-label={`${areaLabel} attendance chart`}>
            <div style={{ height: chartHeight, minHeight: '260px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaData} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 8 }} barCategoryGap="25%">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                  <XAxis type="number" allowDecimals={false} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<AttendanceTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }} />
                  {STATUS_ITEMS.map((item) => (
                    <Bar key={item.key} dataKey={item.key} name={item.label} fill={item.color} radius={[0, 5, 5, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
          {STATUS_ITEMS.map((item) => (
            <span key={item.key} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </Card>
    </section>
  );
};

export default DashboardAttendanceCharts;
