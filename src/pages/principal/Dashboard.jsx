import React, { useEffect, useState } from 'react';
import {
  Calendar,
  BookOpen,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatCard, StatCardGrid } from '../../components/common/Card';
import Button from '../../components/common/Button';
import api from '../../services/api';
import VtSummaryCards, { EMPTY_SUMMARY } from '../../components/dashboard/VtSummaryCards';

const PrincipalDashboard = () => {
  const navigate = useNavigate();

  // ── VT counts from GET /vt/list?status=all ────────────────────────────
  const [vtCounts, setVtCounts] = useState({ total: 0, pending: 0, accepted: 0, rejected: 0 });
  const [vtLoading, setVtLoading] = useState(true);
  const [vtSummary, setVtSummary] = useState(EMPTY_SUMMARY);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');

  useEffect(() => {
    // ── 1. VT counts ──────────────────────────────────────────────────────
    const fetchVtCounts = async () => {
      try {
        const res = await api.get('/vt/list?status=all');
        if (res.data?.status && res.data?.counts) {
          setVtCounts({
            total:    res.data.counts.total    ?? 0,
            pending:  res.data.counts.pending  ?? 0,
            accepted: res.data.counts.accepted ?? 0,
            rejected: res.data.counts.rejected ?? 0,
          });
        }
      } catch {
        // keep defaults
      } finally {
        setVtLoading(false);
      }
    };

    const fetchVtSummary = async () => {
      try {
        setSummaryError('');
        const res = await api.get('/headmaster/dashboard-counts');
        if (!res.data?.status) throw new Error(res.data?.message || 'Unable to load VT summary.');
        setVtSummary(res.data.data?.vt_summary || EMPTY_SUMMARY);
      } catch (error) {
        setSummaryError(error?.response?.data?.message || error.message || 'Unable to load VT summary.');
      } finally {
        setSummaryLoading(false);
      }
    };

    fetchVtCounts();
    fetchVtSummary();
  }, []);


  // ── Stat cards ────────────────────────────────────────────────────────
  const stats = [
    {
      title:   'Pending Approvals',
      value:   vtLoading ? '…' : vtCounts.pending,
      change:  vtCounts.pending > 0 ? 'Needs action' : 'All clear',
      icon:    <AlertCircle className="h-6 w-6" />,
      color:   'bg-orange-500',
      trend:   vtCounts.pending > 0 ? 'up' : 'neutral',
      onClick: () => navigate('/principal/teacher-approval'),
    },
    {
      title:   'Activities',
      value:   0,
      change:  'No activities',
      icon:    <BookOpen className="h-6 w-6" />,
      color:   'bg-purple-500',
      trend:   'neutral',
      onClick: () => navigate('/principal/activities'),
    },
  ];


  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Principal Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            School overview and management dashboard
          </p>
        </div>
        <div className="flex space-x-3">
          <Button
            variant="primary"
            leftIcon={<FileText className="h-4 w-4" />}
            onClick={() => navigate('/principal/reports')}
          >
            Generate Report
          </Button>
          <Button
            variant="ghost"
            leftIcon={<Calendar className="h-4 w-4" />}
            onClick={() => navigate('/principal/holidays')}
          >
            School Calendar
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <StatCardGrid>
        {stats.map((stat, index) => (
          <div
            key={index}
            onClick={stat.onClick}
            className="h-full cursor-pointer"
          >
            <StatCard
              title={stat.title}
              value={stat.value}
              change={stat.change}
              icon={stat.icon}
              color={stat.color}
              trend={stat.trend}
            />
          </div>
        ))}
      </StatCardGrid>

      {summaryError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300">
          {summaryError}
        </div>
      )}

      <VtSummaryCards summary={vtSummary} loading={summaryLoading} />

    </div>
  );
};

export default PrincipalDashboard;
