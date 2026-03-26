import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { Building, Search, Filter, Printer, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import { fetchCommunityInstitutions } from '../store/slices/communityInstitutionsSlice';
import { fetchRegions, fetchCommunities, fetchDistricts } from '@/store/slices/locationSlice';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Custom hook for debouncing
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const CommunityInstitutions: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    communityInstitutions = [],
    loading,
    error,
    totalPages, // ✅ Get totalPages directly from the store
  } = useSelector((state: RootState) => state.communityInstitutions);

  const { regions = [], districts = [], communities = [] } = useSelector((state: RootState) => state.locations);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [filters, setFilters] = useState({ type: '', region: '', district: '', community: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const printableAreaRef = useRef<HTMLDivElement>(null);

  const regionOptions = regions.map((r) => r).filter(Boolean);
  const districtOptions = districts.map((d) => d).filter(Boolean);
  const communityOptions = communities.map((c) => c).filter(Boolean);

  // Fetch location data once on mount
  useEffect(() => {
    if (!regions.length) dispatch(fetchRegions());
    if (!districts.length) dispatch(fetchDistricts());
    if (!communities.length) dispatch(fetchCommunities());
  }, [dispatch, regions.length, districts.length, communities.length]);

  // Main data fetching effect
  useEffect(() => {
    dispatch(
      fetchCommunityInstitutions({
        filters: {
          ...filters,
          searchTerm: debouncedSearchTerm,
          page: currentPage,
          limit: itemsPerPage,
        },
      })
    );
  }, [dispatch, filters, debouncedSearchTerm, currentPage, itemsPerPage]);

  // Handlers
  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page on any filter change
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page on search
  }, []);

  const handleExportPDF = async () => {
    if (!printableAreaRef.current) return;
    const canvas = await html2canvas(printableAreaRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 0, 0, 297, (canvas.height * 297) / canvas.width);
    pdf.save('Community_Institutions.pdf');
  };

  const handleExportExcel = () => {
    if (!communityInstitutions.length) return;
    const dataToExport = communityInstitutions.map(c => ({
      'CI_ID': c.ci_id,
      'Name': c.Name, // ✅ Corrected from c.name
      'Type': c.Type_of_CI,
      'Region': c.Region,
      'District': c.District,
      'Operational_Area': c.Operational_area,
      'Community': c.Community,
      'Main_Language': c.Main_language,
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = { Sheets: { 'CIs': worksheet }, SheetNames: ['CIs'] };
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'Community_Institutions.xlsx');
  };

  const handlePrint = () => {
    if (!printableAreaRef.current) return;
    const printContents = printableAreaRef.current.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };
  
  // Render Logic
  const renderContent = () => {
    if (loading && communityInstitutions.length === 0) {
      return <p className="text-center text-gray-500 text-xl mt-8">Loading community institutions...</p>;
    }
    if (error) {
      return <p className="text-center text-red-500 text-xl mt-8">Error: {error}</p>;
    }
    if (communityInstitutions.length === 0) {
      return (
        <div className="text-center py-12">
          <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No institutions found matching your criteria.</p>
        </div>
      );
    }
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CI ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CI Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CI Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Region</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">District</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Community</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {communityInstitutions.map((institution) => (
                <tr key={institution.ci_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{institution.ci_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{institution.Name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{institution.Type_of_CI}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{institution.Region}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{institution.District}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{institution.Community}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Community Institutions</h1>
          <p className="text-gray-600">Manage community institution records</p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportPDF} variant="outline" className='bg-black text-white hover:bg-red-600'>
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </Button>
          <Button onClick={handleExportExcel} variant="outline" className='bg-black text-white hover:bg-red-600'>
            <Download className="w-4 h-4 mr-2" /> Export Excel
          </Button>
          <Button onClick={handlePrint} variant="outline" className='bg-black text-white hover:bg-red-600'>
            <Printer className="w-4 h-4 mr-2" /> Print Report
          </Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by Institution Name"
              value={searchTerm}
              onChange={handleSearchChange}
              className="pl-10"
            />
          </div>
          <FilterDropdown label="Select Region" options={regionOptions} value={filters.region} onChange={(v) => handleFilterChange('region', v)} />
          <FilterDropdown label="Select District" options={districtOptions} value={filters.district} onChange={(v) => handleFilterChange('district', v)} />
          <FilterDropdown label="Select Community" options={communityOptions} value={filters.community} onChange={(v) => handleFilterChange('community', v)} />
        </div>
      </div>

      <div ref={printableAreaRef}>{renderContent()}</div>

      {/* Pagination Controls */}
      <div className="flex justify-center items-center space-x-4 pt-4">
        <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
          <ChevronLeft className="w-4 h-4 mr-1" /> Prev
        </Button>
        {/* ✅ Use totalPages from the store for accurate page count */}
        <span>Page {currentPage} of {totalPages || 1}</span>
        <Button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
};

export default CommunityInstitutions;