import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ClipboardList, MapPin, Users } from 'lucide-react';
import Badge from '../common/Badge';
import Pagination from '../common/Pagination';
import Table from '../common/Table';
import api from '../../services/api';

const PAGE_SIZE_OPTIONS = [10, 20, 50];
const EMPTY_SUMMARY = { total_registered: 0, approved_for_login: 0, approvals_remaining: 0 };
const display = (value) => (value === null || value === undefined || value === '' ? 'N/A' : value);

const statusLabel = (status) => (status === 'accepted' ? 'Approved' : status || 'Pending');
const StatusBadge = ({ status }) => (
  <Badge variant={status === 'accepted' ? 'success' : status === 'rejected' ? 'danger' : 'warning'} size="sm">
    {statusLabel(status)}
  </Badge>
);

const VtLoginApprovalPanel = ({ role }) => {
  const isAdmin = role === 'admin';
  const basePath = isAdmin ? '/admin/vt-registration-approvals' : '/deo/vt-registration-approvals';
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [blockLocked, setBlockLocked] = useState(false);
  const [districtLabel, setDistrictLabel] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');
  const [isListOpen, setIsListOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pagination, setPagination] = useState({ totalItems: 0, totalPages: 1, currentPage: 1, limit: 10 });

  useEffect(() => {
    let active = true;
    const loadLocations = async () => {
      try {
        if (isAdmin) {
          const response = await api.get('/reports/location-master', { params: { type: 'districts' } });
          if (active) setDistricts(response.data?.data || []);
          return;
        }
        const response = await api.get(`${basePath}/locations`);
        if (!active) return;
        const location = response.data?.data || {};
        setSelectedDistrict(String(location.district_cd || ''));
        setDistrictLabel(location.district_name || 'Assigned district');
        setBlocks(location.blocks || []);
        setBlockLocked(Boolean(location.block_cd));
        setSelectedBlock(location.block_cd ? String(location.block_cd) : '');
      } catch {
        if (active) setSummaryError('Location filters could not be loaded.');
      }
    };
    loadLocations();
    return () => { active = false; };
  }, [basePath, isAdmin]);

  useEffect(() => {
    if (!isAdmin || !selectedDistrict) return undefined;
    let active = true;
    api.get('/reports/location-master', { params: { type: 'blocks', district_cd: selectedDistrict } })
      .then((response) => { if (active) setBlocks(response.data?.data || []); })
      .catch(() => { if (active) setBlocks([]); });
    return () => { active = false; };
  }, [isAdmin, selectedDistrict]);

  useEffect(() => {
    const controller = new AbortController();
    const loadSummary = async () => {
      setSummaryLoading(true);
      setSummaryError('');
      try {
        const response = await api.get(`${basePath}/summary`, {
          params: { district_cd: isAdmin ? selectedDistrict : undefined, block_cd: selectedBlock || undefined },
          signal: controller.signal,
        });
        setSummary({ ...EMPTY_SUMMARY, ...(response.data?.data || {}) });
      } catch (error) {
        if (error.code === 'ERR_CANCELED') return;
        setSummary(EMPTY_SUMMARY);
        setSummaryError(error.response?.data?.message || 'VT approval summary could not be loaded.');
      } finally {
        if (!controller.signal.aborted) setSummaryLoading(false);
      }
    };
    loadSummary();
    return () => controller.abort();
  }, [basePath, isAdmin, selectedDistrict, selectedBlock]);

  useEffect(() => {
    if (!isListOpen) return undefined;
    const controller = new AbortController();
    const loadRows = async () => {
      setListLoading(true);
      setListError('');
      try {
        const response = await api.get(basePath, {
          params: {
            district_cd: isAdmin ? selectedDistrict : undefined,
            block_cd: selectedBlock || undefined,
            page,
            limit: pageSize,
          },
          signal: controller.signal,
        });
        setRows(response.data?.data || []);
        setPagination(response.data?.pagination || { totalItems: 0, totalPages: 1, currentPage: page, limit: pageSize });
      } catch (error) {
        if (error.code === 'ERR_CANCELED') return;
        setRows([]);
        setPagination({ totalItems: 0, totalPages: 1, currentPage: page, limit: pageSize });
        setListError(error.response?.data?.message || 'VT approval list could not be loaded.');
      } finally {
        if (!controller.signal.aborted) setListLoading(false);
      }
    };
    loadRows();
    return () => controller.abort();
  }, [basePath, isAdmin, isListOpen, page, pageSize, selectedDistrict, selectedBlock]);

  const tableRows = useMemo(() => rows.map((row, index) => ({
    ...row,
    serial: (page - 1) * pageSize + index + 1,
  })), [rows, page, pageSize]);

  const cardItems = [
    { label: 'Registered VTs', value: summary.total_registered, Icon: Users, tone: 'text-primary-600 bg-primary-100 dark:bg-primary-900/40' },
    { label: 'Approved for Login', value: summary.approved_for_login, Icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/20' },
    { label: 'Approval Remaining', value: summary.approvals_remaining, Icon: ClipboardList, tone: 'text-orange-600 bg-orange-100 dark:bg-orange-900/30', clickable: true },
  ];

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-[0_2px_10px_rgba(16,57,168,0.06)] dark:border-gray-800 dark:bg-gray-900" aria-label="VT login approval summary">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-heading text-xl font-bold text-gray-900 dark:text-white">VT Login Approvals</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            A VT is approved for login after both Principal and VTP approvals.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor={`${role}-approval-district`}>Filter by district</label>
          {isAdmin ? (
            <select
              id={`${role}-approval-district`}
              value={selectedDistrict}
              onChange={(event) => { setSelectedDistrict(event.target.value); setSelectedBlock(''); setBlocks([]); setPage(1); }}
              className="min-w-48 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
            >
              <option value="">All districts</option>
              {districts.map((item) => <option key={item.district_cd} value={item.district_cd}>{item.district_name}</option>)}
            </select>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:text-gray-200">
              <MapPin className="h-4 w-4 text-gray-400" />{districtLabel}
            </div>
          )}
          <label className="sr-only" htmlFor={`${role}-approval-block`}>Filter by block</label>
          <select
            id={`${role}-approval-block`}
            value={selectedBlock}
            disabled={!selectedDistrict || blockLocked}
            onChange={(event) => { setSelectedBlock(event.target.value); setPage(1); }}
            className="min-w-48 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            <option value="">All blocks</option>
            {blocks.map((item) => <option key={item.block_cd} value={item.block_cd}>{item.block_name}</option>)}
          </select>
        </div>
      </div>

      {summaryError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">{summaryError}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {cardItems.map(({ label, value, Icon, tone, clickable }) => {
          const content = (
            <div className={`flex h-full items-center gap-4 rounded-xl border border-gray-200 p-4 text-left dark:border-gray-800 ${clickable ? 'transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500' : ''}`}>
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-6 w-6" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-bold text-gray-900 dark:text-white">{summaryLoading ? '...' : Number(value || 0).toLocaleString('en-IN')}</span>
                <span className="mt-1 block text-sm font-medium text-gray-600 dark:text-gray-300">{label}</span>
              </span>
              {clickable && (
                <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400">
                  {isListOpen ? 'Hide list' : 'View list'}
                  <ArrowRight className={`h-4 w-4 transition-transform ${isListOpen ? '-rotate-90' : ''}`} />
                </span>
              )}
            </div>
          );
          return clickable ? (
            <button key={label} type="button" aria-expanded={isListOpen} onClick={() => { setIsListOpen((open) => !open); setPage(1); }} className="h-full text-left">
              {content}
            </button>
          ) : <div key={label}>{content}</div>;
        })}
      </div>

      {isListOpen && (
        <div className="space-y-3" aria-live="polite">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">VTs Awaiting Complete Approval</h3>
          <div className="flex justify-end">
            <label className="sr-only" htmlFor={`${role}-approval-page-size`}>Rows per page</label>
            <select id={`${role}-approval-page-size`} value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900">
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size} per page</option>)}
            </select>
          </div>
          {listError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-8 text-center text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-200">{listError}</div>
          ) : listLoading ? (
            <div className="rounded-xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">Loading VT approvals...</div>
          ) : (
            <Table
              columns={[
                { key: 'serial', label: 'Sr. No.' },
                { key: 'vt_name', label: 'VT Name' },
                { key: 'teacher_code', label: 'Teacher Code' },
                { key: 'district_name', label: 'District' },
                { key: 'block_name', label: 'Block' },
                { key: 'school_name', label: 'School' },
                { key: 'principal_approval_status', label: 'Principal Approval' },
                { key: 'vtp_approval_status', label: 'VTP Approval' },
              ]}
              data={tableRows}
              renderRow={(row) => (
                <tr key={row.user_id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/50">
                  <td className="whitespace-nowrap px-3.5 py-3 text-sm text-gray-700 dark:text-gray-300">{row.serial}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 font-medium text-gray-900 dark:text-white">{display(row.vt_name)}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-sm text-gray-700 dark:text-gray-300">{display(row.teacher_code)}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-sm text-gray-700 dark:text-gray-300">{display(row.district_name)}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-sm text-gray-700 dark:text-gray-300">{display(row.block_name)}</td>
                  <td className="px-3.5 py-3 text-sm text-gray-700 dark:text-gray-300">{display(row.school_name)}</td>
                  <td className="whitespace-nowrap px-3.5 py-3"><StatusBadge status={row.principal_approval_status} /></td>
                  <td className="whitespace-nowrap px-3.5 py-3"><StatusBadge status={row.vtp_approval_status} /></td>
                </tr>
              )}
              emptyState={<div className="rounded-xl border border-gray-200 bg-white py-10 text-center text-sm text-gray-500 dark:border-gray-800 dark:bg-gray-900">No VT registrations are awaiting complete approval for these filters.</div>}
            />
          )}
          {!listLoading && !listError && <Pagination currentPage={page} totalPages={pagination.totalPages || 1} totalItems={pagination.totalItems || 0} pageSize={pageSize} onPageChange={setPage} />}
        </div>
      )}
    </section>
  );
};

export default VtLoginApprovalPanel;
