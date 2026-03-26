import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Printer, 
  Download, 
  Calendar, 
  Filter as FilterIcon,
  ChevronLeft, 
  ChevronRight, 
  Home,
  FileText,
  BarChart3,
  Search,
  RefreshCw,
  Eye,
  FileDown,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import FilterDropdown from '../components/Common/FilterDropdown';
import { Link } from 'react-router-dom';
import PrintableReportContent from './PrintableReportContent';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { fetchRegions, fetchCommunities, fetchDistricts, fetchOperationalAreas, fetchModule } from '@/store/slices/locationSlice';


import { fetchFilteredTrainingSessions } from '../store/slices/TrainingReportDashboardSlice'; // Adjust path

import { RootState, AppDispatch } from '../store/store'; // Import RootState and AppDispatch for type safety

const PrintReports: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();

  const { 
    filteredTrainings = [], 
    filteredTrainingsTotalCount = 0, 
    totalParticipantsInFilteredSet = 0, 
    loading = false, 
    error = null, 
    totalCount,
    page = 1,
  } = useSelector((state: RootState) => state.trainingReportDashboard); 
 const { regions = [], districts =[], communities =[], training_module = [], loading: locationsLoading, error: locationsError } = useSelector((state: RootState) => state.locations)



  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    region: '', // Keep region filter
    district: '',
    community: '',
    trainingModule: '',
    gender: '', // Add gender filter
    ageRange: [], // Add age range filter
  });

    const [currentPage, setCurrentPage] = useState(1);
    const [mode, setMode] = useState<'paginated' | 'all'>('paginated');
  
    const itemsPerPage = 20;
  

  const printableAreaRef = useRef<HTMLDivElement>(null);

  

useEffect(() => {
  const dispatchResult = dispatch(fetchFilteredTrainingSessions({
    filters: {
      ...filters,
      page: currentPage,
      limit: itemsPerPage
    }, // Pass your filters state as the 'filters' property
    mode: 'all'
  }));
    // dispatch(fetchRegions());
    // dispatch(fetchDistricts());
    // dispatch(fetchOperationalAreas());
    // dispatch(fetchCommunities());
    // dispatch(fetchModule());
       if (!communities.length) dispatch(fetchCommunities());
          if (!regions.length) dispatch(fetchRegions());
          if (!districts.length) dispatch(fetchDistricts());
          if (!training_module.length) dispatch(fetchModule())
}, [dispatch, filters, currentPage, communities.length, districts.length, regions.length, training_module.length]);

  const regionOptions = regions.map(r => typeof r === 'string' ? r : r.region).filter(Boolean);
  const districtOptions = districts.map(d => typeof d === 'string' ? d : d.district).filter(Boolean);
  const communityOptions = communities.map(c => typeof c === 'string' ? c : c.community).filter(Boolean);
  const trainingModuleOptions = training_module.map(m => typeof m === 'string' ? m : m.training_module).filter(Boolean);



  const handlePrint = () => {
    if (!printableAreaRef.current) return;

    const printContents = printableAreaRef.current.innerHTML;
    const originalContents = document.body.innerHTML;

    const printStyles = `
      <style>
        body > *:not(.print-container) { display: none !important; }
        .print-container {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          margin: 0; padding: 0; overflow: auto; background-color: white; color: black;
        }
        .print\\:hidden { display: none !important; }
        .print\\:shadow-none { box-shadow: none !important; }
        .print\\:border-none { border: none !important; }
        .print\\:text-left { text-align: left !important; }
        .print\\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; }
        .print\\:gap-4 { gap: 1rem !important; }
        .print\\:text-xl { font-size: 1.25rem !important; }
        .print\\:text-sm { font-size: 0.875rem !important; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background-color: #f0f0f0; }
      </style>
    `;

    document.body.innerHTML = printStyles + `<div class="print-container">${printContents}</div>`;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload(); 
  };

    const handleFilterWithModeChange = (key: string, value: string) => {
  setFilters(prev => {
    const newFilters = { ...prev, [key]: value };
    const anyFilterSelected = Object.values(newFilters).some(v => v !== '');
    setMode(anyFilterSelected ? 'all' : 'paginated');
    return newFilters;
  });
  setCurrentPage(1);
};


  const handleExportPDF = async () => {
    if (!printableAreaRef.current) return;

    const input = printableAreaRef.current;
    const canvas = await html2canvas(input, {
      scale: 2, useCORS: true, logging: true, scrollX: 0, scrollY: -window.scrollY
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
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
    pdf.save('training_report.pdf');
  };

  // Define the type for a training session
  interface TrainingSession {
    training_session_id: string;
    module_name: string;
    training_topic: string;
    training_date: string;
    Region: string;
    District: string;
    Community: string;
    trainer_name: string;
    trainer_contact: string;
    // Add other fields if needed
  }

  const handleExportExcel = () => {
    if (!filteredTrainings || filteredTrainings.length === 0) {
        alert("No training data to export.");
        return;
    }

    const dataToExport = (filteredTrainings as TrainingSession[]).map((training) => ({
        'Training ID': training.training_session_id,
        'Module Name': training.module_name,
        'Training Topic': training.training_topic,
        'Date': training.training_date,
        'Region': training.Region,
        'District': training.District,
        'Community': training.Community,
        'Trainer Name': training.trainer_name,
        'Trainer Contact': training.trainer_contact,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = { Sheets: { 'Training Report': worksheet }, SheetNames: ['Training Report'] };
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'training_report.xlsx');
  };

  let content;
  if (loading && filteredTrainings.length === 0) {
    content = <p className="text-center text-gray-500 text-xl mt-8">Loading filtered trainings...</p>;
  } else if (error) {
    content = <p className="text-center text-red-500 text-xl mt-8">Error loading filtered trainings: {error}</p>;
  } else if (filteredTrainings.length === 0) {
    content = <p className="text-center text-gray-500 text-xl mt-8">No training sessions match the current filters.</p>;
  } else {
    content = (
      <PrintableReportContent
        filteredTrainings={filteredTrainings}
        filteredTrainingsTotalCount={filteredTrainingsTotalCount}
        totalParticipantsInFilteredSet={totalParticipantsInFilteredSet}
        filters={filters}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Enhanced Header */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl animate-fadeInScale print:hidden">
          <CardContent className="p-8">
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h1 className="text-4xl font-bold">Training Reports</h1>
                  <div className="p-2 bg-white/20 rounded-lg">
                    <BarChart3 className="w-8 h-8" />
                  </div>
                </div>
                <p className="text-blue-100 text-lg">
                  Generate, analyze and export comprehensive training reports with advanced filtering
                </p>
                <div className="flex space-x-3 mt-4">
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <Eye className="w-4 h-4 mr-2" />
                    Interactive Preview
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <FileDown className="w-4 h-4 mr-2" />
                    Multi-format Export
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Smart Filtering
                  </Badge>
                </div>
              </div>
              
              <div className="flex space-x-4">
                <Button 
                  onClick={handleExportPDF} 
                  variant="secondary" 
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
                <Button 
                  onClick={handleExportExcel} 
                  variant="secondary"
                  className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Excel
                </Button>
                <Button 
                  onClick={handlePrint}
                  className="bg-white text-blue-600 hover:bg-gray-100"
                >
                  <Printer className="w-4 h-4 mr-2" />
                  Print Report
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Filters Section */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm print:hidden animate-slideInUp">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center space-x-3 text-2xl">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                <FilterIcon className="w-6 h-6 text-white" />
              </div>
              <span>Smart Filters</span>
              <div className="p-2 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg">
                <Search className="w-6 h-6 text-white" />
              </div>
            </CardTitle>
            <p className="text-gray-600">
              Apply intelligent filters to customize your training reports
            </p>
          </CardHeader>
          <CardContent>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <Label htmlFor="dateFrom">From Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={e => handleFilterWithModeChange('dateFrom', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="dateTo">To Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={e => handleFilterWithModeChange('dateTo', e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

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
            label="Training Module"
            options={trainingModuleOptions}
            value={filters.trainingModule}
            onChange={v => handleFilterWithModeChange('trainingModule', v)}
          />

          <FilterDropdown
            label="Gender"
            options={['All', 'Male', 'Female']}
            value={filters.gender}
            onChange={v => handleFilterWithModeChange('gender', v)}
          />

          <div>
            <Label htmlFor="ageRange">Age Range</Label>
            <div className="flex space-x-2">
              <Input
                id="ageFrom"
                type="number"
                placeholder="From"
                min="0"
                max="120"
                value={filters.ageRange[0] || ''}
                onChange={e => {
                  const newAgeRange = [...filters.ageRange];
                  newAgeRange[0] = e.target.value;
                  setFilters(prev => ({ ...prev, ageRange: newAgeRange }));
                }}
                className="w-20"
              />
              <span className="flex items-center text-gray-500">-</span>
              <Input
                id="ageTo"
                type="number"
                placeholder="To"
                min="0"
                max="120"
                value={filters.ageRange[1] || ''}
                onChange={e => {
                  const newAgeRange = [...filters.ageRange];
                  newAgeRange[1] = e.target.value;
                  setFilters(prev => ({ ...prev, ageRange: newAgeRange }));
                }}
                className="w-20"
              />
            </div>
          </div>
        </div>
          </CardContent>
        </Card>

        {/* Report Content */}
        <div ref={printableAreaRef}>
          {content}
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center space-x-4 pt-4">
          <Button disabled={currentPage === 1} onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} variant="outline">
            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
          </Button>
          <span>Page {currentPage} of {Math.max(1, Math.ceil(totalCount / itemsPerPage))}</span>
          <Button disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)} onClick={() => setCurrentPage(prev => prev + 1)} variant="outline">
            Next <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        
        {/* Empty State */}
        {filteredTrainings.length === 0 && (
          <div className="text-center py-12">
            <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No Trainings found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrintReports;