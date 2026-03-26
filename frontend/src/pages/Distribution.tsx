// import React, { useState, useEffect, useRef } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { Printer, Download, Filter as FilterIcon, QrCode, ChevronLeft, ChevronRight, Home } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import FilterDropdown from '../components/Common/FilterDropdown';
// import PrintableDistributionContent from './PrintableDistributionContent';
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';
// import { fetchDistribution, resetState as resetDistributionState } from '@/store/slices/distributionSlice';
// import { RootState, AppDispatch } from '../store/store';
// import { AsyncStatusModal } from '../components/Common/AsyncStatusModal';
// import { fetchCommunities, fetchDistricts, fetchRegions } from '@/store/slices/locationSlice';

// const Distribution: React.FC = () => {
//   const dispatch: AppDispatch = useDispatch();
//   const {
//     filteredDistribution = [],
//     loading,
//     status,
//     message,
//     error,
//     totalCount,
//     page = 1
//   } = useSelector((state: RootState) => state.distribution);
//   const { regions = [], districts =[], operational_areas = [], communities =[], loading: locationsLoading, error: locationsError } = useSelector((state: RootState) => state.locations)

//   const [searchTerm, setSearchTerm] = useState('');
//   const [debouncedSearch, setDebouncedSearch] = useState('');

//   const [filters, setFilters] = useState({ sex: '', region: '', district: '', community: '' , category:''});
//   const [currentPage, setCurrentPage] = useState(1);
//   const [mode, setMode] = useState<'paginated' | 'all'>('paginated');
//   const printableAreaRef = useRef<HTMLDivElement>(null);

//   const itemsPerPage = 20;

// useEffect(() => {
//   const timeout = setTimeout(() => {
//     if (searchTerm !== debouncedSearch) {
//       setDebouncedSearch(searchTerm);
//     }
//   }, 1000);
//   return () => clearTimeout(timeout);
// }, [searchTerm, debouncedSearch]);

// // 2. Track filters + debouncedSearch for mode
// useEffect(() => {
//   const hasFilters = Object.values(filters).some(f => f !== '');
//   const hasSearch = debouncedSearch.trim() !== '';
//   setMode(hasFilters || hasSearch ? 'all' : 'paginated');
// }, [filters, debouncedSearch]);

// // 3. Only fetch when debouncedSearch updates (not raw searchTerm)
// useEffect(() => {
//   dispatch(fetchDistribution({
//     filters: {
//       ...filters,
//       searchTerm: debouncedSearch,
//       page: currentPage,
//       limit: itemsPerPage,
//     },
//     mode,
//   }));
//       if (!communities.length) dispatch(fetchCommunities());
//       if (!regions.length) dispatch(fetchRegions());
//       if (!districts.length) dispatch(fetchDistricts());
// }, [dispatch, filters, debouncedSearch, currentPage, mode, communities.length, regions.length, districts.length]);



//   const handleFilterChange = (key: string, value: string) => {
//     setFilters(prev => ({ ...prev, [key]: value }));
    
//     setCurrentPage(1);
//     setMode('all'); // Reset to all mode on filter change
//   };

//  //console.log(filters)
//  const userString = localStorage.getItem('user');
//   const user = JSON.parse(userString && userString !== "undefined" ? userString : '{}');


//   const sexOptions = ['Male', 'Female'];
//   const regionOptions = regions.map(r => typeof r === 'string' ? r : r); // regions are strings
//   const districtOptions = districts.map(d => typeof d === 'string' ? d : d);
//   const communityOptions = communities.map(c => typeof c === 'string' ? c : c);
//   const catOptions = ['Agric', 'Nutrition']


//   const handlePrint = () => {
//     if (!printableAreaRef.current) return;
//     const printContents = printableAreaRef.current.innerHTML;
//     const originalContents = document.body.innerHTML;
//     document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
//     window.print();
//     document.body.innerHTML = originalContents;
//     window.location.reload();
//   };

//   const handleExportPDF = async () => {
//     if (!printableAreaRef.current) return;
//     const canvas = await html2canvas(printableAreaRef.current, { scale: 2 });
//     const imgData = canvas.toDataURL('image/png');
//     const pdf = new jsPDF('l', 'mm', 'a4');
//     const imgWidth = 297;
//     const pageHeight = 210;
//     const imgHeight = (canvas.height * imgWidth) / canvas.width;
//     let heightLeft = imgHeight;
//     let position = 0;

//     pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
//     heightLeft -= pageHeight;

//     while (heightLeft >= 0) {
//       position = heightLeft - imgHeight;
//       pdf.addPage();
//       pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
//       heightLeft -= pageHeight;
//     }

//     pdf.save('beneficiaries.pdf');
//   };

//   const handleFilterWithModeChange = (key: string, value: string) => {
//   setFilters(prev => {
//     const newFilters = { ...prev, [key]: value };
//     const anyFilterSelected = Object.values(newFilters).some(v => v !== '');
//     setMode(anyFilterSelected || searchTerm.trim() !== '' ? 'all' : 'paginated');
//     return newFilters;
//   });
//   setCurrentPage(1);
// };

//   const handleExportExcel = () => {
//     if (!filteredDistribution.length) return;

//     const dataToExport = filteredDistribution.map(b => ({
//       'Beneficiary ID': b.ben_id,
//       'Name': b.name,
//       'Sex': b.sex,
//       'Phone':b.phone_number,
//       'Region': b.region,
//       'District': b.district,
//       'Community': b.community,
//       'Items': b.items,
//       'Qty': b.qty,
//       'Module': b.module,
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//     const workbook = { Sheets: { 'Item_Distributions': worksheet }, SheetNames: ['Distribution_details'] };
//     const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
//     saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'Item_distributions.xlsx');
//   };

 
//   return (
//     <div className="space-y-6 p-6">


//       <div className="flex justify-between items-center print:hidden">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Distribution Data</h1>
//           <p className="text-gray-600">Generate and print</p>
//         </div>
//         <div className="flex space-x-4">
 
//           <Button onClick={handleExportPDF} variant="outline">
//             <Download className="w-4 h-4 mr-2" /> Export PDF
//           </Button>
//           <Button onClick={handleExportExcel} variant="outline">
//             <Download className="w-4 h-4 mr-2" /> Export Excel
//           </Button>
//           <Button onClick={handlePrint} variant="outline">
//             <Printer className="w-4 h-4 mr-2" /> Print Report
//           </Button>
//         </div>
//       </div>

//       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
//         <div className="flex items-center mb-4">
//           <FilterIcon className="w-5 h-5 mr-2 text-gray-600" />
//           <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
//         </div>
//         <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
//          <Input
//           type="text"
//           placeholder="Search by name or ID"
//           value={searchTerm}
//           onChange={e => {
//             const value = e.target.value;
//             setSearchTerm(value);
//             setCurrentPage(1);

//             if (value.trim() !== '') {
//               setMode('all');
//             } else {
//               // Check if filters are all empty
//               const anyFilterSelected = Object.values(filters).some(v => v !== '');
//               setMode(anyFilterSelected ? 'all' : 'paginated');
//             }
//           }}
//         />
//           <FilterDropdown
//           label="Select Sex"
//           options={sexOptions}
//           value={filters.sex}
//           onChange={v => handleFilterWithModeChange('sex', v)}
//         />
//         <FilterDropdown
//           label="Select Region"
//           options={regionOptions}
//           value={filters.region}
//           onChange={v => handleFilterWithModeChange('region', v)}
//         />
//         <FilterDropdown
//           label="Select District"
//           options={districtOptions}
//           value={filters.district}
//           onChange={v => handleFilterWithModeChange('district', v)}
//         />
//         <FilterDropdown
//           label="Select Community"
//           options={communityOptions}
//           value={filters.community}
//           onChange={v => handleFilterWithModeChange('community', v)}
//         />
//            <FilterDropdown
//           label="Module"
//           options={catOptions}
//           value={filters.category}
//           onChange={v => handleFilterWithModeChange('category', v)}
//         />
     
//         </div>
//       </div>

//       <div ref={printableAreaRef}>
//         <PrintableDistributionContent
//           distribution={filteredDistribution}
//           totalDistributionInFilteredSet={filteredDistribution.length}
//           loading={loading}
//           totalCount={totalCount}
//           filters={filters}
//           error={error}
//         />
//       </div>

//       <div className="flex justify-center items-center space-x-4 pt-4">
//         <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
//           <ChevronLeft className="w-4 h-4 mr-1" /> Prev
//         </Button>
//         <span>Page {currentPage} of {Math.max(1, Math.ceil(totalCount / itemsPerPage))}</span>
//         <Button disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
//           Next <ChevronRight className="w-4 h-4 ml-1" />
//         </Button>
//       </div>

//       {filteredDistribution.length === 0 && (
//         <div className="text-center py-12">
//             <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
//             <p className="text-gray-500">No Distributions found matching your criteria</p>
//           </div>
//       )}
//     </div>
//   );
// };

// export default Distribution;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Printer, Download, Filter as FilterIcon, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import PrintableDistributionContent from './PrintableDistributionContent';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { fetchDistribution } from '@/store/slices/distributionSlice';
import { RootState, AppDispatch } from '../store/store';
import { fetchCommunities, fetchDistricts, fetchRegions } from '@/store/slices/locationSlice';

// Debounce Hook
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};


const Distribution: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const {
    filteredDistribution = [],
    loading,
    error,
    totalCount,
    totalPages, // ✅ Get totalPages from the store
  } = useSelector((state: RootState) => state.distribution);
  
  const { regions = [], districts = [], communities = [] } = useSelector((state: RootState) => state.locations);

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 1000);
  const [filters, setFilters] = useState({ sex: '', region: '', district: '', community: '', category: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const printableAreaRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 20;

  // Fetch location data once on mount
  useEffect(() => {
    if (!regions.length) dispatch(fetchRegions());
    if (!districts.length) dispatch(fetchDistricts());
    if (!communities.length) dispatch(fetchCommunities());
  }, [dispatch, regions.length, districts.length, communities.length]);

  // Main data fetching effect
  useEffect(() => {
    dispatch(fetchDistribution({
      filters: {
        ...filters,
        searchTerm: debouncedSearch,
        page: currentPage,
        limit: itemsPerPage,
      },
    }));
  }, [dispatch, filters, debouncedSearch, currentPage, itemsPerPage]);

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to page 1 on any filter change
  }, []);
  
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search
  }, []);

  const sexOptions = ['Male', 'Female'];
  const regionOptions = regions.map(r => r);
  const districtOptions = districts.map(d => d);
  const communityOptions = communities.map(c => c);
  const catOptions = ['Agric', 'Nutrition'];

  const handlePrint = () => {
    if (!printableAreaRef.current) return;
    const printContents = printableAreaRef.current.innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const handleExportPDF = async () => {
    if (!printableAreaRef.current) return;
    const canvas = await html2canvas(printableAreaRef.current, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('l', 'mm', 'a4');
    const imgWidth = 297;
    const pageHeight = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    pdf.save('distribution_report.pdf');
  };

  const handleExportExcel = () => {
    if (!filteredDistribution.length) return;
    const dataToExport = filteredDistribution.map(b => ({
      'Beneficiary ID': b.ben_id,
      'Name': b.name,
      'Sex': b.sex,
      'Phone': b.phone_number,
      'Region': b.region,
      'District': b.district,
      'Community': b.community,
      'Items': b.items,
      'Qty': b.qty,
      'Module': b.module,
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = { Sheets: { 'Item_Distributions': worksheet }, SheetNames: ['Distribution_details'] };
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'Item_distributions.xlsx');
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Distribution Data</h1>
          <p className="text-gray-600">Generate and print distribution reports</p>
        </div>
        <div className="flex space-x-4">
          <Button onClick={handleExportPDF} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </Button>
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export Excel
          </Button>
          <Button onClick={handlePrint} variant="outline">
            <Printer className="w-4 h-4 mr-2" /> Print Report
          </Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
        <div className="flex items-center mb-4">
          <FilterIcon className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Input
            type="text"
            placeholder="Search by name or ID"
            value={searchTerm}
            onChange={handleSearchChange}
          />
          <FilterDropdown label="Select Sex" options={sexOptions} value={filters.sex} onChange={v => handleFilterChange('sex', v)} />
          <FilterDropdown label="Select Region" options={regionOptions} value={filters.region} onChange={v => handleFilterChange('region', v)} />
          <FilterDropdown label="Select District" options={districtOptions} value={filters.district} onChange={v => handleFilterChange('district', v)} />
          <FilterDropdown label="Select Community" options={communityOptions} value={filters.community} onChange={v => handleFilterChange('community', v)} />
          <FilterDropdown label="Module" options={catOptions} value={filters.category} onChange={v => handleFilterChange('category', v)} />
        </div>
      </div>

      <div ref={printableAreaRef}>
        <PrintableDistributionContent
          distribution={filteredDistribution}
          loading={loading}
          totalCount={totalCount}
          filters={filters}
          error={error}
        />
      </div>

      <div className="flex justify-center items-center space-x-4 pt-4">
        <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
          <ChevronLeft className="w-4 h-4 mr-1" /> Prev
        </Button>
        <span>Page {currentPage} of {totalPages || 1}</span>
        <Button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {filteredDistribution.length === 0 && !loading && (
        <div className="text-center py-12">
          <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No Distributions found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Distribution;