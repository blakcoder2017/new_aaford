
// import React, { useState, useEffect, useRef } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { Home, Search, Filter, Eye, Edit, Printer, Download, ChevronLeft, ChevronRight } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import FilterDropdown from '../components/Common/FilterDropdown';
// import { RootState, AppDispatch } from '../store/store';
// import { fetchHouseholds, resetState as resetHouseholdsState } from '../store/slices/householdsSlice';
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';
// import { AsyncStatusModal } from '../components/Common/AsyncStatusModal';
// import HouseholdContent from './HouseholdContent'


// const Households = () => {
//   const dispatch = useDispatch<AppDispatch>();
//   const { filteredHouseholds=[], loading, error , status, message, page = 1, totalCount} = useSelector((state: RootState) => state.households);
 
// const [debouncedSearch, setDebouncedSearch] = useState('');
// const [searchTerm, setSearchTerm] = useState('');
// const [currentPage, setCurrentPage] = useState(1);
// const [mode, setMode] = useState<'paginated' | 'all'>('paginated');
// const printableAreaRef = useRef<HTMLDivElement>(null);
// const [filters, setFilters] = useState({vc: ''});
// const itemsPerPage = 20;
// const vcOptions = ['Rice','Soybean', 'Maize','Groundnuts'];



// useEffect(() => {
//   const timeout = setTimeout(() => {
//     if (searchTerm !== debouncedSearch) {
//       setDebouncedSearch(searchTerm);
//     }
//   }, 1000);
//   return () => clearTimeout(timeout);
// }, [searchTerm, debouncedSearch]);

// useEffect(() => {
//   const hasFilters = Object.values(filters).some(f => f !== '');
//   const hasSearch = debouncedSearch.trim() !== '';
//   setMode(hasFilters || hasSearch ? 'all' : 'paginated');
// }, [debouncedSearch, filters]);

// useEffect(() => {
//   dispatch(fetchHouseholds({
//     filters: {
//       ...filters,
//       searchTerm: debouncedSearch,
//       page: currentPage,
//       limit: itemsPerPage,
//     },
//     mode,
//   }));
// }, [dispatch, filters, debouncedSearch, currentPage, mode]);

//   const handleFilterChange = (key: string, value: string) => {
//     setFilters(prev => ({ ...prev, [key]: value }));
//     setCurrentPage(1);
//     setMode('all'); // Reset to all mode on filter change
//   };

//     const handleFilterWithModeChange = (key: string, value: string) => {
//   setFilters(prev => {
//     const newFilters = { ...prev, [key]: value };
//     const anyFilterSelected = Object.values(newFilters).some(v => v !== '');
//     setMode(anyFilterSelected || searchTerm.trim() !== '' ? 'all' : 'paginated');
//     return newFilters;
//   });
//   setCurrentPage(1);
// };


// const handleExportPDF = async () => {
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

//     pdf.save('households.pdf');
//   };


//   const handlePrint = () => {
//     if (!printableAreaRef.current) return;
//     const printContents = printableAreaRef.current.innerHTML;
//     const originalContents = document.body.innerHTML;
//     document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
//     window.print();
//     document.body.innerHTML = originalContents;
//     window.location.reload();
//   };

//     const handleExportExcel = () => {
//       if (!filteredHouseholds.length) return;
  
//       const dataToExport = filteredHouseholds.map(h => ({
//         "household_id": h.household_id,
//         "Name_of_Household_head": h.Name_of_Household_head,
//         "Sex": h.Sex,
//         "Household_size": h.Household_size,
//         "Value_chain": h.vc
//       }));
  
//       const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//       const workbook = { Sheets: { 'Beneficiaries': worksheet }, SheetNames: ['Beneficiaries'] };
//       const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
//       saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'household_list.xlsx');
//     };


//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Households</h1>
//           <p className="text-gray-600">Manage household records and data</p>
//         </div>
//         <Button onClick={handleExportPDF} variant="outline">
//             <Download className="w-4 h-4 mr-2" /> Export PDF
//           </Button>
//           <Button onClick={handleExportExcel} variant="outline">
//             <Download className="w-4 h-4 mr-2" /> Export Excel
//           </Button>
//           <Button onClick={handlePrint} variant="outline">
//             <Printer className="w-4 h-4 mr-2" /> Print Report
//           </Button>
//       </div>

//       {/* Search and Filters */}
//       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//         <div className="flex items-center mb-4">
//           <Filter className="w-5 h-5 mr-2 text-gray-600" />
//           <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
//         </div>
        
//         <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//           <div>
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <Input
//                 placeholder="Search by Household ID or Head Name"
//                 value={searchTerm}
//                 onChange={e => {
//                   const value = e.target.value;
//                   setSearchTerm(value);
//                   setCurrentPage(1);

//                   if (value.trim() !== '') {
//                     setMode('all');
//                   } else {
//                     // Check if filters are all empty
//                     const anyFilterSelected = Object.values(filters).some(v => v !== '');
//                     setMode(anyFilterSelected ? 'all' : 'paginated');
//                   }
//                 }}
//                 className="pl-10"
//               />
//             </div>
//           </div>
//             <FilterDropdown
//             label="Value Chain"
//             options={vcOptions}
//             value={filters.vc}
//             onChange={v => handleFilterWithModeChange('vc', v)}
//           />
//         </div>
       
//       </div>

//       {/* Households Table */}
//     <div ref={printableAreaRef}>
//       <HouseholdContent
//         households={filteredHouseholds}
//         filters={filters}
//         loading={loading}
//         error={error}
//         totalCount={totalCount}
//       />
//   </div>
//           <div className="flex justify-center items-center space-x-4 pt-4">
//               <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
//                 <ChevronLeft className="w-4 h-4 mr-1" /> Prev
//               </Button>
//               <span>Page {currentPage} of {Math.max(1, Math.ceil(totalCount / itemsPerPage))}</span>
//               <Button disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
//                 Next <ChevronRight className="w-4 h-4 ml-1" />
//               </Button>
//             </div>
//       {filteredHouseholds.length === 0 && (
//         <div className="text-center py-12">
//           <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
//           <p className="text-gray-500">No households found matching your criteria</p>
//         </div>
//       )}
  
//     </div>
//   );
// };

// export default Households;
import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Home, Search, Filter, Download, ChevronLeft, ChevronRight, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import { RootState, AppDispatch } from '../store/store';
import { fetchHouseholds } from '../store/slices/householdsSlice';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import HouseholdContent from './HouseholdContent';

const Households = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { filteredHouseholds = [], loading, error, totalPages } = useSelector((state: RootState) => state.households);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({ vc: '' });

  const printableAreaRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 20;
  const vcOptions = ['Rice', 'Soybean', 'Maize', 'Groundnuts'];

  // Debounce search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 1000);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  // Main data fetching effect
  useEffect(() => {
    dispatch(fetchHouseholds({
      filters: {
        ...filters,
        searchTerm: debouncedSearch,
        page: currentPage,
        limit: itemsPerPage,
      },
    }));
  }, [dispatch, filters, debouncedSearch, currentPage]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to page 1 on any filter change
  };
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search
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
    pdf.save('households.pdf');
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

  const handleExportExcel = () => {
    if (!filteredHouseholds.length) return;
    const dataToExport = filteredHouseholds.map(h => ({
      "household_id": h.household_id,
      "Name_of_Household_head": h.Name_of_Household_head,
      "Sex": h.Sex,
      "Household_size": h.Household_size,
      "Value_chain": h.vc
    }));
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = { Sheets: { 'Households': worksheet }, SheetNames: ['Households'] };
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'household_list.xlsx');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Households</h1>
          <p className="text-gray-600">Manage household records and data</p>
        </div>
        <div className="flex space-x-2">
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

      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by Household ID or Head Name"
                value={searchTerm}
                onChange={handleSearchChange}
                className="pl-10"
              />
            </div>
          <FilterDropdown
            label="Value Chain"
            options={vcOptions}
            value={filters.vc}
            onChange={v => handleFilterChange('vc', v)}
          />
        </div>
      </div>

      {/* Households Table */}
      <div ref={printableAreaRef}>
        <HouseholdContent
          households={filteredHouseholds}
          loading={loading}
          error={error}
        />
      </div>
      
      {/* Pagination Controls */}
      <div className="flex justify-center items-center space-x-4 pt-4">
        <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
          <ChevronLeft className="w-4 h-4 mr-1" /> Prev
        </Button>
        <span>Page {currentPage} of {totalPages || 1}</span>
        <Button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {filteredHouseholds.length === 0 && !loading && (
        <div className="text-center py-12">
          <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No households found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Households;