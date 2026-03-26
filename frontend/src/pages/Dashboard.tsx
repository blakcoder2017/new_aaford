// import React, { useEffect } from 'react';
// import { Users, Home, Building, FileText, TrendingUp, AlertCircle, BarChart3, PieChart as PieChartIcon } from 'lucide-react'; // Renamed PieChart to PieChartIcon to avoid conflict
// import StatsCard from '../components/Dashboard/StatsCard';
// import RecentActivity from '../components/Dashboard/RecentActivity';
// import QuickActions from '../components/Dashboard/QuickActions';
// import { useDispatch, useSelector } from 'react-redux';
// import { AppDispatch, RootState } from '../store/store';
// import {
//   fetchTotalBeneficiaries,
//   fetchTotalHouseholds,
//   fetchTotalCommunityInstitutions,
//   fetchTotalUniqueBeneficiariesTrained,
//   fetchParticipationBySex,
//   fetchParticipationByAgeGroup,
// } from '../store/slices/dashboardSlice';

// import {
//   BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Pie, Cell, PieChart // Imported PieChart from recharts
// } from 'recharts';

// const Dashboard = () => {
//   const dispatch = useDispatch<AppDispatch>();
//   const {
//     totalBeneficiaries,
//     totalHouseholds,
//     totalCommunityInstitutions,
//     totalUniqueBeneficiariesTrained,
//     participationBySex,
//     participationByAgeGroup,
//     loading,
//     error,
//   } = useSelector((state: RootState) => state.dashboard);

//   useEffect(() => {
//     // Dispatch all dashboard data fetching actions on component mount
//     dispatch(fetchTotalBeneficiaries());
//     dispatch(fetchTotalHouseholds());
//     dispatch(fetchTotalCommunityInstitutions());
//     dispatch(fetchTotalUniqueBeneficiariesTrained());
//     dispatch(fetchParticipationBySex());
//     dispatch(fetchParticipationByAgeGroup());
//   }, [dispatch]);



//   const stats = [
//     {
//       title: 'Total Beneficiaries',
//       value: (typeof totalBeneficiaries === 'number' && !isNaN(totalBeneficiaries)) ? totalBeneficiaries.toLocaleString() : 'Loading...',
//       icon: Users,
//       color: 'blue' as const
//     },
//     {
//       title: 'Households',
//       value: (typeof totalHouseholds === 'number' && !isNaN(totalHouseholds)) ? totalHouseholds.toLocaleString() : 'Loading...',
//       icon: Home,
//       color: 'green' as const
//     },
//     {
//       title: 'Community Institutions',
//       value: (typeof totalCommunityInstitutions === 'number' && !isNaN(totalCommunityInstitutions)) ? totalCommunityInstitutions.toLocaleString() : 'Loading...',
//       icon: Building,
//       color: 'purple' as const
//     },
//     {
//       title: 'Total Trained Beneficiaries',
//       value: (typeof totalUniqueBeneficiariesTrained === 'number' && !isNaN(totalUniqueBeneficiariesTrained)) ? totalUniqueBeneficiariesTrained.toLocaleString() : 'Loading...',
//       icon: FileText,
//       color: 'orange' as const
//     }
//   ];

//   // Colors for the Donut Chart (for sex)
//   const DONUT_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444']; // Example colors for Female, Male, Other

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
//           <p className="text-gray-600">Welcome back! Here's what's happening with your data.</p>
//         </div>
//         <div className="flex items-center space-x-4">
//           <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
//             Generate Report
//           </button>
//         </div>
//       </div>

//       {loading && <p className="text-blue-600 text-center">Loading dashboard data...</p>}
//       {error && <p className="text-red-600 text-center">Error: {error}</p>}

//       {/* Stats Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         {stats.map((stat, index) => (
//           <StatsCard key={index} {...stat} />
//         ))}
//       </div>

//       {/* Main Content Grid */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2">
//           {/* Training Insights Overview - Participation Disaggregated by Sex (Donut Chart) */}
//           <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-lg font-semibold text-gray-900">Participation Disaggregated by Sex</h2>
//               <PieChartIcon className="w-5 h-5 text-blue-600" /> {/* Changed icon to PieChartIcon */}
//             </div>
//             {participationBySex && participationBySex.length > 0 ? (
//               <ResponsiveContainer width="100%" height={250}>
//                 <PieChart>
//                   <Pie
//                     data={participationBySex}
//                     cx="50%"
//                     cy="50%"
//                     innerRadius={60} // Inner radius for donut effect
//                     outerRadius={80} // Outer radius
//                     fill="#8884d8"
//                     paddingAngle={5}
//                     dataKey="total_participants"
//                     nameKey="sex" // Use 'sex' for tooltip and potentially labels
//                     labelLine={false}
//                     label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} // Label format
//                   >
//                     {participationBySex.map((entry, index) => (
//                       <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
//                     ))}
//                   </Pie>
//                   <Tooltip /> {/* Tooltip for hover details */}
//                 </PieChart>
//               </ResponsiveContainer>
//             ) : (
//               <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
//                 <p className="text-gray-500">No sex participation data available.</p>
//               </div>
//             )}
//           </div>

//           {/* Training Insights Overview - Participants by Age Groups (Bar Chart - unchanged) */}
//           <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h2 className="text-lg font-semibold text-gray-900">Participants by Age Groups</h2>
//               <BarChart3 className="w-5 h-5 text-green-600" />
//             </div>
//             {participationByAgeGroup && participationByAgeGroup.length > 0 ? (
//               <ResponsiveContainer width="100%" height={250}>
//                 <BarChart data={participationByAgeGroup} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
//                   <CartesianGrid strokeDasharray="3 3" />
//                   <XAxis dataKey="age_group" />
//                   <YAxis />
//                   <Tooltip />
//                   <Bar dataKey="total_participants" fill="#10B981" />
//                 </BarChart>
//               </ResponsiveContainer>
//             ) : (
//               <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
//                 <p className="text-gray-500">No age group participation data available.</p>
//               </div>
//             )}
//           </div>
//         </div>
        
//         <div className="space-y-6">
//           <QuickActions />
//           <RecentActivity />
//         </div>
//       </div>

//       {/* Alert Banner */}
//       {/* <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
//         <div className="flex items-center">
//           <AlertCircle className="w-5 h-5 text-yellow-600 mr-3" />
//           <div>
//             <h3 className="text-sm font-medium text-yellow-800">System Notice</h3>
//             <p className="text-sm text-yellow-700">Regular data backup is scheduled for tonight at 2:00 AM.</p>
//           </div>
//         </div>
//       </div> */}
//     </div>
//   );
// };

// export default Dashboard;

import React, { useEffect, useMemo, useRef, useCallback } from 'react';
import { Users, Home, Building, FileText, BarChart3, PieChart as PieChartIcon, Layers, Camera, FilePenLine, Trash2 } from 'lucide-react';
import StatsCard from '../components/Dashboard/StatsCard';
import AIInsightsPanel from '../components/Dashboard/AIInsightsPanel';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store/store';
import {
  fetchTotalBeneficiaries,
  fetchTotalHouseholds,
  fetchTotalCommunityInstitutions,
  fetchTotalUniqueBeneficiariesTrained,
  fetchParticipationBySex,
  fetchParticipationByAgeGroup,
  fetchProgramBreakdown,
} from '../store/slices/dashboardSlice';
import { fetchUsers } from '../store/slices/usersSlice';
import { generateAIInsights } from '../store/slices/aiInsightsSlice';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Pie, Cell, PieChart
} from 'recharts';
import html2canvas from 'html2canvas';
import AIInsightGenerator from '@/components/Common/AIInsightGenerator';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardData } from '../services/geminiAI';

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const dashboardState = useSelector((state: RootState) => state.dashboard);
  const { users = [], loading: usersLoading, error: usersError } = useSelector((state: RootState) => state.users);
  const { user } = useSelector((state: RootState) => state.auth);
const { stats, loading, error } = useSelector((state: RootState) => state.dashboard);
  const sexChartRef = useRef<HTMLDivElement>(null);
  const programBreakdownChartRef = useRef<HTMLDivElement>(null);
  const ageGroupChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch(fetchTotalBeneficiaries());
    dispatch(fetchTotalHouseholds());
    
    // Only fetch community institutions for admin, manager, entry roles
    if (user && ['admin', 'manager', 'entry'].includes(user.role)) {
      dispatch(fetchTotalCommunityInstitutions());
    }
    
    dispatch(fetchTotalUniqueBeneficiariesTrained());
    dispatch(fetchParticipationBySex());
    dispatch(fetchParticipationByAgeGroup());
    dispatch(fetchProgramBreakdown());
    
    // Only fetch users for admin and manager roles
    if (user && ['admin', 'manager'].includes(user.role)) {
      dispatch(fetchUsers({ filters: { searchTerm: '' } }));
    }
  }, [dispatch, user]);

  // Calculate program breakdown data
  const programBreakdownData = useMemo(() => {
    if (!dashboardState.programBreakdown) return [];
    const { total_beneficiaries, agric_only, nutrition_only, both_agric_and_nutrition } = dashboardState.programBreakdown;
    const neither = total_beneficiaries - (agric_only + nutrition_only + both_agric_and_nutrition);
    return [
      { name: 'Agric Only', value: agric_only },
      { name: 'Nutrition Only', value: nutrition_only },
      { name: 'Both', value: both_agric_and_nutrition },
      { name: 'Neither Program', value: neither > 0 ? neither : 0 },
    ];
  }, [dashboardState.programBreakdown]);

  // Generate AI insights when dashboard data is loaded (only for admin/manager roles)
  useEffect(() => {
    if (
      user &&
      ['admin', 'manager'].includes(user.role) &&
      dashboardState.totalBeneficiaries &&
      dashboardState.totalHouseholds &&
      dashboardState.totalCommunityInstitutions &&
      dashboardState.participationBySex?.length > 0 &&
      dashboardState.participationByAgeGroup?.length > 0 &&
      users.length > 0
    ) {
      const dashboardData: DashboardData = {
        totalBeneficiaries: dashboardState.totalBeneficiaries,
        totalHouseholds: dashboardState.totalHouseholds,
        totalCommunityInstitutions: dashboardState.totalCommunityInstitutions,
        totalUniqueBeneficiariesTrained: dashboardState.totalUniqueBeneficiariesTrained,
        participationBySex: dashboardState.participationBySex,
        participationByAgeGroup: dashboardState.participationByAgeGroup,
        programBreakdown: programBreakdownData,
        totalUsers: users.length
      };

      dispatch(generateAIInsights(dashboardData));
    }
  }, [
    dispatch,
    user,
    dashboardState.totalBeneficiaries,
    dashboardState.totalHouseholds,
    dashboardState.totalCommunityInstitutions,
    dashboardState.totalUniqueBeneficiariesTrained,
    dashboardState.participationBySex,
    dashboardState.participationByAgeGroup,
    programBreakdownData,
    users.length
  ]);

  const handleRefreshAIInsights = useCallback(() => {
    if (
      user &&
      ['admin', 'manager'].includes(user.role) &&
      dashboardState.totalBeneficiaries &&
      dashboardState.totalHouseholds &&
      dashboardState.totalCommunityInstitutions &&
      dashboardState.participationBySex?.length > 0 &&
      dashboardState.participationByAgeGroup?.length > 0 &&
      users.length > 0
    ) {
      const dashboardData: DashboardData = {
        totalBeneficiaries: dashboardState.totalBeneficiaries,
        totalHouseholds: dashboardState.totalHouseholds,
        totalCommunityInstitutions: dashboardState.totalCommunityInstitutions,
        totalUniqueBeneficiariesTrained: dashboardState.totalUniqueBeneficiariesTrained,
        participationBySex: dashboardState.participationBySex,
        participationByAgeGroup: dashboardState.participationByAgeGroup,
        programBreakdown: programBreakdownData,
        totalUsers: users.length
      };

      dispatch(generateAIInsights(dashboardData));
    }
  }, [
    dispatch,
    user,
    dashboardState,
    programBreakdownData,
    users.length
  ]);

  //console.log(dashboardState)

  const handleScreenshot = useCallback(async (elementRef: React.RefObject<HTMLElement>, filename: string) => {
    if (!elementRef.current) {
      console.error("Element not found for screenshot");
      return;
    }
    const canvas = await html2canvas(elementRef.current, { scale: 2, backgroundColor: '#ffffff' });
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const getStatusClasses = (status: string) => {
    const lowerCaseStatus = status ? status.toLowerCase() : '';
    switch (lowerCaseStatus) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'deactivated': return 'bg-red-100 text-red-800';
      case 'godmode': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Role-based dashboard stats
  const baseDashboardStats = [
    {
      title: 'Total Beneficiaries',
      value: (typeof dashboardState.totalBeneficiaries === 'number') ? dashboardState.totalBeneficiaries.toLocaleString() : 'Loading...',
      icon: Users,
      color: 'blue' as const
    },
    {
      title: 'Households',
      value: (typeof dashboardState.totalHouseholds === 'number') ? dashboardState.totalHouseholds.toLocaleString() : 'Loading...',
      icon: Home,
      color: 'green' as const
    },
    {
      title: 'Total Trained Beneficiaries',
      value: (typeof dashboardState.totalUniqueBeneficiariesTrained === 'number') ? dashboardState.totalUniqueBeneficiariesTrained.toLocaleString() : 'Loading...',
      icon: FileText,
      color: 'orange' as const
    }
  ];

  // Add Community Institutions card only for users with appropriate roles
  const dashboardStats = user && ['admin', 'manager', 'entry'].includes(user.role) 
    ? [
        ...baseDashboardStats.slice(0, 2), // Beneficiaries and Households
        {
          title: 'Community Institutions',
          value: (typeof dashboardState.totalCommunityInstitutions === 'number') ? dashboardState.totalCommunityInstitutions.toLocaleString() : 'Loading...',
          icon: Building,
          color: 'purple' as const
        },
        ...baseDashboardStats.slice(2) // Total Trained Beneficiaries
      ]
    : baseDashboardStats;

  const DONUT_COLORS_SEX = ['#5c2163', '#f77600', '#FF912A'];
  const DONUT_COLORS_PROGRAM = ['#f77600', '#5c2163', '#F9', '#64748B'];
  
  // Age group colors - vibrant and distinct colors for each age group
  const AGE_GROUP_COLORS = [
    '#8B5CF6', // Purple - for younger groups
    '#06B6D4', // Cyan - for young adults
    '#10B981', // Green - for adults
    '#F59E0B', // Amber - for middle-aged
    '#EF4444', // Red - for older groups
    '#EC4899', // Pink - for elderly
    '#6366F1', // Indigo - additional color
    '#84CC16', // Lime - additional color
  ];

  // Function to get color for age group
  const getAgeGroupColor = (index: number) => {
    return AGE_GROUP_COLORS[index % AGE_GROUP_COLORS.length];
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your data.</p>
        </div>
      
      </div>

      {/* AI Insights Panel - Hidden for users with role 'user' or 'entry' */}
      {user && user.role !== 'user' && user.role !== 'entry' && (
        <AIInsightsPanel onRefresh={handleRefreshAIInsights} />
      )}

      {dashboardState.loading && <p className="text-blue-600 text-center">Loading dashboard data...</p>}
      {dashboardState.error && <p className="text-red-600 text-center">Error: {dashboardState.error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardStats.map((stat, index) => (
          <StatsCard key={index} {...stat} index={index} />
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div ref={sexChartRef} className="bg-white rounded-xl shadow-lg border-2 border-blue-100 p-6 hover-lift hover:shadow-xl transition-all duration-500 animate-fadeInScale">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <PieChartIcon className="w-5 h-5 mr-2 text-blue-600" />
              Participation by Sex
            </h2>
            <button onClick={() => handleScreenshot(sexChartRef, 'participation-by-sex.png')} className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-blue-50 transition-all duration-300 hover:scale-110">
              <Camera size={18} />
            </button>
          </div>
          <div className="animate-fadeInScale">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={dashboardState.participationBySex} dataKey="total_participants" nameKey="sex" cx="50%" cy="50%" innerRadius={70} outerRadius={90} fill="#8884d8" paddingAngle={5} labelLine={false} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                  {dashboardState.participationBySex.map((entry, index) => ( <Cell key={`cell-${index}`} fill={DONUT_COLORS_SEX[index % DONUT_COLORS_SEX.length]} /> ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div ref={programBreakdownChartRef} className="bg-white rounded-xl shadow-lg border-2 border-purple-100 p-6 hover-lift hover:shadow-xl transition-all duration-500 animate-fadeInScale" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Layers className="w-5 h-5 mr-2 text-purple-600" />
              Module Breakdown
            </h2>
            <button onClick={() => handleScreenshot(programBreakdownChartRef, 'program-breakdown.png')} className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-purple-50 transition-all duration-300 hover:scale-110">
              <Camera size={18} />
            </button>
          </div>
          <div className="animate-fadeInScale">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={programBreakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={90} fill="#8884d8" paddingAngle={5} labelLine={false} label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}>
                  {programBreakdownData.map((entry, index) => ( <Cell key={`cell-${index}`} fill={DONUT_COLORS_PROGRAM[index % DONUT_COLORS_PROGRAM.length]} /> ))}
                </Pie>
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div ref={ageGroupChartRef} className="bg-white rounded-xl shadow-lg border-2 border-green-100 p-6 md:col-span-2 hover-lift hover:shadow-xl transition-all duration-500 animate-fadeInScale" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-green-600" />
              Participants by Age Groups
              <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                Color-coded
              </span>
            </h2>
            <button onClick={() => handleScreenshot(ageGroupChartRef, 'participants-by-age.png')} className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-green-50 transition-all duration-300 hover:scale-110">
              <Camera size={18} />
            </button>
          </div>
          <div className="animate-fadeInScale">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dashboardState.participationByAgeGroup} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="age_group" stroke="#666" />
                <YAxis stroke="#666" />
                <Tooltip 
                  formatter={(value: number) => [`${value.toLocaleString()} participants`, 'Total']}
                  labelFormatter={(label: string) => `Age Group: ${label}`}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e2e8f0', 
                    borderRadius: '12px',
                    boxShadow: '0 8px 25px -5px rgba(0, 0, 0, 0.1)',
                    padding: '12px 16px'
                  }}
                  itemStyle={{ 
                    color: '#374151',
                    fontWeight: '600'
                  }}
                  labelStyle={{ 
                    color: '#1f2937',
                    fontWeight: '700',
                    marginBottom: '4px'
                  }}
                />
                <Bar dataKey="total_participants" radius={[4, 4, 0, 0]}>
                  {dashboardState.participationByAgeGroup.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getAgeGroupColor(index)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Age Group Color Legend */}
          {dashboardState.participationByAgeGroup && dashboardState.participationByAgeGroup.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-sm font-medium text-gray-700 mb-3">Age Group Legend:</p>
              <div className="flex flex-wrap gap-3">
                                 {dashboardState.participationByAgeGroup.map((group, index) => (
                   <div 
                     key={group.age_group} 
                     className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-all duration-200 cursor-pointer hover:scale-105"
                     title={`${group.age_group}: ${group.total_participants.toLocaleString()} participants`}
                   >
                     <div 
                       className="w-4 h-4 rounded-full shadow-sm border border-gray-200 transition-all duration-200 hover:scale-110"
                       style={{ backgroundColor: getAgeGroupColor(index) }}
                     ></div>
                     <span className="text-sm text-gray-600 font-medium">
                       {group.age_group}
                     </span>
                     <span className="text-xs text-gray-500 font-medium">
                       ({group.total_participants.toLocaleString()})
                     </span>
                   </div>
                 ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      
    </div>
  );
};

export default Dashboard;