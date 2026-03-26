import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Printer, Download, Filter as FilterIcon, QrCode, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import PrintableBeneficiaryContent from './PrintableBeneficiaryContent';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { fetchBeneficiaries, generateQRCodes, resetState as resetBeneficiariesState } from '../store/slices/beneficiariesSlice';
import { RootState, AppDispatch } from '../store/store';
import { QRCodeGenerationModal } from '../components/Common/QRCodeModal';
import { AsyncStatusModal } from '../components/Common/AsyncStatusModal';
import { fetchCommunities, fetchDistricts, fetchRegions } from '@/store/slices/locationSlice';

// Interface for actual API response data
interface BeneficiaryApiData {
  beneficiary_id: string;
  name: string;
  sex?: string;
  Age?: number;
  Region: string;
  District: string;
  community: string;
  phone_number?: string;
  email_address?: string;
  Gh_Card_Number?: string;
  Land_holding?: string;
  type_of_farmer?: string;
  household_id?: string;
  agric: string;
  nutrition: string;
  ci_id?: string;
  qr_code_path?: string | null;
  created_at: string;
  updated_at: string;
}


const BeneficiariesData: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const {
    filteredBeneficiaries = [],
    loading,
    status,
    message,
    error,
    totalCount,
    page = 1
  } = useSelector((state: RootState) => state.beneficiaries);
  const { regions = [], districts =[], operational_areas = [], communities =[], loading: locationsLoading, error: locationsError } = useSelector((state: RootState) => state.locations)

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [filters, setFilters] = useState({ sex: '', region: '', district: '', community: '' , agric:'', nutrition: ''});
  const [currentPage, setCurrentPage] = useState(1);
  const [mode, setMode] = useState<'paginated' | 'all'>('paginated');
  const [isExporting, setIsExporting] = useState(false);
  const printableAreaRef = useRef<HTMLDivElement>(null);

  const itemsPerPage = 20;

  

useEffect(() => {
  const timeout = setTimeout(() => {
    if (searchTerm !== debouncedSearch) {
      setDebouncedSearch(searchTerm);
    }
  }, 1000);
  return () => clearTimeout(timeout);
}, [searchTerm, debouncedSearch]);

// 2. Track filters + debouncedSearch for mode
useEffect(() => {
  const hasFilters = Object.values(filters).some(f => f !== '');
  const hasSearch = debouncedSearch.trim() !== '';
  setMode(hasFilters || hasSearch ? 'all' : 'paginated');
}, [filters, debouncedSearch]);

// 3. Only fetch when debouncedSearch updates (not raw searchTerm)
useEffect(() => {
  dispatch(fetchBeneficiaries({
    filters: {
      ...filters,
      searchTerm: debouncedSearch,
      page: currentPage,
      limit: itemsPerPage,
    },
  }));
      if (!communities.length) dispatch(fetchCommunities());
      if (!regions.length) dispatch(fetchRegions());
      if (!districts.length) dispatch(fetchDistricts());
}, [dispatch, filters, debouncedSearch, currentPage, mode, communities.length, regions.length, districts.length]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    
    setCurrentPage(1);
    setMode('all'); // Reset to all mode on filter change
  };

 //console.log(filters)
 const userString = localStorage.getItem('user');
  const user = JSON.parse(userString && userString !== "undefined" ? userString : '{}');


  const sexOptions = ['Male', 'Female'];
  const regionOptions = regions.map(r => typeof r === 'string' ? r : (r as { region: string }).region).filter(Boolean); // regions are strings
  const districtOptions = districts.map(d => typeof d === 'string' ? d : (d as { district: string }).district).filter(Boolean);
  const communityOptions = communities.map(c => typeof c === 'string' ? c : (c as { community: string }).community).filter(Boolean);
  const yesNoOptions = ['yes', 'no']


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

    pdf.save('beneficiaries.pdf');
  };

  const handleFilterWithModeChange = (key: string, value: string) => {
  setFilters(prev => {
    const newFilters = { ...prev, [key]: value };
    const anyFilterSelected = Object.values(newFilters).some(v => v !== '');
    setMode(anyFilterSelected || searchTerm.trim() !== '' ? 'all' : 'paginated');
    return newFilters;
  });
  setCurrentPage(1);
};

  const handleExportExcel = async () => {
    if (!filteredBeneficiaries.length) return;

    setIsExporting(true);
    try {
      // If there are filters or search terms, fetch all data without pagination
      let dataToExport = filteredBeneficiaries;
      
      // Check if we have filters or search terms
      const hasFilters = Object.values(filters).some(f => f !== '');
      const hasSearch = searchTerm.trim() !== '';
      
      if (hasFilters || hasSearch) {
        // Fetch all filtered data without pagination
        const response = await dispatch(fetchBeneficiaries({
          filters: {
            ...filters,
            searchTerm: searchTerm,
            page: 1,
            limit: 10000, // Large limit to get all data
          },
        })).unwrap();
        
        if (response && response.data && response.data.beneficiaries) {
          dataToExport = response.data.beneficiaries as BeneficiaryApiData[];
        }
      }

      const excelData = dataToExport.map((b: BeneficiaryApiData) => ({
        'Beneficiary ID': b.beneficiary_id || '',
        'Name': b.name || '',
        'Sex': b.sex || '',
        'Age': b.Age || '',
        'Region': b.Region || '',
        'District': b.District || '',
        'Community': b.community || '',
        'Agric': b.agric || '',
        'Nutrition': b.nutrition || '',
        'Phone Number': b.phone_number || '',
        'Email': b.email_address || '',
        'GH Card Number': b.Gh_Card_Number || '',
        'Land Holding': b.Land_holding || '',
        'Type of Farmer': b.type_of_farmer || '',
        'Household ID': b.household_id || '',
        'CI ID': b.ci_id || '',
        'QR Code Path': b.qr_code_path || '',
        'Created At': b.created_at || '',
        'Updated At': b.updated_at || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelData);
      const workbook = { Sheets: { 'Beneficiaries': worksheet }, SheetNames: ['Beneficiaries'] };
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'beneficiaries_list.xlsx');
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('Error exporting Excel file. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerateQRCodes = () => {
    dispatch(generateQRCodes());
  };
  return (
    <div className="space-y-6 p-6">
      {status === 'in-progress' && (
        <AsyncStatusModal
          title="Loading Beneficiaries"
          status="loading"
          message="Please wait while we load beneficiaries."
          error={error}
          successContent={<p>✅ Loaded successfully</p>}
          onClose={() => dispatch(resetBeneficiariesState())}
        />
      )}

      {currentPage === 1 && <QRCodeGenerationModal />}

      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Beneficiaries Data</h1>
          <p className="text-gray-600">Generate and print</p>
        </div>
        <div className="flex space-x-4">
       {(user.role === 'admin' || user.role === 'manager') && (
  <Button
    onClick={() => dispatch(generateQRCodes())}
    className="bg-red-500 text-white hover:bg-red-600"
  >
    <QrCode className="w-4 h-4 mr-2" /> Generate QR Codes
  </Button>
)}
          <Button onClick={handleExportPDF} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </Button>
          <Button onClick={handleExportExcel} variant="outline" disabled={isExporting}>
            <Download className="w-4 h-4 mr-2" /> {isExporting ? 'Exporting...' : 'Export Excel'}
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
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
         <Input
          type="text"
          placeholder="Search by name or ID"
          value={searchTerm}
          onChange={e => {
            const value = e.target.value;
            setSearchTerm(value);
            setCurrentPage(1);

            if (value.trim() !== '') {
              setMode('all');
            } else {
              // Check if filters are all empty
              const anyFilterSelected = Object.values(filters).some(v => v !== '');
              setMode(anyFilterSelected ? 'all' : 'paginated');
            }
          }}
        />
          <FilterDropdown
          label="Select Sex"
          options={sexOptions}
          value={filters.sex}
          onChange={v => handleFilterWithModeChange('sex', v)}
        />
        <FilterDropdown
          label="Select Region"
          options={regionOptions}
          value={filters.region}
          onChange={v => handleFilterWithModeChange('region', v)}
        />
        <FilterDropdown
          label="Select District"
          options={districtOptions}
          value={filters.district}
          onChange={v => handleFilterWithModeChange('district', v)}
        />
        <FilterDropdown
          label="Select Community"
          options={communityOptions}
          value={filters.community}
          onChange={v => handleFilterWithModeChange('community', v)}
        />
           <FilterDropdown
          label="Agric Only"
          options={yesNoOptions}
          value={filters.agric}
          onChange={v => handleFilterWithModeChange('agric', v)}
        />
        <FilterDropdown
          label="Nutrition Only"
          options={yesNoOptions}
          value={filters.nutrition}
          onChange={v => handleFilterWithModeChange('nutrition', v)}
        />
        </div>
      </div>

      <div ref={printableAreaRef}>
        <PrintableBeneficiaryContent
          beneficiaries={filteredBeneficiaries}
          totalParticipantsInFilteredSet={filteredBeneficiaries.length}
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
        <span>Page {currentPage} of {Math.max(1, Math.ceil(totalCount / itemsPerPage))}</span>
        <Button disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
          Next <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {filteredBeneficiaries.length === 0 && (
        <div className="text-center py-12">
            <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No Beneficiaries found matching your criteria</p>
          </div>
      )}
    </div>
  );
};

export default BeneficiariesData;


// import React, { useMemo } from 'react';
// import { Printer, Download, Filter as FilterIcon, QrCode, ChevronLeft, ChevronRight, Home } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import FilterDropdown from '../components/Common/FilterDropdown';
// import PrintableBeneficiaryContent from './PrintableBeneficiaryContent';
// import { useBeneficiaries } from '@/hooks/useBeneficiaries';
// import jsPDF from 'jspdf';
// import html2canvas from 'html2canvas';
// import * as XLSX from 'xlsx';
// import { saveAs } from 'file-saver';

// // UPDATED: More robust helper function for rendering off-screen content
// const renderForExport = async (content: React.ReactElement) => {
//     const tempDiv = document.createElement('div');
//     // Style the container to be measurable but invisible
//     tempDiv.style.position = 'fixed';
//     tempDiv.style.top = '0';
//     tempDiv.style.left = '0';
//     tempDiv.style.width = '297mm'; // A4 landscape width to give it a defined size
//     tempDiv.style.height = 'auto';
//     tempDiv.style.zIndex = '-1'; // Place it behind all other content
//     tempDiv.style.visibility = 'hidden'; // Hide it from view

//     document.body.appendChild(tempDiv);

//     const { createRoot } = await import('react-dom/client');
//     const root = createRoot(tempDiv);
//     root.render(content);

//     // Give React time to render the content
//     await new Promise(resolve => setTimeout(resolve, 500));

//     return {
//         element: tempDiv,
//         cleanup: () => {
//             root.unmount();
//             document.body.removeChild(tempDiv);
//         },
//     };
// };


// const BeneficiariesData: React.FC = () => {
//     const {
//         beneficiaries,
//         status,
//         error,
//         totalCount,
//         totalPages,
//         isExporting,
//         user,
//         locations,
//         filters,
//         searchTerm,
//         currentPage,
//         setCurrentPage,
//         handleFilterChange,
//         handleSearchChange,
//         handleGenerateQRCodes,
//         fetchAllFilteredData,
//         setIsExporting,
//     } = useBeneficiaries();

//     const filterConfigs = useMemo(() => [
//         { key: 'sex', label: 'Select Sex', options: ['Male', 'Female'] },
//         { key: 'region', label: 'Select Region', options: locations.regions.map((r: any) => typeof r === 'string' ? r : r.name) },
//         { key: 'district', label: 'Select District', options: locations.districts.map((d: any) => typeof d === 'string' ? d : d.name) },
//         { key: 'community', label: 'Select Community', options: locations.communities.map((c: any) => typeof c === 'string' ? c : c.name) },
//         { key: 'agric', label: 'Agric Only', options: ['yes', 'no'] },
//         { key: 'nutrition', label: 'Nutrition Only', options: ['yes', 'no'] },
//     ], [locations]);

//     // UPDATED: handleExport function with better error checking
// const handleExport = async (type: 'pdf' | 'excel' | 'print') => {
//         setIsExporting(true);
//         try {
//             const allData = await fetchAllFilteredData();
//             if (allData.length === 0) {
//                 alert('No data found for the selected criteria.');
//                 return;
//             }

//             if (type === 'excel') {
//                 // ... Excel logic remains the same
//             } else { // Handles PDF and Print
//                 const printableContent = (
//                     <PrintableBeneficiaryContent
//                         beneficiaries={allData} totalCount={totalCount}
//                         totalParticipantsInFilteredSet={allData.length} filters={filters}
//                         loading={false} error={null}
//                     />
//                 );
//                 const { element, cleanup } = await renderForExport(printableContent);

//                 if (type === 'pdf') {
//                     // Add more options to html2canvas for stability
//                     const canvas = await html2canvas(element, {
//                         scale: 2,
//                         logging: true, // IMPORTANT: This will show debug info in the console
//                         useCORS: true, // In case any images are from other origins
//                         scrollY: -window.scrollY, // Correctly handle page scroll
//                     });

//                     if (canvas.width === 0 || canvas.height === 0) {
//                         throw new Error("Failed to create a valid canvas. The content may be empty or not rendered correctly.");
//                     }
                    
//                     const imgData = canvas.toDataURL('image/png');
//                     const pdf = new jsPDF('l', 'mm', 'a4');
//                     // ... PDF generation logic ...
//                     pdf.save('beneficiaries.pdf');
//                 } else if (type === 'print') {
//                     // ... Print logic remains the same
//                 }
//                 cleanup();
//             }
//         } catch (err: any) {
//             console.error(`Failed to export as ${type}:`, err);
//             alert(`Failed to export as ${type}: ${err.message}`);
//         } finally {
//             setIsExporting(false);
//         }
//     };


//     return (
//         <div className="space-y-6 p-6">
//             <div className="flex justify-between items-center print:hidden">
//                 <div>
//                     <h1 className="text-2xl font-bold">Beneficiaries Data</h1>
//                     <p className="text-gray-600">Filter, export, and print beneficiary records.</p>
//                 </div>
//                 <div className="flex space-x-4">
//                     {(user.role === 'admin' || user.role === 'manager') && (
//                         <Button onClick={handleGenerateQRCodes} className="bg-red-500 hover:bg-red-600">
//                             <QrCode className="w-4 h-4 mr-2" /> Generate QR Codes
//                         </Button>
//                     )}
//                     <Button onClick={() => handleExport('pdf')} variant="outline" disabled={isExporting}>
//                         <Download className="w-4 h-4 mr-2" /> {isExporting ? 'Exporting...' : 'Export PDF'}
//                     </Button>
//                     <Button onClick={() => handleExport('excel')} variant="outline" disabled={isExporting}>
//                         <Download className="w-4 h-4 mr-2" /> {isExporting ? 'Exporting...' : 'Export Excel'}
//                     </Button>
//                     <Button onClick={() => handleExport('print')} variant="outline" disabled={isExporting}>
//                         <Printer className="w-4 h-4 mr-2" /> {isExporting ? 'Printing...' : 'Print Report'}
//                     </Button>
//                 </div>
//             </div>

//             <div className="bg-white p-6 rounded-lg shadow-sm border print:hidden">
//                 <div className="flex items-center mb-4">
//                     <FilterIcon className="w-5 h-5 mr-2 text-gray-600" />
//                     <h2 className="text-lg font-semibold">Filters</h2>
//                 </div>
//                 <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
//                     <Input
//                         type="text"
//                         placeholder="Search by name or ID..."
//                         value={searchTerm}
//                         onChange={handleSearchChange}
//                         className="lg:col-span-1"
//                     />
//                     {filterConfigs.map(({ key, label, options }) => (
//                         <FilterDropdown
//                             key={key}
//                             label={label}
//                             options={options}
//                             value={filters[key as keyof typeof filters]}
//                             onChange={(v) => handleFilterChange(key, v)}
//                         />
//                     ))}
//                 </div>
//             </div>

//             <div>
//                 <PrintableBeneficiaryContent
//                     beneficiaries={beneficiaries}
//                     totalCount={totalCount}
//                     totalParticipantsInFilteredSet={beneficiaries.length}
//                     filters={filters}
//                     loading={status === 'loading'}
//                     error={error}
//                 />
//             </div>
            
//             <div className="flex justify-center items-center space-x-4 pt-4">
//                 <Button disabled={currentPage === 1 || isExporting} onClick={() => setCurrentPage(p => p - 1)} variant="outline">
//                     <ChevronLeft className="w-4 h-4 mr-1" /> Prev
//                 </Button>
//                 <span>Page {currentPage} of {Math.max(1, totalPages)}</span>
//                 <Button disabled={currentPage >= totalPages || totalPages === 0 || isExporting} onClick={() => setCurrentPage(p => p + 1)} variant="outline">
//                     Next <ChevronRight className="w-4 h-4 ml-1" />
//                 </Button>
//             </div>
//         </div>
//     );
// };

// export default BeneficiariesData;

