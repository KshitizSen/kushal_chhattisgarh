import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Briefcase, CalendarDays, CheckCircle, RotateCcw, Users, XCircle } from 'lucide-react';
import Card, { CardTitle, StatCard } from '../../components/common/Card';
import Table from '../../components/common/Table';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import AttendanceStatusChart from '../../components/charts/AttendanceStatusChart';
import DonutChart from '../../components/charts/DonutChart';
import api from '../../services/api';

const emptyData = {
  as_of_date: '',
  counts: { total_vts: 0, total_present: 0, total_absent: 0, on_leave: 0, on_duty: 0 },
  chart: { group_by: 'district', categories: [], total_vts: [], present: [], absent: [], on_leave: [], on_duty: [] },
};

const selectClass = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:disabled:bg-gray-800 sm:w-56';
const formatCount = (value) => Number(value || 0).toLocaleString('en-IN');
const emptyList = { total: 0, page: 1, limit: 10, total_pages: 1, rows: [] };
const getIstDate = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
};

const statusLabels = {
  present: 'Present VTs',
  on_leave: 'VTs On Leave',
  on_duty: 'VTs On Duty',
  absent: 'Absent VTs',
};

const AttendanceStatus = ({ scope = 'admin' }) => {
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedDate, setSelectedDate] = useState(getIstDate);
  const [data, setData] = useState(emptyData);
  const [isLoading, setIsLoading] = useState(true);
  const [isBlocksLoading, setIsBlocksLoading] = useState(false);
  const [error, setError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [listData, setListData] = useState(emptyList);
  const [listPage, setListPage] = useState(1);
  const [listLimit, setListLimit] = useState(10);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [listRefreshKey, setListRefreshKey] = useState(0);
  const [districtData, setDistrictData] = useState(emptyList);
  const [districtPage, setDistrictPage] = useState(1);
  const [districtLimit, setDistrictLimit] = useState(10);
  const [districtLoading, setDistrictLoading] = useState(scope === 'admin');
  const [districtError, setDistrictError] = useState('');
  const [districtRefreshKey, setDistrictRefreshKey] = useState(0);
  const [absentTarget, setAbsentTarget] = useState(null);
  const [absentActionLoading, setAbsentActionLoading] = useState(false);
  const [istToday, setIstToday] = useState(getIstDate);
  const listSectionRef = useRef(null);
  const basePath = scope === 'principal' ? '/headmaster' : `/${scope}`;
  const showDistrict = scope === 'admin' || scope === 'vtp';
  const showBlock = scope !== 'principal';
  const getStatus = useCallback(async ({ signal, ...params }) => (await api.get(`${basePath}/attendance-status`, { params, signal })).data, [basePath]);
  const getVts = useCallback(async ({ signal, ...params }) => (await api.get(`${basePath}/attendance-status/vts`, { params, signal })).data, [basePath]);
  const getOptions = useCallback(async ({ signal, ...params }) => {
    const url = scope === 'admin' ? '/reports/location-master' : `${basePath}/attendance-status/options`;
    return (await api.get(url, { params, signal })).data;
  }, [basePath, scope]);

  useEffect(() => {
    const timer = window.setInterval(() => setIstToday(getIstDate()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    if (scope === 'principal') return () => controller.abort();
    getOptions({ type: 'districts', signal: controller.signal })
      .then((result) => {
        const options = result.data || [];
        setDistricts(options);
        if (scope === 'deo' && options[0]?.district_cd) setSelectedDistrict(String(options[0].district_cd));
      })
      .catch((requestError) => {
        if (requestError.code !== 'ERR_CANCELED') setLocationError(requestError.response?.data?.message || 'Districts could not be loaded.');
      });
    return () => controller.abort();
  }, [getOptions, scope]);

  useEffect(() => {
    if (!selectedDistrict) return undefined;

    const controller = new AbortController();
    let active = true;
    getOptions({ type: 'blocks', district_cd: selectedDistrict, signal: controller.signal })
      .then((result) => { if (active) setBlocks(result.data || []); })
      .catch((requestError) => {
        if (active && requestError.code !== 'ERR_CANCELED') setLocationError(requestError.response?.data?.message || 'Blocks could not be loaded.');
      })
      .finally(() => { if (active) setIsBlocksLoading(false); });
    return () => {
      active = false;
      controller.abort();
    };
  }, [getOptions, selectedDistrict]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    getStatus({ district_cd: selectedDistrict, block_cd: selectedBlock, date: scope === 'admin' ? selectedDate : undefined, signal: controller.signal })
      .then((result) => { if (active) setData({ ...emptyData, ...(result.data || {}) }); })
      .catch((requestError) => {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setError(requestError.response?.data?.message || 'Attendance status could not be loaded.');
          setData(emptyData);
        }
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => {
      active = false;
      controller.abort();
    };
  }, [getStatus, selectedDistrict, selectedBlock, selectedDate, scope, refreshKey]);

  useEffect(() => {
    if (!selectedStatus) return undefined;
    const controller = new AbortController();
    let active = true;
    getVts({
      status: selectedStatus,
      district_cd: selectedDistrict,
      block_cd: selectedBlock,
      date: scope === 'admin' ? selectedDate : undefined,
      page: listPage,
      limit: listLimit,
      signal: controller.signal,
    })
      .then((result) => {
        if (active) setListData({ ...emptyList, ...(result.data || {}) });
      })
      .catch((requestError) => {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setListError(requestError.response?.data?.message || 'VT list could not be loaded.');
          setListData({ ...emptyList, page: listPage, limit: listLimit });
        }
      })
      .finally(() => { if (active) setListLoading(false); });
    return () => {
      active = false;
      controller.abort();
    };
  }, [getVts, selectedStatus, selectedDistrict, selectedBlock, selectedDate, scope, listPage, listLimit, listRefreshKey]);

  useEffect(() => {
    if (scope !== 'admin') return undefined;
    const controller = new AbortController();
    let active = true;
    api.get('/admin/attendance-status/district-summary', {
      params: { district_cd: selectedDistrict, block_cd: selectedBlock, date: selectedDate, page: districtPage, limit: districtLimit },
      signal: controller.signal,
    })
      .then((response) => { if (active) setDistrictData({ ...emptyList, ...(response.data?.data || {}) }); })
      .catch((requestError) => {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setDistrictError(requestError.response?.data?.message || 'District attendance summary could not be loaded.');
          setDistrictData({ ...emptyList, page: districtPage, limit: districtLimit });
        }
      })
      .finally(() => { if (active) setDistrictLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [scope, selectedDistrict, selectedBlock, selectedDate, districtPage, districtLimit, districtRefreshKey]);

  useEffect(() => {
    if (!selectedStatus) return undefined;
    const frame = window.requestAnimationFrame(() => {
      listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [selectedStatus]);

  const stats = useMemo(() => [
    { title: 'Total VTs', tone: 'blue', value: data.counts.total_vts, icon: <Users className="h-6 w-6" />, description: 'Active vocational teachers', statusKey: '' },
    { title: 'Total Present', tone: 'green', value: data.counts.total_present, icon: <CheckCircle className="h-6 w-6" />, description: 'Present, late and half day', statusKey: 'present' },
    { title: 'On Leave', tone: 'amber', value: data.counts.on_leave, icon: <CalendarDays className="h-6 w-6" />, description: 'Approved leave today', statusKey: 'on_leave' },
    { title: 'On Duty', tone: 'violet', value: data.counts.on_duty, icon: <Briefcase className="h-6 w-6" />, description: 'Approved official duty', statusKey: 'on_duty' },
    { title: 'Total Absent', tone: 'red', value: data.counts.total_absent, icon: <XCircle className="h-6 w-6" />, description: 'Absent or attendance not marked', statusKey: 'absent' },
  ], [data.counts]);

  const rateItems = [
    { label: 'Present', value: Number(data.counts.total_present || 0), color: '#22b07d' },
    { label: 'Absent', value: Number(data.counts.total_absent || 0), color: '#fb7f72' },
    { label: 'On Leave', value: Number(data.counts.on_leave || 0), color: '#f7b52c' },
    { label: 'On Duty', value: Number(data.counts.on_duty || 0), color: '#8b5cf6' },
  ];
  const totalVts = Number(data.counts.total_vts || 0);
  const attendanceRate = totalVts ? Math.round((rateItems[0].value / totalVts) * 100) : 0;

  const canMarkCurrentDate = scope === 'principal' && data.as_of_date === istToday;
  const handleMarkAbsent = async () => {
    if (!absentTarget?.user_id || !canMarkCurrentDate) return;
    setAbsentActionLoading(true);
    setListError('');
    try {
      await api.patch(`/headmaster/attendance-status/vts/${absentTarget.user_id}/mark-absent`);
      setAbsentTarget(null);
      setIsLoading(true);
      setListLoading(true);
      setRefreshKey((value) => value + 1);
      setListRefreshKey((value) => value + 1);
    } catch (requestError) {
      setListError(requestError.response?.data?.message || 'VT could not be marked absent.');
    } finally {
      setAbsentActionLoading(false);
    }
  };

  const listColumns = useMemo(() => [
    { key: 'serial', label: 'No.' },
    { key: 'district_name', label: 'District', render: (value) => value || '-' },
    { key: 'block_name', label: 'Block', render: (value) => value || '-' },
    { key: 'udise_sch_code', label: 'UDISE Code', render: (value) => value || '-' },
    { key: 'school_name', label: 'School', render: (value) => value || '-' },
    { key: 'name', label: 'Name', render: (value) => value || '-' },
    { key: 'teacher_code', label: 'Teacher Code', render: (value) => value || '-' },
    { key: 'email', label: 'Email', render: (value) => value || '-' },
    ...(scope === 'principal' ? [{
      key: 'action',
      label: 'Action',
      render: (_, row) => {
        const isAbsent = row.attendance_status === 'absent';
        return (
          <Button
            variant={isAbsent ? 'secondary' : 'danger'}
            size="sm"
            disabled={isAbsent || !canMarkCurrentDate || absentActionLoading}
            onClick={() => setAbsentTarget(row)}
          >
            {isAbsent ? 'Absent Marked' : 'Mark Absent'}
          </Button>
        );
      },
    }] : []),
  ], [absentActionLoading, canMarkCurrentDate, scope]);

  const districtColumns = useMemo(() => [
    { key: 'serial', label: 'Sr. No.' },
    { key: 'district_name', label: 'District Name', render: (value) => value || '-' },
    { key: 'total_present', label: 'Present', render: formatCount },
    { key: 'on_duty', label: 'On Duty', render: formatCount },
    { key: 'on_leave', label: 'On Leave', render: formatCount },
    { key: 'total_absent', label: 'Absent', render: formatCount },
    { key: 'total_percentage', label: 'Attendance', render: (value) => `${Number(value || 0).toFixed(2)}%` },
  ], []);

  const chartTitle = `${data.chart.group_by === 'school' ? 'School' : data.chart.group_by === 'block' ? 'Block' : 'District'}-wise Attendance Status`;
  const handleDistrictChange = (event) => {
    const value = event.target.value;
    setSelectedDistrict(value);
    setSelectedBlock('');
    setBlocks([]);
    setLocationError('');
    setError('');
    setIsBlocksLoading(Boolean(value));
    setIsLoading(true);
    setSelectedStatus('');
    setListData(emptyList);
    setListPage(1);
    setDistrictPage(1);
    setDistrictLoading(scope === 'admin');
  };

  const handleBlockChange = (event) => {
    setSelectedBlock(event.target.value);
    setError('');
    setIsLoading(true);
    setSelectedStatus('');
    setListData(emptyList);
    setListPage(1);
    setDistrictPage(1);
    setDistrictLoading(scope === 'admin');
  };

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value || istToday);
    setError('');
    setIsLoading(true);
    setSelectedStatus('');
    setListData(emptyList);
    setListPage(1);
    setDistrictPage(1);
    setDistrictLoading(true);
    setDistrictError('');
  };

  const handleRefresh = () => {
    setError('');
    setIsLoading(true);
    setRefreshKey((value) => value + 1);
    if (scope === 'admin') {
      setDistrictLoading(true);
      setDistrictError('');
      setDistrictRefreshKey((value) => value + 1);
    }
    if (selectedStatus) {
      setListLoading(true);
      setListError('');
      setListRefreshKey((value) => value + 1);
    }
  };

  const handleReset = () => {
    if (showDistrict) {
      setSelectedDistrict('');
      setBlocks([]);
      setIsBlocksLoading(false);
    }
    setSelectedBlock('');
    setSelectedDate(istToday);
    setLocationError('');
    setSelectedStatus('');
    setListData(emptyList);
    setListPage(1);
    setDistrictPage(1);
    // Reload even when the filters were already at their defaults, so the loading state always clears.
    setError('');
    setIsLoading(true);
    setRefreshKey((value) => value + 1);
    if (scope === 'admin') {
      setDistrictLoading(true);
      setDistrictError('');
      setDistrictRefreshKey((value) => value + 1);
    }
  };

  const handleStatusSelect = (statusKey) => {
    if (!statusKey) return;
    setSelectedStatus(statusKey);
    setListPage(1);
    setListError('');
    setListLoading(true);
    if (selectedStatus === statusKey) setListRefreshKey((value) => value + 1);
  };

  const handleListPageChange = (page) => {
    setListPage(page);
    setListLoading(true);
    setListError('');
  };

  const handleListLimitChange = (event) => {
    setListLimit(Number(event.target.value));
    setListPage(1);
    setListLoading(true);
    setListError('');
  };

  const tableRows = listData.rows.map((row, index) => ({
    ...row,
    serial: (listData.page - 1) * listData.limit + index + 1,
  }));
  const districtRows = districtData.rows.map((row, index) => ({
    ...row,
    serial: (districtData.page - 1) * districtData.limit + index + 1,
  }));

  return (
    <div className="space-y-5">
      {(showDistrict || showBlock) && <Card padding="md">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {showDistrict && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            <span className="sr-only">District</span>
            <select aria-label="District" className={selectClass} value={selectedDistrict} onChange={handleDistrictChange}>
              <option value="">All Districts</option>
              {districts.map((district) => <option key={district.district_cd} value={district.district_cd}>{district.district_name}</option>)}
            </select>
          </label>}
          {showBlock && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            <span className="sr-only">Block</span>
            <select aria-label="Block" className={selectClass} value={selectedBlock} onChange={handleBlockChange} disabled={!selectedDistrict || isBlocksLoading}>
              <option value="">{isBlocksLoading ? 'Loading Blocks...' : 'All Blocks'}</option>
              {blocks.map((block) => <option key={block.block_cd} value={block.block_cd}>{block.block_name}</option>)}
            </select>
          </label>}
          {scope === 'admin' && <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            <span className="sr-only">Attendance Date</span>
            <input aria-label="Attendance Date" type="date" className={selectClass} value={selectedDate} max={istToday} onChange={handleDateChange} />
          </label>}
          <button type="button" onClick={handleReset} className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2.5 text-sm font-semibold text-primary-600 transition hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 sm:self-auto dark:text-primary-400 dark:hover:bg-primary-900/30">
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
        </div>
        {locationError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{locationError}</p>}
      </Card>}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
          <div className="flex items-center gap-2"><AlertCircle className="h-5 w-5" /><span className="text-sm">{error}</span></div>
          <button type="button" className="text-sm font-semibold underline" onClick={handleRefresh}>Retry</button>
        </div>
      )}

      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map(({ statusKey, ...stat }) => statusKey ? (
          <button
            key={stat.title}
            type="button"
            aria-pressed={selectedStatus === statusKey}
            aria-label={`Show ${stat.title} VT list`}
            onClick={() => handleStatusSelect(statusKey)}
            className={`h-full rounded-xl text-left outline-none transition focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950 ${selectedStatus === statusKey ? 'ring-2 ring-primary-500 ring-offset-2 dark:ring-offset-gray-950' : ''}`}
          >
            <StatCard {...stat} value={isLoading ? '...' : formatCount(stat.value)} />
          </button>
        ) : <StatCard key={stat.title} {...stat} value={isLoading ? '...' : formatCount(stat.value)} />)}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card padding="lg" variant="elevated">
          {isLoading ? (
            <div className="flex h-72 items-center justify-center text-sm text-gray-500 dark:text-gray-400">Loading attendance chart...</div>
          ) : data.chart.categories.length ? (
            <AttendanceStatusChart data={data.chart} title={chartTitle} />
          ) : (
            <div className="flex h-72 flex-col items-center justify-center text-center">
              <Users className="mb-3 h-10 w-10 text-gray-300 dark:text-gray-600" />
              <p className="font-medium text-gray-700 dark:text-gray-300">No VT attendance data found</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try another district or block.</p>
            </div>
          )}
        </Card>

        <Card padding="lg" variant="elevated">
          <CardTitle className="text-xl">Attendance Rate</CardTitle>
          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row xl:gap-4">
            <DonutChart label={`${attendanceRate}% present`} segments={rateItems} total={totalVts} className="h-44 w-44">
              <span className="text-3xl font-bold text-gray-900 dark:text-white">{isLoading ? '...' : `${attendanceRate}%`}</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">Present</span>
            </DonutChart>
            <dl className="w-full min-w-0 flex-1 space-y-2.5 text-sm">
              {rateItems.map(({ label, value, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                  <dt className="flex-1 whitespace-nowrap text-gray-600 dark:text-gray-300">{label}</dt>
                  <dd className="font-semibold text-gray-900 dark:text-white">{isLoading ? '...' : formatCount(value)}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-gray-200 pt-2.5 dark:border-gray-800">
                <dt className="whitespace-nowrap text-gray-600 dark:text-gray-300">Total VTs</dt>
                <dd className="font-semibold text-gray-900 dark:text-white">{isLoading ? '...' : formatCount(totalVts)}</dd>
              </div>
            </dl>
          </div>
        </Card>
      </div>

      {scope === 'admin' && <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(16,57,168,0.06)] dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-gray-900 dark:text-white">District Attendance Summary</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">District-wise attendance for {selectedDate}.</p>
          </div>
          <select aria-label="District rows per page" value={districtLimit} onChange={(event) => { setDistrictLimit(Number(event.target.value)); setDistrictPage(1); setDistrictLoading(true); }} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white">
            {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size} / page</option>)}
          </select>
        </div>

        {districtError && <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200"><span>{districtError}</span><button type="button" className="font-semibold underline" onClick={() => { setDistrictLoading(true); setDistrictError(''); setDistrictRefreshKey((value) => value + 1); }}>Retry</button></div>}
        {districtLoading ? <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">Loading district summary...</div> : <Table columns={districtColumns} data={districtRows} keyExtractor={(row) => row.district_cd} emptyState={<div className="py-12 text-center text-gray-500 dark:text-gray-400">No district attendance data found.</div>} />}
        {!districtLoading && !districtError && <Pagination currentPage={districtData.page} totalPages={districtData.total_pages} totalItems={districtData.total} pageSize={districtData.limit} onPageChange={(page) => { setDistrictPage(page); setDistrictLoading(true); }} />}
      </section>}

      {selectedStatus && (
        <section ref={listSectionRef} className="scroll-mt-24 space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(16,57,168,0.06)] dark:border-gray-800 dark:bg-gray-900" aria-live="polite">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-gray-900 dark:text-white">{statusLabels[selectedStatus]}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">VT details for {data.as_of_date || selectedDate} and the selected attendance status.</p>
            </div>
            <select aria-label="Rows per page" value={listLimit} onChange={handleListLimitChange} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white">
              {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size} / page</option>)}
            </select>
          </div>

          {listError && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">
              <span>{listError}</span>
              <button type="button" className="font-semibold underline" onClick={() => { setListLoading(true); setListError(''); setListRefreshKey((value) => value + 1); }}>Retry</button>
            </div>
          )}

          {listLoading ? (
            <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">Loading {statusLabels[selectedStatus].toLowerCase()}...</div>
          ) : (
            <Table
              columns={listColumns}
              data={tableRows}
              keyExtractor={(row) => row.user_id}
              emptyState={<div className="py-12 text-center text-gray-500 dark:text-gray-400">No {statusLabels[selectedStatus].toLowerCase()} found.</div>}
            />
          )}

          {!listLoading && !listError && (
            <Pagination
              currentPage={listData.page}
              totalPages={listData.total_pages}
              totalItems={listData.total}
              pageSize={listData.limit}
              onPageChange={handleListPageChange}
            />
          )}
        </section>
      )}

      <Modal
        isOpen={Boolean(absentTarget)}
        onClose={() => !absentActionLoading && setAbsentTarget(null)}
        title="Mark VT Absent"
        size="sm"
        closeOnOverlayClick={!absentActionLoading}
        footer={<>
          <Button variant="ghost" onClick={() => setAbsentTarget(null)} disabled={absentActionLoading}>Cancel</Button>
          <Button variant="danger" onClick={handleMarkAbsent} loading={absentActionLoading}>Mark Absent</Button>
        </>}
      >
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Mark <strong>{absentTarget?.name}</strong> absent for today? Any attendance already recorded for today will be replaced.
        </p>
      </Modal>
    </div>
  );
};

export default AttendanceStatus;
