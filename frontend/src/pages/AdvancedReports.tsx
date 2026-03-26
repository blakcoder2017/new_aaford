import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import {
  fetchFilterOptions,
  fetchCIMembers,
  fetchHouseholdMembers,
  fetchVCMembers,
  fetchGeographicStats,
  clearCIMembers,
  clearHouseholdMembers,
  clearVCMembers,
  clearGeographicStats,
  setSelectedGroupBy,
  Member
} from '../store/slices/advancedReportsSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import SearchableSelect, { SearchableSelectOption } from '../components/Common/SearchableSelect';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Users,
  Home,
  Leaf,
  BarChart3,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Building,
  MapPin,
  Phone,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { api } from '../services/api';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const AdvancedReports: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    // Filter Options
    filterOptions,
    filterOptionsLoading,
    filterOptionsError,
    
    // CI Members
    ciMembers,
    ciInfo,
    ciMembersLoading,
    ciMembersError,
    ciMembersPagination,
    
    // Household Members
    householdMembers,
    householdInfo,
    householdMembersLoading,
    householdMembersError,
    householdMembersPagination,
    
    // VC Members
    vcMembers,
    vcMembersLoading,
    vcMembersError,
    vcMembersPagination,
    selectedVC,
    
    // Geographic Statistics
    geographicStats,
    statsLoading,
    statsError,
    selectedGroupBy
  } = useSelector((state: RootState) => state.advancedReports);

  // Local state
  const [activeTab, setActiveTab] = useState('ci-members');
  const [selectedCI, setSelectedCI] = useState('');
  const [selectedHousehold, setSelectedHousehold] = useState('');
  const [selectedVCInput, setSelectedVCInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statsFilters, setStatsFilters] = useState({
    region: '',
    district: '',
    community: '',
    sex: ''
  });

  // CI Reports specific state
  const [selectedCIs, setSelectedCIs] = useState<string[]>([]);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [includeMembers, setIncludeMembers] = useState(false);
  const [includeStatistics, setIncludeStatistics] = useState(false);
  const [ciReportFilters, setCIReportFilters] = useState({
    region: 'all',
    type: 'all'
  });
  const [ciReportData, setCIReportData] = useState<{
    summary: {
      total_cis: number;
      total_members: number;
      average_members_per_ci: number;
      regions_covered: string[];
    };
    statistics?: {
      gender_balance: {
        total_male: number;
        total_female: number;
        overall_male_percentage: number;
      };
      program_effectiveness: {
        total_both_programs: number;
        total_agric_only: number;
        total_nutrition_only: number;
        total_neither_program: number;
      };
    };
    comparison?: {
      member_count_comparison: Array<{
        name: string;
        member_count: number;
      }>;
    };
    cis: Array<{
      ci_id: string;
      name: string;
      type: string;
      member_count: number;
      male_count: number;
      female_count: number;
      average_age: number;
      program_participation: {
        both_programs: number;
        agric_only: number;
        nutrition_only: number;
      };
    }>;
  } | null>(null);
  const [ciReportLoading, setCiReportLoading] = useState(false);
  const [ciReportError, setCiReportError] = useState<string | null>(null);

  // Load filter options on component mount
  useEffect(() => {
    dispatch(fetchFilterOptions());
  }, [dispatch]);

  // Helper functions to transform data for SearchableSelect
  const getCIOptions = (): SearchableSelectOption[] => {
    if (!filterOptions?.community_institutions) return [];
    return filterOptions.community_institutions.map(ci => ({
      value: ci.ci_id,
      label: ci.Name,
      subtitle: `${ci.Type_of_CI} - ${ci.Community}, ${ci.District}`
    }));
  };

  const getHouseholdOptions = (): SearchableSelectOption[] => {
    if (!filterOptions?.households) return [];
    return filterOptions.households.map(household => ({
      value: household.household_id,
      label: household.Name_of_Household_head,
      subtitle: `ID: ${household.household_id}${household.vc ? ` • VC: ${household.vc}` : ''}`
    }));
  };

  const getVCOptions = (): SearchableSelectOption[] => {
    if (!filterOptions?.value_chains) return [];
    return filterOptions.value_chains.map(vc => ({
      value: vc,
      label: vc
    }));
  };

  const getGeographicOptions = (type: 'regions' | 'districts' | 'communities'): SearchableSelectOption[] => {
    if (!filterOptions?.geographic_options?.[type]) return [];
    return filterOptions.geographic_options[type].map(location => ({
      value: location,
      label: location
    }));
  };

  // Handlers
  const handleSearchCIMembers = () => {
    if (!selectedCI) return;
    dispatch(fetchCIMembers({ ci_id: selectedCI, searchTerm }));
  };

  const handleSearchHouseholdMembers = () => {
    if (!selectedHousehold) return;
    dispatch(fetchHouseholdMembers({ household_id: selectedHousehold, searchTerm }));
  };

  const handleSearchVCMembers = () => {
    if (!selectedVCInput) return;
    dispatch(fetchVCMembers({ vc: selectedVCInput, searchTerm }));
  };

  const handleLoadGeographicStats = () => {
    dispatch(fetchGeographicStats({ 
      groupBy: selectedGroupBy, 
      filters: statsFilters 
    }));
  };

  const handleGroupByChange = (value: 'region' | 'district' | 'community') => {
    dispatch(setSelectedGroupBy(value));
  };

  const handleExportToExcel = (data: Record<string, unknown>[] | Member[], filename: string) => {
    if (!data.length) return;
    
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = { Sheets: { 'Data': worksheet }, SheetNames: ['Data'] };
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${filename}.xlsx`);
  };

  // CI Reports Handlers
  const handleGenerateCIReport = async () => {
    try {
      setCiReportLoading(true);
      setCiReportError(null);
      
      // Convert "all" values to empty strings for backend compatibility
      const backendFilters = {
        region: ciReportFilters.region === 'all' ? '' : ciReportFilters.region,
        type: ciReportFilters.type === 'all' ? '' : ciReportFilters.type
      };

      const response = await api.post('/advanced-reports/ci-report', {
        ciIds: selectedCIs,
        comparisonMode,
        includeMembers,
        includeStatistics,
        filters: backendFilters
      });

      if (response.data.status === 'success') {
        setCIReportData(response.data.data);
      } else {
        setCiReportError('Failed to generate report. Please try again.');
      }
    } catch (error) {
      console.error('Error generating CI report:', error);
      setCiReportError('Error generating report. Please check your selection and try again.');
    } finally {
      setCiReportLoading(false);
    }
  };

  const handleExportCIMembersPDF = () => {
    if (!ciReportData) return;
    // This function needs to be implemented based on the actual data structure
    console.log('Export CI Members PDF functionality to be implemented');
  };

  const handleExportCIMembersExcel = () => {
    if (!ciReportData) return;
    // This function needs to be implemented based on the actual data structure
    console.log('Export CI Members Excel functionality to be implemented');
  };

  const handleExportCIReportPDF = async () => {
    if (!ciReportData) return;
    
    try {
      // Create a temporary div to render the report content
      const reportContent = document.createElement('div');
      reportContent.innerHTML = `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 800px;">
          <h1 style="text-align: center; color: #1f2937; margin-bottom: 30px;">Community Institution Report</h1>
          
          <div style="margin-bottom: 30px;">
            <h2 style="color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Summary</h2>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                <strong>Total CIs:</strong> ${ciReportData.summary?.total_cis || 0}
              </div>
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                <strong>Total Members:</strong> ${ciReportData.summary?.total_members || 0}
              </div>
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                <strong>Avg Members/CI:</strong> ${ciReportData.summary?.average_members_per_ci || 0}
              </div>
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                <strong>Regions Covered:</strong> ${ciReportData.summary?.regions_covered?.length || 0}
              </div>
            </div>
          </div>

          ${ciReportData.statistics ? `
            <div style="margin-bottom: 30px;">
              <h2 style="color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Statistics</h2>
              
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 15px;">
                <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                  <h3 style="margin: 0 0 10px 0; color: #374151;">Gender Balance</h3>
                  <div style="margin-bottom: 5px;"><strong>Male:</strong> ${ciReportData.statistics?.gender_balance?.total_male || 0}</div>
                  <div style="margin-bottom: 5px;"><strong>Female:</strong> ${ciReportData.statistics?.gender_balance?.total_female || 0}</div>
                  <div><strong>Male %:</strong> ${ciReportData.statistics?.gender_balance?.overall_male_percentage || 0}%</div>
                </div>
                
                <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                  <h3 style="margin: 0 0 10px 0; color: #374151;">Program Participation</h3>
                  <div style="margin-bottom: 5px;"><strong>Both Programs:</strong> ${ciReportData.statistics?.program_effectiveness?.total_both_programs || 0}</div>
                  <div style="margin-bottom: 5px;"><strong>Agric Only:</strong> ${ciReportData.statistics?.program_effectiveness?.total_agric_only || 0}</div>
                  <div style="margin-bottom: 5px;"><strong>Nutrition Only:</strong> ${ciReportData.statistics?.program_effectiveness?.total_nutrition_only || 0}</div>
                  <div><strong>Neither:</strong> ${ciReportData.statistics?.program_effectiveness?.total_neither_program || 0}</div>
                </div>
              </div>
            </div>
          ` : ''}

          ${ciReportData.comparison ? `
            <div style="margin-bottom: 30px;">
              <h2 style="color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">Comparison Analysis</h2>
              <div style="background: #f9fafb; padding: 15px; border-radius: 8px;">
                <h3 style="margin: 0 0 10px 0; color: #374151;">Member Count Comparison</h3>
                ${ciReportData.comparison?.member_count_comparison?.map(ci => 
                  `<div style="margin-bottom: 5px;"><strong>${ci.name}:</strong> ${ci.member_count}</div>`
                ).join('') || '<p style="color: #6b7280;">No comparison data available</p>'}
              </div>
            </div>
          ` : ''}

          <div style="margin-bottom: 30px;">
            <h2 style="color: #374151; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px;">CI Details</h2>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
              <thead>
                <tr style="background: #f3f4f6;">
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">CI Name</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Type</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Members</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Male</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Female</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Avg Age</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Both Programs</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Agric Only</th>
                  <th style="border: 1px solid #d1d5db; padding: 8px; text-align: left;">Nutrition Only</th>
                </tr>
              </thead>
              <tbody>
                ${ciReportData.cis?.map(ci => `
                  <tr>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.name}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.type}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.member_count}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.male_count}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.female_count}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.average_age}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.program_participation?.both_programs || 0}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.program_participation?.agric_only || 0}</td>
                    <td style="border: 1px solid #d1d5db; padding: 8px;">${ci.program_participation?.nutrition_only || 0}</td>
                  </tr>
                `).join('') || '<tr><td colspan="9" style="text-align: center; padding: 20px; color: #6b7280;">No CI data available</td></tr>'}
              </tbody>
            </table>
          </div>

          <div style="text-align: center; margin-top: 30px; color: #6b7280; font-size: 12px;">
            Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}
          </div>
        </div>
      `;

      // Add the content to the document temporarily
      document.body.appendChild(reportContent);

      // Generate PDF
      const canvas = await html2canvas(reportContent, {
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        width: 800,
        height: reportContent.scrollHeight
      });

      // Remove the temporary element
      document.body.removeChild(reportContent);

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

      pdf.save('ci_report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const handleExportCIReportExcel = () => {
    if (!ciReportData) return;
    
    try {
      const workbook = XLSX.utils.book_new();
      
      // Summary Sheet
      const summaryData = [
        ['Community Institution Report Summary'],
        [''],
        ['Metric', 'Value'],
        ['Total CIs', (ciReportData.summary?.total_cis || 0).toString()],
        ['Total Members', (ciReportData.summary?.total_members || 0).toString()],
        ['Average Members per CI', (ciReportData.summary?.average_members_per_ci || 0).toString()],
        ['Regions Covered', (ciReportData.summary?.regions_covered?.length || 0).toString()],
        [''],
        ['Generated on', new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()]
      ];
      
      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      // Statistics Sheet (if available)
      if (ciReportData.statistics) {
        const statisticsData = [
          ['Statistics'],
          [''],
          ['Gender Balance'],
          ['Male', (ciReportData.statistics?.gender_balance?.total_male || 0).toString()],
          ['Female', (ciReportData.statistics?.gender_balance?.total_female || 0).toString()],
          ['Male Percentage', (ciReportData.statistics?.gender_balance?.overall_male_percentage || 0) + '%'],
          [''],
          ['Program Participation'],
          ['Both Programs', (ciReportData.statistics?.program_effectiveness?.total_both_programs || 0).toString()],
          ['Agric Only', (ciReportData.statistics?.program_effectiveness?.total_agric_only || 0).toString()],
          ['Nutrition Only', (ciReportData.statistics?.program_effectiveness?.total_nutrition_only || 0).toString()],
          ['Neither Program', (ciReportData.statistics?.program_effectiveness?.total_neither_program || 0).toString()]
        ];
        
        const statisticsSheet = XLSX.utils.aoa_to_sheet(statisticsData);
        XLSX.utils.book_append_sheet(workbook, statisticsSheet, 'Statistics');
      }

      // Comparison Sheet (if available)
      if (ciReportData.comparison && ciReportData.comparison.member_count_comparison) {
        const comparisonData = [
          ['Comparison Analysis'],
          [''],
          ['CI Name', 'Member Count']
        ];
        
        ciReportData.comparison.member_count_comparison.forEach(ci => {
          comparisonData.push([ci.name, ci.member_count.toString()]);
        });
        
        const comparisonSheet = XLSX.utils.aoa_to_sheet(comparisonData);
        XLSX.utils.book_append_sheet(workbook, comparisonSheet, 'Comparison');
      }

      // CI Details Sheet
      const ciDetailsData = [
        ['CI Details'],
        [''],
        ['CI Name', 'Type', 'Members', 'Male', 'Female', 'Avg Age', 'Both Programs', 'Agric Only', 'Nutrition Only']
      ];
      
      ciReportData.cis?.forEach(ci => {
        ciDetailsData.push([
          ci.name,
          ci.type,
          (ci.member_count || 0).toString(),
          (ci.male_count || 0).toString(),
          (ci.female_count || 0).toString(),
          (ci.average_age || 0).toString(),
          (ci.program_participation?.both_programs || 0).toString(),
          (ci.program_participation?.agric_only || 0).toString(),
          (ci.program_participation?.nutrition_only || 0).toString()
        ]);
      });
      
      const ciDetailsSheet = XLSX.utils.aoa_to_sheet(ciDetailsData);
      XLSX.utils.book_append_sheet(workbook, ciDetailsSheet, 'CI Details');

      // Export the workbook
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), 'ci_report.xlsx');
      
    } catch (error) {
      console.error('Error generating Excel:', error);
      alert('Error generating Excel file. Please try again.');
    }
  };

  const renderMembersTable = (
    members: Member[], 
    loading: boolean, 
    error: string | null,
    pagination: { total: number; page: number; limit: number; totalPages: number } | null,
    title: string
  ) => {
    if (loading) {
      return (
        <div className="flex items-center justify-center p-8">
          <RefreshCw className="w-6 h-6 animate-spin mr-2" />
          Loading members...
        </div>
      );
    }

    if (error) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      );
    }

    if (!members.length) {
      return (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No members found</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-gray-600">
            Showing {members.length} of {pagination?.total || 0} members
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExportToExcel(members, title.replace(/\s+/g, '_'))}
          >
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>

        <ScrollArea className="h-96">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Sex</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Value Chain</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>{member.beneficiary_id}</TableCell>
                  <TableCell>
                    <Badge variant={member.sex === 'Male' ? 'default' : 'secondary'}>
                      {member.sex}
                    </Badge>
                  </TableCell>
                  <TableCell>{member.Age}</TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{member.community}</div>
                      <div className="text-gray-500">{member.District}, {member.Region}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {member.phone_number && (
                      <div className="flex items-center text-sm">
                        <Phone className="w-3 h-3 mr-1" />
                        {member.phone_number}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm space-y-1">
                      {member.agric && <Badge variant="outline">Agric: {member.agric}</Badge>}
                      {member.nutrition && <Badge variant="outline">Nutrition: {member.nutrition}</Badge>}
                      {member.Household?.vc && <Badge variant="outline">HH: {member.Household.vc}</Badge>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </div>
    );
  };

  const renderStatsChart = () => {
    if (!geographicStats.length) return null;

    const chartData = geographicStats.map(stat => ({
      name: stat.location,
      total: stat.total_beneficiaries,
      male: stat.male_count,
      female: stat.female_count,
      agric: stat.agric_participants,
      nutrition: stat.nutrition_participants
    }));

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Total Beneficiaries by {selectedGroupBy}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Gender Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="male" fill="#3B82F6" name="Male" />
                <Bar dataKey="female" fill="#EF4444" name="Female" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Advanced Reports</h1>
        <p className="text-gray-600">Detailed member analysis and geographic statistics</p>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="ci-members" className="flex items-center gap-2">
            <Building className="w-4 h-4" />
            CI Members
          </TabsTrigger>
          <TabsTrigger value="ci-reports" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            CI Reports
          </TabsTrigger>
          <TabsTrigger value="household-members" className="flex items-center gap-2">
            <Home className="w-4 h-4" />
            Household Members
          </TabsTrigger>
          <TabsTrigger value="vc-members" className="flex items-center gap-2">
            <Leaf className="w-4 h-4" />
            Value Chain Members
          </TabsTrigger>
          <TabsTrigger value="geographic-stats" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Geographic Statistics
          </TabsTrigger>
        </TabsList>

        {/* CI Members Tab */}
        <TabsContent value="ci-members">
          <Card>
            <CardHeader>
              <CardTitle>Community Institution Members</CardTitle>
              <CardDescription>
                View all beneficiaries belonging to a specific Community Institution
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Select Community Institution</Label>
                  <SearchableSelect
                    options={getCIOptions()}
                    value={selectedCI}
                    onValueChange={setSelectedCI}
                    placeholder="Choose CI..."
                    searchPlaceholder="Search by CI name..."
                    emptyMessage="No Community Institution found."
                  />
                </div>
                <div>
                  <Label>Search Members</Label>
                  <Input
                    placeholder="Search by name, ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSearchCIMembers} disabled={!selectedCI}>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </div>

              {ciInfo && (
                <Alert>
                  <Building className="w-4 h-4" />
                  <AlertDescription>
                    <strong>{ciInfo.Name}</strong> ({ciInfo.Type_of_CI}) - {ciInfo.Community}, {ciInfo.District}, {ciInfo.Region}
                  </AlertDescription>
                </Alert>
              )}

              {ciMembers.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Members ({ciMembers.length})</h3>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={handleExportCIMembersPDF}>
                        <Download className="w-4 h-4 mr-2" />
                        Export PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleExportCIMembersExcel}>
                        <Download className="w-4 h-4 mr-2" />
                        Export Excel
                      </Button>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-gray-300">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border border-gray-300 px-4 py-2 text-left">ID</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Name</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Sex</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Age</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Region</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">District</th>
                          <th className="border border-gray-300 px-4 py-2 text-left">Community</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ciMembers.map((member) => (
                          <tr key={member.beneficiary_id} className="hover:bg-gray-50">
                            <td className="border border-gray-300 px-4 py-2">{member.beneficiary_id}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.name}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.sex}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.Age}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.Region}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.District}</td>
                            <td className="border border-gray-300 px-4 py-2">{member.community}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ci-reports">
          <Card>
            <CardHeader>
              <CardTitle>Community Institution Reports</CardTitle>
              <CardDescription>
                Generate comprehensive reports for Community Institutions with comparison capabilities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label>Select Community Institutions</Label>
                  <SearchableSelect
                    options={getCIOptions()}
                    value={selectedCIs.join(',')}
                    onValueChange={(value) => setSelectedCIs(value.split(',').filter(v => v))}
                    placeholder="Choose CIs..."
                    searchPlaceholder="Search by CI name..."
                    emptyMessage="No Community Institution found."
                  />
                </div>
                <div>
                  <Label>Region Filter</Label>
                  <Select onValueChange={value => setCIReportFilters(prev => ({ ...prev, region: value }))}>
                    <SelectTrigger><SelectValue placeholder="All Regions" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Regions</SelectItem>
                      {filterOptions?.geographic_options?.regions?.map(region => (
                        <SelectItem key={region} value={region}>{region}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>CI Type Filter</Label>
                  <Select onValueChange={value => setCIReportFilters(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger><SelectValue placeholder="All Types" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="FBO">FBO</SelectItem>
                      <SelectItem value="Cooperative">Cooperative</SelectItem>
                      <SelectItem value="Association">Association</SelectItem>
                      <SelectItem value="Group">Group</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="comparisonMode" 
                    checked={comparisonMode}
                    onCheckedChange={(checked) => setComparisonMode(checked as boolean)}
                  />
                  <Label htmlFor="comparisonMode">Enable Comparison Mode</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeMembers" 
                    checked={includeMembers}
                    onCheckedChange={(checked) => setIncludeMembers(checked as boolean)}
                  />
                  <Label htmlFor="includeMembers">Include Member Details</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="includeStatistics" 
                    checked={includeStatistics}
                    onCheckedChange={(checked) => setIncludeStatistics(checked as boolean)}
                  />
                  <Label htmlFor="includeStatistics">Include Statistics</Label>
                </div>
              </div>

              <div className="flex space-x-4">
                <Button onClick={handleGenerateCIReport} disabled={selectedCIs.length === 0 || ciReportLoading}>
                  {ciReportLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="w-4 h-4 mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={handleExportCIReportPDF} disabled={!ciReportData}>
                  <Download className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
                <Button variant="outline" onClick={handleExportCIReportExcel} disabled={!ciReportData}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Excel
                </Button>
              </div>

              {ciReportLoading && (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                  Generating report...
                </div>
              )}

              {ciReportError && (
                <Alert variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{ciReportError}</AlertDescription>
                </Alert>
              )}

              {ciReportData && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Summary</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Total CIs:</span>
                            <span className="font-semibold">{ciReportData.summary?.total_cis || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Total Members:</span>
                            <span className="font-semibold">{ciReportData.summary?.total_members || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Avg Members/CI:</span>
                            <span className="font-semibold">{ciReportData.summary?.average_members_per_ci || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Regions Covered:</span>
                            <span className="font-semibold">{ciReportData.summary?.regions_covered?.length || 0}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {ciReportData.statistics && (
                      <>
                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Gender Balance</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span>Male:</span>
                                <span className="font-semibold">{ciReportData.statistics?.gender_balance?.total_male || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Female:</span>
                                <span className="font-semibold">{ciReportData.statistics?.gender_balance?.total_female || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Male %:</span>
                                <span className="font-semibold">{ciReportData.statistics?.gender_balance?.overall_male_percentage || 0}%</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardHeader>
                            <CardTitle className="text-lg">Program Participation</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span>Both Programs:</span>
                                <span className="font-semibold">{ciReportData.statistics?.program_effectiveness?.total_both_programs || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Agric Only:</span>
                                <span className="font-semibold">{ciReportData.statistics?.program_effectiveness?.total_agric_only || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Nutrition Only:</span>
                                <span className="font-semibold">{ciReportData.statistics?.program_effectiveness?.total_nutrition_only || 0}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Neither:</span>
                                <span className="font-semibold">{ciReportData.statistics?.program_effectiveness?.total_neither_program || 0}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </>
                    )}
                  </div>

                  {comparisonMode && ciReportData.comparison && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Comparison Analysis</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <h4 className="font-semibold mb-2">Member Count Comparison</h4>
                            <div className="space-y-1">
                              {ciReportData.comparison?.member_count_comparison?.map((ci, index) => (
                                <div key={index} className="flex justify-between">
                                  <span>{ci.name}:</span>
                                  <span className="font-semibold">{ci.member_count}</span>
                                </div>
                              )) || <p className="text-gray-500">No comparison data available</p>}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  <Card>
                    <CardHeader>
                      <CardTitle>CI Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-gray-300">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="border border-gray-300 px-4 py-2 text-left">CI Name</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Type</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Members</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Male</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Female</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Avg Age</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Both Programs</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Agric Only</th>
                              <th className="border border-gray-300 px-4 py-2 text-left">Nutrition Only</th>
                            </tr>
                          </thead>
                          <tbody>
                            {ciReportData.cis?.map((ci) => (
                              <tr key={ci.ci_id} className="hover:bg-gray-50">
                                <td className="border border-gray-300 px-4 py-2">{ci.name}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.type}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.member_count}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.male_count}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.female_count}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.average_age}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.program_participation?.both_programs || 0}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.program_participation?.agric_only || 0}</td>
                                <td className="border border-gray-300 px-4 py-2">{ci.program_participation?.nutrition_only || 0}</td>
                              </tr>
                            )) || <tr><td colSpan={9} className="text-center py-4 text-gray-500">No CI data available</td></tr>}
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Household Members Tab */}
        <TabsContent value="household-members">
          <Card>
            <CardHeader>
              <CardTitle>Household Members</CardTitle>
              <CardDescription>
                View all beneficiaries belonging to a specific household
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Select Household</Label>
                  <SearchableSelect
                    options={getHouseholdOptions()}
                    value={selectedHousehold}
                    onValueChange={setSelectedHousehold}
                    placeholder="Choose household..."
                    searchPlaceholder="Search by household head name..."
                    emptyMessage="No household found."
                  />
                </div>
                <div>
                  <Label>Search Members</Label>
                  <Input
                    placeholder="Search by name, ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSearchHouseholdMembers} disabled={!selectedHousehold}>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </div>

              {householdInfo && (
                <Alert>
                  <Home className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Household Head:</strong> {householdInfo.Name_of_Household_head} | 
                    <strong> Size:</strong> {householdInfo.Household_size} | 
                    <strong> Value Chain:</strong> {householdInfo.vc || 'Not specified'}
                  </AlertDescription>
                </Alert>
              )}

              {renderMembersTable(
                householdMembers,
                householdMembersLoading,
                householdMembersError,
                householdMembersPagination,
                'Household_Members'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* VC Members Tab */}
        <TabsContent value="vc-members">
          <Card>
            <CardHeader>
              <CardTitle>Value Chain Members</CardTitle>
              <CardDescription>
                View all beneficiaries involved in a specific value chain
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>Select/Enter Value Chain</Label>
                  <SearchableSelect
                    options={getVCOptions()}
                    value={selectedVCInput}
                    onValueChange={setSelectedVCInput}
                    placeholder="Choose value chain..."
                    searchPlaceholder="Search by value chain name..."
                    emptyMessage="No value chain found."
                  />
                </div>
                <div>
                  <Label>Search Members</Label>
                  <Input
                    placeholder="Search by name, ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleSearchVCMembers} disabled={!selectedVCInput}>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </div>

              {selectedVC && (
                <Alert>
                  <Leaf className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Value Chain:</strong> {selectedVC}
                  </AlertDescription>
                </Alert>
              )}

              {renderMembersTable(
                vcMembers,
                vcMembersLoading,
                vcMembersError,
                vcMembersPagination,
                'VC_Members'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geographic Statistics Tab */}
        <TabsContent value="geographic-stats">
          <Card>
            <CardHeader>
              <CardTitle>Geographic Statistics</CardTitle>
              <CardDescription>
                Beneficiary statistics grouped by geographic location
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <Label>Group By</Label>
                  <SearchableSelect
                    options={[
                      { value: 'region', label: 'Region' },
                      { value: 'district', label: 'District' },
                      { value: 'community', label: 'Community' }
                    ]}
                    value={selectedGroupBy}
                    onValueChange={handleGroupByChange}
                    placeholder="Select grouping..."
                    searchPlaceholder="Search grouping options..."
                    emptyMessage="No grouping option found."
                  />
                </div>
                <div>
                  <Label>Region Filter</Label>
                  <SearchableSelect
                    options={[
                      { value: 'all', label: 'All regions' },
                      ...getGeographicOptions('regions')
                    ]}
                    value={statsFilters.region ? statsFilters.region : 'all'}
                    onValueChange={(value) => setStatsFilters(prev => ({ ...prev, region: value === 'all' ? '' : value }))}
                    placeholder="All regions"
                    searchPlaceholder="Search regions..."
                    emptyMessage="No region found."
                  />
                </div>
                <div>
                  <Label>District Filter</Label>
                  <SearchableSelect
                    options={[
                      { value: 'all', label: 'All districts' },
                      ...getGeographicOptions('districts')
                    ]}
                    value={statsFilters.district ? statsFilters.district : 'all'}
                    onValueChange={(value) => setStatsFilters(prev => ({ ...prev, district: value === 'all' ? '' : value }))}
                    placeholder="All districts"
                    searchPlaceholder="Search districts..."
                    emptyMessage="No district found."
                  />
                </div>
                <div>
                  <Label>Sex Filter</Label>
                  <SearchableSelect
                    options={[
                      { value: 'all', label: 'All' },
                      { value: 'Male', label: 'Male' },
                      { value: 'Female', label: 'Female' }
                    ]}
                    value={statsFilters.sex ? statsFilters.sex : 'all'}
                    onValueChange={(value) => setStatsFilters(prev => ({ ...prev, sex: value === 'all' ? '' : value }))}
                    placeholder="All"
                    searchPlaceholder="Search sex..."
                    emptyMessage="No option found."
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleLoadGeographicStats}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Generate Stats
                  </Button>
                </div>
              </div>

              {statsLoading && (
                <div className="flex items-center justify-center p-8">
                  <RefreshCw className="w-6 h-6 animate-spin mr-2" />
                  Loading statistics...
                </div>
              )}

              {statsError && (
                <Alert variant="destructive">
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{statsError}</AlertDescription>
                </Alert>
              )}

              {geographicStats.length > 0 && (
                <div className="space-y-6">
                  {renderStatsChart()}
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Statistics Table</CardTitle>
                      <div className="flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExportToExcel(geographicStats, 'Geographic_Statistics')}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Export Excel
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="h-96">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{selectedGroupBy.charAt(0).toUpperCase() + selectedGroupBy.slice(1)}</TableHead>
                              <TableHead>Total</TableHead>
                              <TableHead>Male</TableHead>
                              <TableHead>Female</TableHead>
                              <TableHead>Avg Age</TableHead>
                              <TableHead>Agric</TableHead>
                              <TableHead>Nutrition</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {geographicStats.map((stat, index) => (
                              <TableRow key={index}>
                                <TableCell className="font-medium">{stat.location}</TableCell>
                                <TableCell>{stat.total_beneficiaries}</TableCell>
                                <TableCell>{stat.male_count}</TableCell>
                                <TableCell>{stat.female_count}</TableCell>
                                <TableCell>{Number(stat.avg_age)?.toFixed(1) || '0.0'}</TableCell>
                                <TableCell>{stat.agric_participants}</TableCell>
                                <TableCell>{stat.nutrition_participants}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedReports; 