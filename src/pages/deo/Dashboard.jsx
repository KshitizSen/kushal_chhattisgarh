import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Clock,
  School,
  BookOpen,
} from 'lucide-react';
import { StatCardGrid } from '../../components/common/Card';
import api from '../../services/api';
import VtSummaryCards, { EMPTY_SUMMARY } from '../../components/dashboard/VtSummaryCards';
import DashboardAttendanceCharts from '../../components/dashboard/DashboardAttendanceCharts';
import VtLoginApprovalPanel from '../../components/dashboard/VtLoginApprovalPanel';

const initialCounts = {
  schools: 0,
  vts: 0,
  vtps: 0,
  trades: 0,
  vtSummary: EMPTY_SUMMARY,
};

const DeoDashboard = () => {
  const [counts, setCounts] = useState(initialCounts);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardCounts = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/deo/dashboard-counts');
      const apiCounts = response.data?.data || {};

      setCounts({
        schools: apiCounts.total_schools ?? 0,
        vts: apiCounts.total_vts ?? 0,
        vtps: apiCounts.total_vtps ?? 0,
        trades: apiCounts.total_trades ?? 0,
        vtSummary: apiCounts.vt_summary ?? EMPTY_SUMMARY,
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load DEO dashboard counts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(fetchDashboardCounts, 0);
    return () => window.clearTimeout(timer);
  }, [fetchDashboardCounts]);

  const stats = useMemo(
    () => [
      { label: 'Total Schools', value: counts.schools, Icon: School, bg: 'bg-blue-500' },
      { label: 'Total VTPs', value: counts.vtps, Icon: Clock, bg: 'bg-yellow-500' },
      { label: 'Total Trades', value: counts.trades, Icon: BookOpen, bg: 'bg-emerald-500' },
    ],
    [counts]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold leading-tight text-gray-900 dark:text-white">DEO Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor schools, VT network and VT summaries
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-[1.25rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {error}
        </div>
      )}

      <StatCardGrid>
        {stats.map(({ label, value, Icon, bg }) => (
          <div
            key={label}
            className="flex h-full min-h-40 items-center gap-4 rounded-[1.5rem] border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white ${bg}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-2xl font-bold leading-none text-gray-900 dark:text-white">
                {loading ? '...' : value}
              </p>
              <p className="mt-1 text-lg text-gray-500 dark:text-gray-400">{label}</p>
            </div>
          </div>
        ))}
      </StatCardGrid>

      <VtLoginApprovalPanel role="deo" />

      <VtSummaryCards summary={counts.vtSummary} loading={loading} />

      <DashboardAttendanceCharts
        endpoint="/deo/attendance-status"
        summary={counts.vtSummary}
        groupBy="block"
        enabled={!loading}
      />
    </div>
  );
};

export default DeoDashboard;
