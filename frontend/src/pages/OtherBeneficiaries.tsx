// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import type { AppDispatch } from '../store/store';
// import { Building, Search, Filter, Printer, ChevronLeft, ChevronRight, Home, Download } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import FilterDropdown from '../components/Common/FilterDropdown';
// import { RootState } from '../store/store';
// import { QRCodeGenerationModal } from '../components/Common/QRCodeModal';
// import { fetchOtherBeneficiaries, resetOtherBeneficiariesState } from '@/store/slices/otherBeneficirieasSlice';
// import { AsyncStatusModal } from '../components/Common/AsyncStatusModal';
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';
// import { fetchCommunities,  } from '@/store/slices/locationSlice';

// const OtherBeneficiaries: React.FC = () => {
//     const dispatch = useDispatch<AppDispatch>();
//     const {
//         otherBeneficiaries = [],
//         loading,
//         error,
//         totalCount,
//         page = 1
//     } = useSelector((state: RootState) => state.otherBeneficiaries);
//     const { communities = [], fetched = {}, } = useSelector((state: RootState) => state.locations);
//     const [searchTerm, setSearchTerm] = useState('');
//     const [debouncedSearch, setDebouncedSearch] = useState('');
//     const [currentPage, setCurrentPage] = useState<number>(1);
//     const [mode, setMode] = useState<'paginated' | 'all'>('paginated'); // For fetch mode
//     const itemsPerPage = 20;
//       const [filters, setFilters] = useState({
//         community: '',
//       });
//     const printableAreaRef = useRef<HTMLDivElement>(null); 

//     const communityOptions = communities.map((c) => c);

//   useEffect(() => {
//     const timeout = setTimeout(() => {
//       if (searchTerm !== debouncedSearch) {
//         setDebouncedSearch(searchTerm);
//       }
//     }, 1000);
//     return () => clearTimeout(timeout);
//   }, [searchTerm, debouncedSearch]);

//   useEffect(() => {
//     const hasFilters = Object.values(filters).some(f => f !== '');
//     const hasSearch = debouncedSearch.trim() !== '';
//     setMode(hasFilters || hasSearch ? 'all' : 'paginated');
//   }, [filters, debouncedSearch]);
  
  
//        useEffect(() => {
//          dispatch(
//            fetchOtherBeneficiaries({
//              filters: {
//                ...filters,
//                searchTerm: debouncedSearch,
//                page: currentPage,
//                limit: itemsPerPage,
//              },
//              mode,
//            })
//          );
//          if (!communities.length) dispatch(fetchCommunities());
//        }, [dispatch, filters, debouncedSearch, currentPage, mode, itemsPerPage, communities.length]); 


//   const handleFilterWithModeChange = (key: string, value: string) => {
//   setFilters(prev => {
//     const newFilters = { ...prev, [key]: value };
//     const anyFilterSelected = Object.values(newFilters).some(v => v !== '');
//     setMode(anyFilterSelected || searchTerm.trim() !== '' ? 'all' : 'paginated');
//     return newFilters;
//   });
//   setCurrentPage(1);
// };

//   const handlePrint = () => {
//     if (!printableAreaRef.current) return;
//     const printContents = printableAreaRef.current.innerHTML;
//     const originalContents = document.body.innerHTML;
//     document.body.innerHTML = `<div class="print-container">${printContents}</div>`;
//     window.print();
//     document.body.innerHTML = originalContents;
//     window.location.reload();
//   };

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

//     pdf.save('other_Beneficiaries.pdf');
//   };


 

//   const handleExportExcel = () => {
//     if (!otherBeneficiaries.length) return;

//     const dataToExport = otherBeneficiaries.map(o => ({
//       'ID': o.participant_id,
//       'Name': o.name,
//       'Sex': o.sex,
//       'Community': o.community,
//       'Organization': o.organization,
//       'Position': o.position,
//       'Telephone':o.telephone,
//       'Email': o.email,
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(dataToExport);
//     const workbook = { Sheets: { 'CIs': worksheet }, SheetNames: ['CIs'] };
//     const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
//     saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'Community_Institution.xlsx');
//   };


//   let content;
//     if (loading && otherBeneficiaries.length === 0) {
//       content = <p className="text-center text-gray-500 text-xl mt-8">Loading other beneficiaries...</p>;
//     } else if (error) {
//       content = <p className="text-center text-red-500 text-xl mt-8">Error loading Beneficiaries: {error}</p>;
//     } else if (otherBeneficiaries.length === 0) {
//       content = (
//         <div className="text-center py-12">
//           <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
//           <p className="text-gray-500">No Beneficiaries found matching your criteria</p>
//         </div>
//       );
//     } else {
//       content = (
//         <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="w-full">
//               <thead className="bg-gray-50 border-b border-gray-200">
//                 <tr>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sex</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Community</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organization</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telephone</th>
//                   <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-gray-200">
//                 {otherBeneficiaries.map((p) => (
                
//                   <tr key={p.participant_id} className="hover:bg-gray-50">
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.sex}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.community}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.organization}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.position}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.telephone}</td>
//                     <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.email}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       );
//     }

//     return (
//            <div className="space-y-6 p-6">
 
   
//        <div className="flex justify-between items-center print:hidden">
//               <div>
//                 <h1 className="text-2xl font-bold text-gray-900">Other Beneficiaries</h1>
//                 <p className="text-gray-600">Manage Other Beneficiaries records</p>
//               </div>
//               <div className="flex space-x-4">
          
//                 <Button onClick={handleExportPDF} variant="outline" className='bg-black text-white hover:bg-red-600'>
//                   <Download className="w-4 h-4 mr-2" /> Export PDF
//                 </Button>
//                 <Button onClick={handleExportExcel} variant="outline" className='bg-black text-white hover:bg-red-600'>
//                   <Download className="w-4 h-4 mr-2" /> Export Excel
//                 </Button>
//                 <Button onClick={handlePrint} variant="outline" className='bg-black text-white hover:bg-red-600'>
//                   <Printer className="w-4 h-4 mr-2" /> Print Report
//                 </Button>
//               </div>
//             </div>

//       {/* Search and Filters Section */}
//       <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
//         <div className="flex items-center mb-4">
//           <Filter className="w-5 h-5 mr-2 text-gray-600" />
//           <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
//           <div>
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//               <Input
//                 placeholder="Search by name or organization"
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

//           <FilterDropdown
//             label="Community"
//             options={communityOptions}
//             value={filters.community}
//             onChange={v => handleFilterWithModeChange('community', v)}
//           />
//         </div>
//       </div>

//       {/* Institutions Table Content (will show loading, error, or data) */}
//       <div ref={printableAreaRef}>{content}</div>

//       {/* Pagination Controls */}
//       {totalCount > 0 && mode === 'paginated' && (
//         <div className="flex justify-center items-center space-x-4 pt-4 print:hidden">
//           <Button
//             disabled={currentPage === 1}
//             onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
//             variant="outline"
//           >
//             <ChevronLeft className="w-4 h-4 mr-1" /> Prev
//           </Button>
//           <span>
//             Page {currentPage} of {Math.max(1, Math.ceil(totalCount / itemsPerPage))}
//           </span>
//           <Button
//             disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)}
//             onClick={() => setCurrentPage((prev) => prev + 1)}
//             variant="outline"
//           >
//             Next <ChevronRight className="w-4 h-4 ml-1" />
//           </Button>
//         </div>
//       )}
//     </div>
//     );
// };

// export default OtherBeneficiaries;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import { Building, Search, Filter, Printer, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import { fetchOtherBeneficiaries, resetOtherBeneficiariesState } from '@/store/slices/otherBeneficirieasSlice';
import { fetchCommunities } from '@/store/slices/locationSlice';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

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

const OtherBeneficiaries: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const {
        otherBeneficiaries = [],
        loading,
        error,
        totalPages, // ✅ Get totalPages directly from the store
    } = useSelector((state: RootState) => state.otherBeneficiaries);

    const { communities = [] } = useSelector((state: RootState) => state.locations);

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 500);
    const [filters, setFilters] = useState({ community: '' });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;
    const printableAreaRef = useRef<HTMLDivElement>(null);

    const communityOptions = communities.map((c) => c);

    // Fetch location data once on mount
    useEffect(() => {
        if (!communities.length) dispatch(fetchCommunities());
    }, [dispatch, communities.length]);

    // Main data fetching effect
    useEffect(() => {
        dispatch(
            fetchOtherBeneficiaries({
                filters: {
                    ...filters,
                    searchTerm: debouncedSearch,
                    page: currentPage,
                    limit: itemsPerPage,
                },
            })
        );
    }, [dispatch, filters, debouncedSearch, currentPage, itemsPerPage]);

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
        const pdfWidth = 297;
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('other_beneficiaries.pdf');
    };

    const handleExportExcel = () => {
        if (!otherBeneficiaries.length) return;
        const dataToExport = otherBeneficiaries.map(o => ({
            'ID': o.participant_id,
            'Name': o.name,
            'Sex': o.sex,
            'Community': o.community,
            'Organization': o.organization,
            'Position': o.position,
            'Telephone': o.telephone,
            'Email': o.email,
        }));
        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = { Sheets: { 'Participants': worksheet }, SheetNames: ['Participants'] };
        const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'other_participants.xlsx');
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

    const renderContent = () => {
        if (loading && otherBeneficiaries.length === 0) {
            return <p className="text-center text-gray-500 text-xl mt-8">Loading participants...</p>;
        }
        if (error) {
            return <p className="text-center text-red-500 text-xl mt-8">Error: {error}</p>;
        }
        if (otherBeneficiaries.length === 0) {
            return (
                <div className="text-center py-12">
                    <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No participants found matching your criteria.</p>
                </div>
            );
        }
        return (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sex</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Community</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organization</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telephone</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {otherBeneficiaries.map((p) => (
                                <tr key={p.participant_id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.sex}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.community}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.organization || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.position}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.telephone}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{p.email}</td>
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
                    <h1 className="text-2xl font-bold text-gray-900">Other Participants</h1>
                    <p className="text-gray-600">Manage other participant records</p>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search by name or organization"
                            value={searchTerm}
                            onChange={handleSearchChange}
                            className="pl-10"
                        />
                    </div>
                    <FilterDropdown
                        label="Community"
                        options={communityOptions}
                        value={filters.community}
                        onChange={(v) => handleFilterChange('community', v)}
                    />
                </div>
            </div>

            <div ref={printableAreaRef}>{renderContent()}</div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-4 pt-4 print:hidden">
                    <Button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                        variant="outline"
                    >
                        <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                    </Button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <Button
                        disabled={currentPage >= totalPages}
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        variant="outline"
                    >
                        Next <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                </div>
            )}
        </div>
    );
};

export default OtherBeneficiaries;
