
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  QrCode, Search, Filter, Download, Printer,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import FilterDropdown from '../components/Common/FilterDropdown';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import {
  fetchBeneficiaries,
  resetState as resetBeneficiariesState
} from '../store/slices/beneficiariesSlice';
import type { Beneficiary } from '../store/slices/beneficiariesSlice';
import { fetchCommunityInstitutions } from '../store/slices/communityInstitutionsSlice';
import { AsyncStatusModal } from '@/components/Common/AsyncStatusModal';
import careLogo from '../assets/images/care.png';
import GovLogo from '../assets/images/GOG.png';
import AAFordLogo from '../assets/images/AAFORD.png';
import IFADLogo from '../assets/images/IFAD.jpg';

const PrintQRCards: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();

  const {
    filteredBeneficiaries = [],
    loading,
    status,
    error,
    totalPages, // ✅ Get totalPages from the store
  } = useSelector((state: RootState) => state.beneficiaries);

  const { regions = [], districts = [], communities = [] } = useSelector((state: RootState) => state.locations);
  const { communityInstitutions = [] } = useSelector((state: RootState) => state.communityInstitutions);

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({ sex: '', region: '', district: '', community: '', ci_id: '' });
  const [ciSort, setCiSort] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const printableAreaRef = useRef<HTMLDivElement>(null);
  const itemsPerPage = 20;

  const regionOptions = regions.map(r => typeof r === 'string' ? r : r);
  const districtOptions = districts.map(d => typeof d === 'string' ? d : d);
  const communityOptions = communities.map(c => typeof c === 'string' ? c : c);
  const ciSortOptions = ['CI ID (A-Z)', 'CI ID (Z-A)'];
  const ciIdOptions = Array.from(
    new Set(
      communityInstitutions
        .map((ci) => ci.ci_id)
        .filter((id): id is string => Boolean(id))
    )
  ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));

  const sortOrder = ciSort === 'CI ID (Z-A)' ? 'DESC' : ciSort === 'CI ID (A-Z)' ? 'ASC' : '';
  const sortParams = sortOrder ? { sortBy: 'ci_id', sortOrder } : {};

  const [selectedById, setSelectedById] = useState<Record<string, Beneficiary>>({});
  const selectedCount = Object.keys(selectedById).length;
  const hasSelection = selectedCount > 0;
  const [exporting, setExporting] = useState(false);

  // Debounce search term
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchTerm !== debouncedSearch) {
        setDebouncedSearch(searchTerm);
      }
    }, 1000);
    return () => clearTimeout(timeout);
  }, [searchTerm, debouncedSearch]);

  // Main data fetching effect
  useEffect(() => {
    dispatch(
      fetchBeneficiaries({
        filters: {
          ...filters,
          searchTerm: debouncedSearch,
          page: currentPage,
          limit: itemsPerPage,
          ...sortParams,
        },
      })
    );
  }, [dispatch, filters, debouncedSearch, currentPage, sortOrder]);

  useEffect(() => {
    if (!communityInstitutions.length) {
      dispatch(fetchCommunityInstitutions({ filters: { page: 1, limit: 10000 } }));
    }
  }, [dispatch, communityInstitutions.length]);

  const handleFilterChange = (key: string, value: string): void => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to page 1 on any filter change
  };

  useEffect(() => {
    setSelectedById({});
  }, [filters, debouncedSearch, currentPage, sortOrder]);

  const compareCiId = (a?: string, b?: string) => {
    const left = (a || '').toString();
    const right = (b || '').toString();
    return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
  };

  const displayBeneficiaries = useMemo(() => {
    if (!sortOrder) return filteredBeneficiaries;
    const sorted = [...filteredBeneficiaries].sort((a, b) => compareCiId(a.ci_id, b.ci_id));
    return sortOrder === 'DESC' ? sorted.reverse() : sorted;
  }, [filteredBeneficiaries, sortOrder]);

  const handlePrint = () => {
    // Temporarily hide non-printable elements and trigger print
    const printStyles = document.createElement('style');
    printStyles.textContent = `
      @media print {
        body * {
          visibility: hidden;
        }
        #printable-area, #printable-area * {
          visibility: visible;
        }
        #printable-area {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
          padding: 0 !important;
          margin: 0 !important;
        }
        .page-break {
          page-break-after: always;
          break-after: page;
        }
        @page {
          size: A4 portrait;
          margin: 5mm;
        }
        /* Make QR cards larger and better centered */
        #printable-area > div {
          width: 100% !important;
          height: 287mm !important;
          max-width: 100% !important;
          margin: 0 !important;
          padding: 10mm !important;
          box-sizing: border-box !important;
        }
        #printable-area .border {
          width: 48% !important;
          height: 48% !important;
          margin: 1% !important;
          padding: 8mm !important;
          font-size: 14px !important;
        }
        #printable-area img[alt="QR Code"] {
          width: 80px !important;
          height: 80px !important;
        }
        #printable-area h2 {
          font-size: 16px !important;
          margin-bottom: 4px !important;
        }
        #printable-area h3 {
          font-size: 14px !important;
          margin-bottom: 2px !important;
        }
        #printable-area p {
          font-size: 12px !important;
          margin: 1px 0 !important;
        }
        #printable-area .flex-row img {
          width: 35px !important;
          height: auto !important;
        }
      }
    `;
    document.head.appendChild(printStyles);
    
    // Add ID to printable area for targeting
    if (printableAreaRef.current) {
      printableAreaRef.current.id = 'printable-area';
    }
    
    window.print();
    
    // Clean up
    document.head.removeChild(printStyles);
    if (printableAreaRef.current) {
      printableAreaRef.current.id = '';
    }
  };

  const handleExportPDF = async () => {
    if (!printableAreaRef.current) return;
    try {
      setExporting(true);
      await new Promise(requestAnimationFrame);
      const canvas = await html2canvas(printableAreaRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('portrait', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 297;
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
      pdf.save(`${new Date().toISOString().split('T')[0]}-QrCode-beneficiaries.pdf`);
    } finally {
      setExporting(false);
    }
  };

  const chunkBeneficiaries = (list: Beneficiary[]) => {
    const chunks: Beneficiary[][] = [];
    for (let i = 0; i < list.length; i += 4) {
      chunks.push(list.slice(i, i + 4));
    }
    return chunks;
  };

  const chunkedBeneficiaries = chunkBeneficiaries(displayBeneficiaries);

  const isSelected = (id: string) => Boolean(selectedById[id]);
  const selectedOnPageCount = displayBeneficiaries.filter((b) => isSelected(b.beneficiary_id)).length;
  const allOnPageSelected = displayBeneficiaries.length > 0 && selectedOnPageCount === displayBeneficiaries.length;

  const toggleSelection = (beneficiary: Beneficiary) => {
    setSelectedById((prev) => {
      const next = { ...prev };
      if (next[beneficiary.beneficiary_id]) {
        delete next[beneficiary.beneficiary_id];
      } else {
        next[beneficiary.beneficiary_id] = beneficiary;
      }
      return next;
    });
  };

  const toggleSelectPage = () => {
    setSelectedById((prev) => {
      const next = { ...prev };
      if (allOnPageSelected) {
        displayBeneficiaries.forEach((b) => {
          delete next[b.beneficiary_id];
        });
      } else {
        displayBeneficiaries.forEach((b) => {
          next[b.beneficiary_id] = b;
        });
      }
      return next;
    });
  };

  const clearSelection = () => setSelectedById({});

  return (
    <div className="space-y-6 px-6 py-4">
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

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Print QR Code Cards</h1>
          <p className="text-gray-600">Generate and print beneficiary QR code cards</p>
        </div>
        <div className="flex space-x-4">
          <Button onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-2" />
            {hasSelection ? `Print Selected (${selectedCount})` : 'Print'}
          </Button>
          <Button onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" />
            {hasSelection ? `Export Selected (${selectedCount})` : 'Export'}
          </Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Search & Filter</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by ID, Name, or CI ID"
              value={searchTerm}
              onChange={e => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="pl-10"
            />
          </div>
          <FilterDropdown
            label="Select Region"
            options={regionOptions}
            value={filters.region}
            onChange={v => handleFilterChange('region', v)}
          />
          <FilterDropdown
            label="Select District"
            options={districtOptions}
            value={filters.district}
            onChange={v => handleFilterChange('district', v)}
          />
          <FilterDropdown
            label="Select Community"
            options={communityOptions}
            value={filters.community}
            onChange={v => handleFilterChange('community', v)}
          />
          <FilterDropdown
            label="Select CI ID"
            options={ciIdOptions}
            value={filters.ci_id}
            onChange={v => handleFilterChange('ci_id', v)}
          />
          <FilterDropdown
            label="Sort by CI ID"
            options={ciSortOptions}
            value={ciSort}
            onChange={v => {
              setCiSort(v);
              setCurrentPage(1);
            }}
            placeholder="Sort by CI ID"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-600">Selected: {selectedCount}</span>
          <Button variant="outline" size="sm" onClick={toggleSelectPage}>
            {allOnPageSelected ? 'Unselect page' : `Select page (${displayBeneficiaries.length})`}
          </Button>
          <Button variant="outline" size="sm" onClick={clearSelection} disabled={!hasSelection}>
            Clear selection
          </Button>
          <span className="text-xs text-gray-500">Selection applies to the current page. Print/Export uses your selection when any are checked.</span>
        </div>
      </div>
      <div className="w-full flex flex-col items-center">
        {/* QR Cards Grid */}
        <div
          ref={printableAreaRef}
          className="block print:block print:p-8 print:w-[210mm] print:h-[297mm] print:grid print:grid-cols-2 print:grid-rows-2 print:gap-4 print:break-after-page"
        >{chunkedBeneficiaries.map((group, i) => (
          <div
            key={i}
            className="w-[210mm] h-[297mm] grid grid-cols-2 grid-rows-2 gap-4 p-4 page-break print:block"
          >
        {group.map((b) => (
  <div
    key={b.beneficiary_id}
    className={[
      'relative border border-gray-300 p-4 rounded-lg flex flex-col items-center justify-center h-full',
      exporting && hasSelection && !isSelected(b.beneficiary_id) ? 'hidden' : '',
      hasSelection && !isSelected(b.beneficiary_id) ? 'print:hidden' : '',
    ].join(' ')}
  >
    <label className="absolute top-2 left-2 inline-flex items-center gap-2 text-xs text-gray-600 print:hidden">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
        checked={isSelected(b.beneficiary_id)}
        onChange={() => toggleSelection(b)}
      />
      Select
    </label>
    <img src={`http://localhost:8081${b.qr_code_path}`} alt="QR Code" className="w-[120px] mb-2" />
    <h2 className="text-lg font-bold">{b.beneficiary_id}</h2>
    <hr className="w-full border-gray-200 my-1" />
    <h3 className="text-base">{b.name}</h3>
    <p className="text-sm">CI ID: {b.ci_id || '—'}</p>
    <p className="text-sm">Gender: {b.sex}</p>
    <p className="text-sm">{b.District} | {b.community}</p>

    {/* Horizontal layout for logos */}
    <div className="flex flex-row items-center justify-center space-x-3 mt-3">
      <img src={careLogo} alt="Logo" className="w-[50px]" />
      <img src={GovLogo} alt="Logo" className="w-[60px]" />
      <img src={AAFordLogo} alt="Logo" className="w-[60px]" />
      <img src={IFADLogo} alt="Logo" className="w-[50px]" />
    </div>
  </div>
))}
          </div>
        ))}
        </div>

        {/* Pagination Controls */}
        <div className="flex justify-center items-center space-x-4 pt-6 print:hidden">
          <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
          </Button>
          <span>Page {currentPage} of {totalPages || 1}</span>
          <Button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            variant="outline"
          >
            Next <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
      {filteredBeneficiaries.length === 0 && !loading && (
        <div className="text-center py-12">
          <QrCode className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No beneficiaries found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default PrintQRCards;
