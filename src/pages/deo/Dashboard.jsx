import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StatCard, StatCardGrid } from '../../components/common/Card';
import { BooksArt, PeopleArt, SchoolArt } from '../../components/common/Illustrations';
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
      { label: 'Total Schools', value: counts.schools, art: <SchoolArt />, tone: 'blue' },
      { label: 'Total VTPs', value: counts.vtps, art: <PeopleArt />, tone: 'green' },
      { label: 'Total Trades', value: counts.trades, art: <BooksArt />, tone: 'orange' },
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
        {stats.map(({ label, value, art, tone }) => (
          <StatCard key={label} title={label} value={loading ? '...' : Number(value).toLocaleString('en-IN')} art={art} tone={tone} />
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
