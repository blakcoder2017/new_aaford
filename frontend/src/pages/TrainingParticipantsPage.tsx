import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, Link } from 'react-router-dom';
import { Printer, Download, ArrowLeft, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import FilterDropdown from '../components/Common/FilterDropdown';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

import { fetchTrainingDetails } from '../store/slices/TrainingReportDashboardSlice';
import { fetchRegions, fetchCommunities, fetchDistricts, fetchModule } from '@/store/slices/locationSlice';
import { RootState, AppDispatch } from '../store/store';

const TrainingParticipantsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch: AppDispatch = useDispatch();
  const printableAreaRef = useRef<HTMLDivElement>(null);

  const { trainingDetails, loading, error } = useSelector(
    (state: RootState) => state.trainingReportDashboard
  );

  const { regions = [], districts = [], communities = [], training_module = [] } = useSelector(
    (state: RootState) => state.locations
  );

  const [filters, setFilters] = useState({
    gender: '',
    ageRange: [],
    region: '',
    district: '',
    community: '',
    trainingModule: '',
    searchTerm: ''
  });

  const [filteredAttendances, setFilteredAttendances] = useState<Attendance[]>([]);

  useEffect(() => {
    if (id) dispatch(fetchTrainingDetails(id));
    if (!regions.length) dispatch(fetchRegions());
    if (!districts.length) dispatch(fetchDistricts());
    if (!communities.length) dispatch(fetchCommunities());
    if (!training_module.length) dispatch(fetchModule());
  }, [dispatch, id, regions.length, districts.length, communities.length, training_module.length]);

  // Apply filters to attendance data
  useEffect(() => {
    if (!trainingDetails || Array.isArray(trainingDetails) || !trainingDetails.Attendances) {
      setFilteredAttendances([]);
      return;
    }

    const filtered = trainingDetails.Attendances.filter((attendance: Attendance) => {
      const beneficiary = attendance.Beneficiary;
      if (!beneficiary) return false;

      // Gender filter
      if (filters.gender && filters.gender !== 'All' && beneficiary.sex !== filters.gender) {
        return false;
      }

      // Age range filter
      if (filters.ageRange && filters.ageRange.length === 2) {
        const age = parseInt(beneficiary.Age?.toString() || '0') || 0;
        if (age < filters.ageRange[0] || age > filters.ageRange[1]) {
          return false;
        }
      }

      // Region filter
      if (filters.region && beneficiary.Region !== filters.region) {
        return false;
      }

      // District filter
      if (filters.district && beneficiary.District !== filters.district) {
        return false;
      }

      // Community filter
      if (filters.community && beneficiary.community !== filters.community) {
        return false;
      }

      // Search term filter
      if (filters.searchTerm) {
        const searchLower = filters.searchTerm.toLowerCase();
        const nameMatch = beneficiary.name?.toLowerCase().includes(searchLower);
        const idMatch = beneficiary.beneficiary_id?.toLowerCase().includes(searchLower);
        if (!nameMatch && !idMatch) {
          return false;
        }
      }

      return true;
    });

    setFilteredAttendances(filtered);
  }, [trainingDetails, filters]);

  const handlePrint = useCallback(() => {
    if (!printableAreaRef.current) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const contents = printableAreaRef.current.innerHTML;
    printWindow.document.write(`
      <html>
        <head>
          <title>Training Participants Report</title>
          <style>
            body { font-family: sans-serif; margin: 0; padding: 0; }
            @media print {
              .no-print { display: none !important; }
              table { border-collapse: collapse; width: 100%; }
              th, td { border: 1px solid #ccc; padding: 8px; font-size: 10pt; text-align: left; }
            }
          </style>
        </head>
        <body>${contents}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  }, []);

  const handleExportPDF = useCallback(async () => {
    if (!printableAreaRef.current) return;

    const canvas = await html2canvas(printableAreaRef.current, {
      scale: 2,
      useCORS: true,
      scrollX: 0,
      scrollY: -window.scrollY,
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

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    pdf.save(`training_${id}_participants.pdf`);
  }, [id]);

  const handleExportExcel = useCallback(() => {
    if (!trainingDetails || Array.isArray(trainingDetails) || !trainingDetails.Attendances?.length) {
      alert("No attendance data to export.");
      return;
    }

    const data = trainingDetails.Attendances.map((a: Attendance) => ({
      'Beneficiary ID': a.Beneficiary?.beneficiary_id,
      'Name': a.Beneficiary?.name,
      'Sex': a.Beneficiary?.sex,
      'Age': a.Beneficiary?.Age,
      'Attendance Status': a.attendance_status,
      'Household Head': a.Beneficiary?.Household?.Name_of_Household_head || '',
      'Community Institution': a.Beneficiary?.CommunityInstitution?.Name || '',
      'Phone Number': a.Beneficiary?.phone_number || '',
      'Email': a.Beneficiary?.email_address || '',
      'Region': a.Beneficiary?.Region || '',
      'District': a.Beneficiary?.District || '',
      'Community': a.Beneficiary?.community || '',
      'Farmer Type': a.Beneficiary?.type_of_farmer || '',
      'Attendance Date': a.created_at ? new Date(a.created_at).toLocaleDateString() : '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = { Sheets: { 'Attendance': worksheet }, SheetNames: ['Attendance'] };
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), `training_${id}_participants.xlsx`);
  }, [id, trainingDetails]);

  if (loading) return <div className="text-center p-6 text-xl text-gray-700">Loading...</div>;
  if (error) return <div className="text-center p-6 text-xl text-red-600">Error: {error}</div>;
  if (!trainingDetails || Array.isArray(trainingDetails)) {
    return <div className="text-center p-6 text-xl text-gray-500">Training not found.</div>;
  }

  // Define types for Attendance and Beneficiary
  interface Beneficiary {
    beneficiary_id?: string;
    name?: string;
    sex?: string;
    Age?: number;
    Household?: {
      Name_of_Household_head?: string;
    };
    CommunityInstitution?: {
      Name?: string;
    };
    phone_number?: string;
    email_address?: string;
    Region?: string;
    District?: string;
    community?: string;
    type_of_farmer?: string;
  }

  interface Attendance {
    attendance_id: string;
    Beneficiary?: Beneficiary;
    attendance_status?: string;
    created_at?: string;
  }

  const { module_name, training_topic, training_date, trainer_name, Region, District, Community, Attendances = [] } = trainingDetails;

  const regionOptions = regions.map(r => typeof r === 'string' ? r : r.region).filter(Boolean);
  const districtOptions = districts.map(d => typeof d === 'string' ? d : d.district).filter(Boolean);
  const communityOptions = communities.map(c => typeof c === 'string' ? c : c.community).filter(Boolean);

  const handleFilterChange = (key: string, value: string | number[]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center mb-6 no-print">
        <Link to="/training-reports/print" className="flex items-center text-blue-600 hover:underline">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back to Reports
        </Link>
        <div className="flex space-x-4">
          <Button onClick={handleExportPDF} variant="outline"><Download className="w-4 h-4 mr-2" />PDF</Button>
          <Button onClick={handleExportExcel} variant="outline"><Download className="w-4 h-4 mr-2" />Excel</Button>
          <Button onClick={handlePrint}><Printer className="w-4 h-4 mr-2" />Print</Button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filter Participants</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by name or ID..."
              value={filters.searchTerm}
              onChange={e => handleFilterChange('searchTerm', e.target.value)}
              className="pl-10"
            />
          </div>

          <FilterDropdown
            label="Gender"
            options={['All', 'Male', 'Female']}
            value={filters.gender}
            onChange={v => handleFilterChange('gender', v)}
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
                  newAgeRange[0] = parseInt(e.target.value) || 0;
                  handleFilterChange('ageRange', newAgeRange);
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
                  newAgeRange[1] = parseInt(e.target.value) || 0;
                  handleFilterChange('ageRange', newAgeRange);
                }}
                className="w-20"
              />
            </div>
          </div>

          <FilterDropdown
            label="Region"
            options={regionOptions}
            value={filters.region}
            onChange={v => handleFilterChange('region', v)}
          />

          <FilterDropdown
            label="District"
            options={districtOptions}
            value={filters.district}
            onChange={v => handleFilterChange('district', v)}
          />

          <FilterDropdown
            label="Community"
            options={communityOptions}
            value={filters.community}
            onChange={v => handleFilterChange('community', v)}
          />
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredAttendances.length} of {Attendances.length} participants
        </div>
      </div>

      <div ref={printableAreaRef} className="bg-white rounded-lg shadow-sm border p-6 print:shadow-none print:border-none">
        <div className="border-b pb-4 mb-4 text-center print:text-left">
          <h1 className="text-2xl font-bold">Training Session: {module_name} - {training_topic}</h1>
          <p>Date: {training_date}</p>
          <p>Trainer: {trainer_name}</p>
          <p>Location: {Region}, {District}, {Community}</p>
          <p className="mt-2">Report Generated: {new Date().toLocaleString()} (Tamale, Ghana)</p>
        </div>

        <h2 className="text-xl font-bold mb-4 text-center print:text-left">
          Participants List ({filteredAttendances.length})
        </h2>
        {filteredAttendances.length ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  {['Beneficiary ID', 'Name', 'Sex', 'Age', 'Attendance Status', 'Farmer Type', 'Attendance Date'].map(header => (
                    <th key={header} className="border px-4 py-2 text-left">{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAttendances.map((a: Attendance) => (
                  <tr key={a.attendance_id}>
                    <td className="border px-4 py-2">{a.Beneficiary?.beneficiary_id}</td>
                    <td className="border px-4 py-2">{a.Beneficiary?.name}</td>
                    <td className="border px-4 py-2">{a.Beneficiary?.sex}</td>
                    <td className="border px-4 py-2">{a.Beneficiary?.Age}</td>
                    <td className="border px-4 py-2">{a.attendance_status}</td>
                    <td className="border px-4 py-2">{a.Beneficiary?.type_of_farmer}</td>
                    <td className="border px-4 py-2">{a.created_at ? new Date(a.created_at).toLocaleDateString() : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center text-gray-500">No participant data available.</div>
        )}
      </div>
    </div>
  );
};

export default TrainingParticipantsPage;
