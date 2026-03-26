import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  BarChart3, 
  Users, 
  Calendar, 
  MapPin, 
  TrendingUp, 
  Filter,
  Download,
  Printer
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import FilterDropdown from '../components/Common/FilterDropdown';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { fetchFilteredTrainingSessions } from '../store/slices/TrainingReportDashboardSlice';
import { fetchRegions, fetchCommunities, fetchDistricts, fetchModule } from '@/store/slices/locationSlice';
import { RootState, AppDispatch } from '../store/store';

interface Beneficiary {
  beneficiary_id?: string;
  name?: string;
  sex?: string;
  Age?: number;
  Region?: string;
  District?: string;
  community?: string;
}

interface Attendance {
  attendance_id: string;
  Beneficiary?: Beneficiary;
  attendance_status?: string;
  created_at?: string;
}

interface TrainingSession {
  training_session_id: string;
  module_name: string;
  training_topic: string;
  training_date: string;
  Region: string;
  District: string;
  Community: string;
  trainer_name: string;
  Attendances?: Attendance[];
}

interface TrainingComparison {
  training1: TrainingSession;
  training2: TrainingSession;
  comparison: {
    totalParticipants: { training1: number; training2: number };
    genderDistribution: { training1: { male: number; female: number }; training2: { male: number; female: number } };
    ageDistribution: { training1: Record<string, number>; training2: Record<string, number> };
    regionalDistribution: { training1: Record<string, number>; training2: Record<string, number> };
    attendanceRate: { training1: number; training2: number };
  };
}

const TrainingComparison: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();
  const [selectedTrainings, setSelectedTrainings] = useState<string[]>([]);
  const [comparisonData, setComparisonData] = useState<TrainingComparison | null>(null);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    region: '',
    district: '',
    community: '',
    trainingModule: '',
    gender: '',
    ageRange: []
  });

  const { filteredTrainings = [], loading } = useSelector(
    (state: RootState) => state.trainingReportDashboard
  );

  const { regions = [], districts = [], communities = [], training_module = [] } = useSelector(
    (state: RootState) => state.locations
  );

  useEffect(() => {
    if (!regions.length) dispatch(fetchRegions());
    if (!districts.length) dispatch(fetchDistricts());
    if (!communities.length) dispatch(fetchCommunities());
    if (!training_module.length) dispatch(fetchModule());
  }, [dispatch, regions.length, districts.length, communities.length, training_module.length]);

  useEffect(() => {
    dispatch(fetchFilteredTrainingSessions({
      filters: { ...filters, mode: 'all' },
      mode: 'all'
    }));
  }, [dispatch, filters]);

  const handleFilterChange = (key: string, value: string | number[]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleTrainingSelection = (trainingId: string) => {
    if (selectedTrainings.includes(trainingId)) {
      setSelectedTrainings(prev => prev.filter(id => id !== trainingId));
    } else if (selectedTrainings.length < 2) {
      setSelectedTrainings(prev => [...prev, trainingId]);
    }
  };

  const generateComparison = () => {
    if (selectedTrainings.length !== 2) return;

    const training1 = filteredTrainings.find(t => t.training_session_id === selectedTrainings[0]) as TrainingSession;
    const training2 = filteredTrainings.find(t => t.training_session_id === selectedTrainings[1]) as TrainingSession;

    if (!training1 || !training2) return;

    // Calculate comparison metrics
    const comparison = {
      totalParticipants: {
        training1: training1.Attendances?.length || 0,
        training2: training2.Attendances?.length || 0
      },
      genderDistribution: {
        training1: {
          male: training1.Attendances?.filter((a: Attendance) => a.Beneficiary?.sex === 'Male').length || 0,
          female: training1.Attendances?.filter((a: Attendance) => a.Beneficiary?.sex === 'Female').length || 0
        },
        training2: {
          male: training2.Attendances?.filter((a: Attendance) => a.Beneficiary?.sex === 'Male').length || 0,
          female: training2.Attendances?.filter((a: Attendance) => a.Beneficiary?.sex === 'Female').length || 0
        }
      },
      ageDistribution: {
        training1: calculateAgeDistribution(training1.Attendances || []),
        training2: calculateAgeDistribution(training2.Attendances || [])
      },
      regionalDistribution: {
        training1: calculateRegionalDistribution(training1.Attendances || []),
        training2: calculateRegionalDistribution(training2.Attendances || [])
      },
      attendanceRate: {
        training1: calculateAttendanceRate(training1.Attendances || []),
        training2: calculateAttendanceRate(training2.Attendances || [])
      }
    };

    setComparisonData({ training1, training2, comparison });
  };

  const calculateAgeDistribution = (attendances: Attendance[]): Record<string, number> => {
    const ageGroups: Record<string, number> = { '18-25': 0, '26-35': 0, '36-50': 0, '51+': 0 };
    attendances.forEach((attendance) => {
      const age = parseInt(attendance.Beneficiary?.Age?.toString() || '0');
      if (age <= 25) ageGroups['18-25']++;
      else if (age <= 35) ageGroups['26-35']++;
      else if (age <= 50) ageGroups['36-50']++;
      else ageGroups['51+']++;
    });
    return ageGroups;
  };

  const calculateRegionalDistribution = (attendances: Attendance[]): Record<string, number> => {
    const regions: Record<string, number> = {};
    attendances.forEach((attendance) => {
      const region = attendance.Beneficiary?.Region || 'Unknown';
      regions[region] = (regions[region] || 0) + 1;
    });
    return regions;
  };

  const calculateAttendanceRate = (attendances: Attendance[]): number => {
    if (!attendances.length) return 0;
    const presentCount = attendances.filter((a) => a.attendance_status === 'Present').length;
    return Math.round((presentCount / attendances.length) * 100);
  };

  const regionOptions = regions.map(r => typeof r === 'string' ? r : r.region).filter(Boolean);
  const districtOptions = districts.map(d => typeof d === 'string' ? d : d.district).filter(Boolean);
  const communityOptions = communities.map(c => typeof c === 'string' ? c : c.community).filter(Boolean);
  const trainingModuleOptions = training_module.map(m => typeof m === 'string' ? m : m.training_module).filter(Boolean);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Training Comparison</h1>
          <p className="text-gray-600">Compare two training sessions side by side</p>
        </div>
        <div className="flex space-x-4">
          <Button onClick={() => window.print()} variant="outline">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 print:hidden">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Filter Trainings</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label htmlFor="dateFrom">Date From</Label>
            <Input
              id="dateFrom"
              type="date"
              value={filters.dateFrom}
              onChange={e => handleFilterChange('dateFrom', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="dateTo">Date To</Label>
            <Input
              id="dateTo"
              type="date"
              value={filters.dateTo}
              onChange={e => handleFilterChange('dateTo', e.target.value)}
            />
          </div>

          <FilterDropdown
            label="Training Module"
            options={trainingModuleOptions}
            value={filters.trainingModule}
            onChange={v => handleFilterChange('trainingModule', v)}
          />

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
      </div>

      {/* Training Selection */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">Select Trainings to Compare (Choose 2)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTrainings.map((training: TrainingSession) => (
            <Card 
              key={training.training_session_id}
              className={`cursor-pointer transition-all ${
                selectedTrainings.includes(training.training_session_id)
                  ? 'ring-2 ring-blue-500 bg-blue-50'
                  : 'hover:shadow-md'
              }`}
              onClick={() => handleTrainingSelection(training.training_session_id)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-bold">{training.training_topic}</CardTitle>
                <p className="text-xs text-gray-600">{training.module_name}</p>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center">
                    <Calendar className="w-3 h-3 mr-1" />
                    {new Date(training.training_date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    {training.Region}, {training.District}
                  </div>
                  <div className="flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    {training.Attendances?.length || 0} participants
                  </div>
                </div>
                {selectedTrainings.includes(training.training_session_id) && (
                  <Badge className="mt-2" variant="secondary">Selected</Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedTrainings.length === 2 && (
          <div className="mt-4">
            <Button onClick={generateComparison} className="w-full">
              <BarChart3 className="w-4 h-4 mr-2" />
              Generate Comparison
            </Button>
          </div>
        )}
      </div>

      {/* Comparison Results */}
      {comparisonData && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-bold mb-6">Comparison Results</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Training 1 */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3">{comparisonData.training1.training_topic}</h3>
              <p className="text-sm text-gray-600 mb-2">{comparisonData.training1.module_name}</p>
              <div className="space-y-2 text-sm">
                <p><strong>Date:</strong> {new Date(comparisonData.training1.training_date).toLocaleDateString()}</p>
                <p><strong>Location:</strong> {comparisonData.training1.Region}, {comparisonData.training1.District}</p>
                <p><strong>Total Participants:</strong> {comparisonData.comparison.totalParticipants.training1}</p>
                <p><strong>Attendance Rate:</strong> {comparisonData.comparison.attendanceRate.training1}%</p>
              </div>
            </div>

            {/* Training 2 */}
            <div className="border rounded-lg p-4">
              <h3 className="font-semibold mb-3">{comparisonData.training2.training_topic}</h3>
              <p className="text-sm text-gray-600 mb-2">{comparisonData.training2.module_name}</p>
              <div className="space-y-2 text-sm">
                <p><strong>Date:</strong> {new Date(comparisonData.training2.training_date).toLocaleDateString()}</p>
                <p><strong>Location:</strong> {comparisonData.training2.Region}, {comparisonData.training2.District}</p>
                <p><strong>Total Participants:</strong> {comparisonData.comparison.totalParticipants.training2}</p>
                <p><strong>Attendance Rate:</strong> {comparisonData.comparison.attendanceRate.training2}%</p>
              </div>
            </div>
          </div>

          {/* Detailed Comparison Charts */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Gender Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Gender Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">{comparisonData.training1.module_name}</p>
                    <div className="flex space-x-2 mt-1">
                      <Badge variant="outline">Male: {comparisonData.comparison.genderDistribution.training1.male}</Badge>
                      <Badge variant="outline">Female: {comparisonData.comparison.genderDistribution.training1.female}</Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{comparisonData.training2.module_name}</p>
                    <div className="flex space-x-2 mt-1">
                      <Badge variant="outline">Male: {comparisonData.comparison.genderDistribution.training2.male}</Badge>
                      <Badge variant="outline">Female: {comparisonData.comparison.genderDistribution.training2.female}</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Age Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Age Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium">{comparisonData.training1.module_name}</p>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      {Object.entries(comparisonData.comparison.ageDistribution.training1).map(([age, count]) => (
                        <Badge key={age} variant="outline" className="text-xs">
                          {age}: {count}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{comparisonData.training2.module_name}</p>
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      {Object.entries(comparisonData.comparison.ageDistribution.training2).map(([age, count]) => (
                        <Badge key={age} variant="outline" className="text-xs">
                          {age}: {count}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainingComparison; 