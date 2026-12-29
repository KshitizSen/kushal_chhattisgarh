import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, Rows3, School, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import Input from '../../components/common/Input';
import Table from '../../components/common/Table';
import Card, { CardTitle } from '../../components/common/Card';
import { SchoolScene } from '../../components/common/Illustrations';
import Pagination from '../../components/common/Pagination';
import api from '../../services/api';
import { getAdminSchools } from '../../services/adminService';
import { getSerialNumber } from '../../utils/paginationUtils';

const PAGE_SIZE_OPTIONS = [5, 10, 15, 30, 50];
const displayValue = (value) => (value === null || value === undefined || value === '' ? 'N/A' : value);

const ManageSchools = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedBlock, setSelectedBlock] = useState('');
  const [selectedCluster, setSelectedCluster] = useState('');
  const [districts, setDistricts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [clusters, setClusters] = useState([]);
  const [schools, setSchools] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, pageSize, selectedDistrict, selectedBlock, selectedCluster]);

  useEffect(() => {
    api.get('/reports/location-master', { params: { type: 'districts' } })
      .then((response) => setDistricts(response.data?.data || []))
      .catch(() => setDistricts([]));
  }, []);

  useEffect(() => {
    if (!selectedDistrict) {
      setBlocks([]);
      setSelectedBlock('');
      setClusters([]);
      setSelectedCluster('');
      return;
    }

    api.get('/reports/location-master', { params: { type: 'blocks', district_cd: selectedDistrict } })
      .then((response) => setBlocks(response.data?.data || []))
      .catch(() => setBlocks([]));

    setSelectedBlock('');
    setClusters([]);
    setSelectedCluster('');
  }, [selectedDistrict]);

  useEffect(() => {
    if (!selectedDistrict || !selectedBlock) {
      setClusters([]);
      setSelectedCluster('');
      return;
    }

    api.get('/reports/location-master', {
      params: { type: 'clusters', district_cd: selectedDistrict, block_cd: selectedBlock },
    })
      .then((response) => setClusters(response.data?.data || []))
      .catch(() => setClusters([]));

    setSelectedCluster('');
  }, [selectedDistrict, selectedBlock]);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        setIsLoading(true);
        const result = await getAdminSchools({
          page: currentPage,
          limit: pageSize,
          search: searchQuery,
          district_cd: selectedDistrict,
          block_cd: selectedBlock,
          cluster_cd: selectedCluster,
        });

        setSchools(result.data || []);
        setPagination({
          total: result.total || 0,
          totalPages: result.total_pages || 1,
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load schools');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchools();
  }, [currentPage, pageSize, searchQuery, selectedDistrict, selectedBlock, selectedCluster]);

  const columns = useMemo(() => [
    { key: 'serial', label: 'Sr. No.' },
    { key: 'udise_sch_code', label: 'UDISE' },
    { key: 'school_name', label: 'School Name', width: '32%' },
    // { key: 'edu_state_name', label: 'State' },
    { key: 'district_name', label: 'District' },
    { key: 'block_name', label: 'Block' },
    // { key: 'cluster_name', label: 'Cluster' },
    { key: 'address', label: 'Address' },
    { key: 'email', label: 'Email' },
    // { key: 'sch_mobile', label: 'Mobile' },
    // { key: 'codes', label: 'Codes' },
  ], []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Schools</h1>
          <p className="text-gray-600 dark:text-gray-400">VT schools from master school data</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card variant="elevated" padding="none" className="relative overflow-hidden bg-gradient-to-r from-primary-50 to-primary-100 sm:col-span-2 dark:from-gray-900 dark:to-primary-900/40">
          <div className="relative z-10 p-5">
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Total VT Schools</p>
            <p className="mt-1 text-4xl font-bold text-primary-600 dark:text-primary-300">{Number(pagination.total).toLocaleString('en-IN')}</p>
          </div>
          <SchoolScene className="absolute bottom-0 right-0 hidden h-[95%] min-[420px]:block" />
        </Card>
        {[
          { label: 'Current Page', value: currentPage, icon: <MapPin className="h-8 w-8 text-primary-600 dark:text-primary-400" /> },
          { label: 'Page Size', value: pageSize, icon: <Rows3 className="h-8 w-8 text-success-600 dark:text-success-400" /> },
        ].map(({ label, value, icon }) => (
          <Card key={label} variant="elevated" padding="lg">
            <div className="flex h-full items-center justify-between">
              <div>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-300">{label}</p>
                <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
              </div>
              {icon}
            </div>
          </Card>
        ))}
      </div>

      <Card variant="elevated" padding="lg">
        <CardTitle className="flex items-center gap-3">
          <School className="h-7 w-7 text-gray-600 dark:text-gray-300" />
          School Directory
        </CardTitle>
        <div className="mb-5 mt-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <Input
            aria-label="Search schools"
            placeholder="Search by school or UDISE ..."
            leftIcon={<Search className="h-4 w-4" />}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <select
            aria-label="District"
            value={selectedDistrict}
            onChange={(event) => setSelectedDistrict(event.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 sm:text-base"
          >
            <option value="">All Districts</option>
            {districts.map((district) => (
              <option key={district.district_cd} value={district.district_cd}>{district.district_name}</option>
            ))}
          </select>
          <select
            aria-label="Block"
            value={selectedBlock}
            onChange={(event) => setSelectedBlock(event.target.value)}
            disabled={!selectedDistrict}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 sm:text-base disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">All Blocks</option>
            {blocks.map((block) => (
              <option key={block.block_cd} value={block.block_cd}>{block.block_name}</option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-gray-500 dark:text-gray-400">Loading schools...</div>
        ) : (
          <Table
            columns={columns}
            data={schools}
            renderRow={(school, index) => (
              <tr key={school.id || school.udise_sch_code} className="text-gray-700 transition-colors hover:bg-primary-50 dark:text-gray-300 dark:hover:bg-gray-800/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 dark:text-white">{getSerialNumber(index, currentPage, pageSize)}</p>
                </td>
                <td className="px-4 py-3">{displayValue(school.udise_sch_code)}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 dark:text-white">{displayValue(school.school_name)}</p>
                </td>
                {/* <td className="px-4 py-3">
                  <p>{displayValue(school.edu_state_name)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Code: {displayValue(school.edu_state_cd)}</p>
                </td> */}
                <td className="px-4 py-3">
                  <p>{displayValue(school.district_name)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Code: {displayValue(school.district_cd)}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{displayValue(school.block_name)}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Code: {displayValue(school.block_cd)}</p>
                </td>
                {/* <td className="px-4 py-3">
                </td> */}
                <td className="max-w-xs px-4 py-3">{displayValue(school.address)}</td>
                <td className="px-4 py-3">{displayValue(school.email)}</td>
                {/* <td className="px-4 py-3">{displayValue(school.sch_mobile)}</td> */}
                {/* <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                  <p>LGD State: {displayValue(school.lgd_state_id)}</p>
                  <p>LGD District: {displayValue(school.lgd_district_id)}</p>
                  <p>LGD Block: {displayValue(school.lgd_block_id)}</p>
                  <p>Status: {displayValue(school.sch_status_id)}</p>
                </td> */}
              </tr>
            )}
          />
        )}

        <div className="mt-5">
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageSizeChange={setPageSize}
          />
        </div>
      </Card>
    </div>
  );
};

export default ManageSchools;
