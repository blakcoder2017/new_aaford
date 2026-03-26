// import React, { useEffect } from 'react';
// import { useDispatch, useSelector } from 'react-redux';
// import { RootState, AppDispatch } from '../store/store'; // Adjust the import path as needed
// import {
//   BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
//   PieChart, Pie, Cell, LineChart, Line, Legend // Added Legend for clarity in LineChart
// } from 'recharts';
// import { TrendingUp, Users, BookOpen, Award, BarChart as BarChartIcon } from 'lucide-react'; // Renamed BarChart to BarChartIcon to avoid conflict

// import {
//   fetchTotalUniqueTrainings,
//   fetchTotalUniqueParticipants,
//   fetchAverageAttendancePerSession,
//   fetchAverageAgeOfParticipants, // New metric
//   fetchQuarterlyTrainingInsights,
//   fetchTrainingByRegion,
//   fetchParticipantsPerSession,
//   // If you need to reset the state, uncomment this:
//   // resetDashboardState,
// } from '../store/slices/TrainingReportDashboardSlice'; // Adjust path as needed

// const TrainingReportsDashboard = () => {
//   const dispatch = useDispatch<AppDispatch>();
//   const {
//     totalUniqueTrainings,
//     totalUniqueParticipants,
//     averageAttendancePerSession,
//     averageAgeOfParticipants, // New metric
//     quarterlyTrainingInsights,
//     trainingByRegion,
//     participantsPerSession,
//     loading,
//     error,
//   } = useSelector((state: RootState) => state.trainingReportDashboard); // Access the dashboard slice from Redux store

//   useEffect(() => {
//     // Dispatch all data fetching thunks on component mount
//     dispatch(fetchTotalUniqueTrainings());
//     dispatch(fetchTotalUniqueParticipants());
//     dispatch(fetchAverageAttendancePerSession());
//     dispatch(fetchAverageAgeOfParticipants());
//     dispatch(fetchQuarterlyTrainingInsights());
//     dispatch(fetchTrainingByRegion());
//     dispatch(fetchParticipantsPerSession());

//   }, [dispatch]);

//   // Handle loading and error states globally for the dashboard
//   if (loading) return <div className="text-center p-6 text-xl text-gray-700">Loading Dashboard Data...</div>;
//   if (error) return <div className="text-center p-6 text-xl text-red-600">Error loading data: {error}</div>;


//   // --- Data Transformation for Charts (if necessary) ---
//   // The Redux slice already provides data in a usable format for most Recharts.
//   // We just need to ensure aliases and keys match.

//   // For Quarterly Training Insights (Line Chart)
//   // Data: quarterlyTrainingInsights (e.g., [{ quarter: "2025-Q2", total_sessions: 2, total_participants: 38 }])
//   // X-axis: 'quarter'
//   // Lines: 'total_sessions', 'total_participants'

//   // For Training by Region (Bar Chart for comparison)
//   // Data: trainingByRegion (e.g., [{ region_name: "Upper West", total_sessions: 2, total_participants: 38 }])
//   // X-axis: 'region_name'
//   // Bars: 'total_sessions', 'total_participants'

//   // For Participants Per Session (Bar Chart for comparison)
//   // Data: participantsPerSession (e.g., [{ total_participants: 19, training_session_id: "002", training_date: "2025-06-05", module_name: "Agriculture", training_topic: "Fertilization Application" }])
//   // X-axis: Can be `training_topic` or a combined label like `training_date - training_topic`
//   // Bar: 'total_participants'


//   // --- Chart Specific Render Functions (using fetched data) ---

//   const renderQuarterlyInsightsChart = () => (
//     <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//       <h3 className="text-lg font-semibold text-gray-900 mb-4">Quarterly Training Trends</h3>
//       <ResponsiveContainer width="100%" height={300}>
//         <LineChart data={quarterlyTrainingInsights}>
//           <CartesianGrid strokeDasharray="3 3" />
//           <XAxis dataKey="quarter" />
//           <YAxis />
//           <Tooltip />
//           <Legend />
//           <Line type="monotone" dataKey="total_sessions" stroke="#3B82F6" strokeWidth={2} name="Total Sessions" />
//           <Line type="monotone" dataKey="total_participants" stroke="#10B981" strokeWidth={2} name="Total Participants" />
//         </LineChart>
//       </ResponsiveContainer>
//       {quarterlyTrainingInsights.length === 0 && <p className="text-center text-gray-500 mt-4">No quarterly insights data available.</p>}
//     </div>
//   );

//   const renderTrainingByRegionChart = () => (
//     <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//       <h3 className="text-lg font-semibold text-gray-900 mb-4">Training by Region</h3>
//       <ResponsiveContainer width="100%" height={300}>
//         <BarChart data={trainingByRegion}>
//           <CartesianGrid strokeDasharray="3 3" />
//           <XAxis dataKey="region_name" />
//           <YAxis />
//           <Tooltip />
//           <Legend />
//           <Bar dataKey="total_sessions" fill="#3B82F6" name="Total Sessions" />
//           <Bar dataKey="total_participants" fill="#F59E0B" name="Total Participants" />
//         </BarChart>
//       </ResponsiveContainer>
//       {trainingByRegion.length === 0 && <p className="text-center text-gray-500 mt-4">No training by region data available.</p>}
//     </div>
//   );

//   const renderParticipantsPerSessionChart = () => (
//     <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 lg:col-span-2">
//       <h3 className="text-lg font-semibold text-gray-900 mb-4">Participants per Session (Comparison)</h3>
//       <ResponsiveContainer width="100%" height={300}>
//         <BarChart data={participantsPerSession}>
//           <CartesianGrid strokeDasharray="3 3" />
//           {/* Combine date and topic for a more descriptive label */}
//           <XAxis dataKey={(entry) => `${entry.training_date} - ${entry.training_topic}`} angle={-30} textAnchor="end" interval={0} height={70} />
//           <YAxis />
//           <Tooltip />
//           <Legend />
//           <Bar dataKey="total_participants" fill="#EF4444" name="Participants" />
//         </BarChart>
//       </ResponsiveContainer>
//       {participantsPerSession.length === 0 && <p className="text-center text-gray-500 mt-4">No participants per session data available.</p>}
//     </div>
//   );

//   // --- Placeholder for a potential 'Training by Type' or other Pie Chart if applicable ---
//   // Using a mock structure for `trainingsByType` similar to your original example,
//   // but note that you don't have an endpoint for this currently.
//   const mockTrainingsByType = [
//     { name: 'Technical Skills', value: 45, color: '#3B82F6' },
//     { name: 'Soft Skills', value: 30, color: '#10B981' },
//     { name: 'Leadership', value: 15, color: '#F59E0B' },
//     { name: 'Digital Literacy', value: 10, color: '#EF4444' }
//   ];
//   const RADIAN = Math.PI / 180;
//   const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
//     const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
//     const x = cx + radius * Math.cos(-midAngle * RADIAN);
//     const y = cy + radius * Math.sin(-midAngle * RADIAN);

//     return (
//       <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
//         {`${name} ${(percent * 100).toFixed(0)}%`}
//       </text>
//     );
//   };

//   const renderTrainingByTypeChart = () => (
//     <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//       <h3 className="text-lg font-semibold text-gray-900 mb-4">Training by Type (Example/Mock Data)</h3>
//       <ResponsiveContainer width="100%" height={300}>
//         <PieChart>
//           <Pie
//             data={mockTrainingsByType} // Using mock data for demonstration
//             cx="50%"
//             cy="50%"
//             outerRadius={100}
//             fill="#8884d8"
//             dataKey="value"
//             labelLine={false}
//             label={renderCustomizedLabel}
//           >
//             {mockTrainingsByType.map((entry, index) => (
//               <Cell key={`cell-${index}`} fill={entry.color} />
//             ))}
//           </Pie>
//           <Tooltip />
//           <Legend />
//         </PieChart>
//       </ResponsiveContainer>
//       {mockTrainingsByType.length === 0 && <p className="text-center text-gray-500 mt-4">No training by type data available.</p>}
//     </div>
//   );


//   return (
//     <div className="space-y-6 p-6">
//       <div>
//         <h1 className="text-2xl font-bold text-gray-900">Training Reports Dashboard</h1>
//         <p className="text-gray-600">Comprehensive training analytics and insights.</p>
//       </div>

//       {/* Summary Cards */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//         <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Unique Trainings</p>
//               <p className="text-2xl font-bold text-gray-900">{totalUniqueTrainings !== null ? totalUniqueTrainings : '...'}</p>
//             </div>
//             <BookOpen className="w-8 h-8 text-blue-600" />
//           </div>
//         </div>

//         <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Total Unique Participants</p>
//               <p className="text-2xl font-bold text-gray-900">{totalUniqueParticipants !== null ? totalUniqueParticipants : '...'}</p>
//             </div>
//             <Users className="w-8 h-8 text-green-600" />
//           </div>
//         </div>

//         {/* <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Avg. Attendance/Session</p>
//               <p className="text-2xl font-bold text-gray-900">{averageAttendancePerSession !== null ? averageAttendancePerSession : '...'}</p>
//             </div>
//             <TrendingUp className="w-8 h-8 text-orange-600" />
//           </div>
//         </div> */}

//         {/* New metric: Average Age of Participants */}
//         <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
//           <div className="flex items-center justify-between">
//             <div>
//               <p className="text-sm text-gray-600">Avg. Age of Participants</p>
//               <p className="text-2xl font-bold text-gray-900">{averageAgeOfParticipants !== null ? averageAgeOfParticipants : '...'}</p>
//             </div>
//             <Users className="w-8 h-8 text-purple-600" /> {/* Reusing Users icon, or find another relevant one */}
//           </div>
//         </div>
//       </div>

//       {/* Charts Grid */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         {/* Quarterly Training Trends */}
//         {renderQuarterlyInsightsChart()}

//         {/* Training by Region */}
//         {renderTrainingByRegionChart()}

//         {/* Participants Per Session */}
//         {renderParticipantsPerSessionChart()}

//         {/* Example: Training by Type (using mock data, you'd need an API for this) */}
//         {/* {renderTrainingByTypeChart()} */}
//       </div>
//     </div>
//   );
// };

// export default TrainingReportsDashboard;

import React, { useEffect, useMemo, useRef, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  BookOpen, 
  Award, 
  BarChart as BarChartIcon, 
  Camera, 
  RefreshCw,
  Download,
  Filter,
  Calendar,
  MapPin,
  Brain,
  Sparkles
} from 'lucide-react';
import html2canvas from 'html2canvas';
import TrainingStatsCard from '../components/Dashboard/TrainingStatsCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import {
  fetchTotalUniqueTrainings,
  fetchTotalUniqueParticipants,
  fetchAverageAttendancePerSession,
  fetchAverageAgeOfParticipants,
  fetchQuarterlyTrainingInsights,
  fetchTrainingByRegion,
  fetchParticipantsPerSession,
} from '../store/slices/TrainingReportDashboardSlice';


const TrainingReportsDashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    totalUniqueTrainings,
    totalUniqueParticipants,
    averageAttendancePerSession,
    averageAgeOfParticipants,
    quarterlyTrainingInsights,
    trainingByRegion,
    participantsPerSession,
    loading,
    error,
  } = useSelector((state: RootState) => state.trainingReportDashboard);

  // NEW: Create a ref for each chart we want to capture
  const quarterlyChartRef = useRef<HTMLDivElement>(null);
  const regionChartRef = useRef<HTMLDivElement>(null);
  const sessionChartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch(fetchTotalUniqueTrainings());
    dispatch(fetchTotalUniqueParticipants());
    dispatch(fetchAverageAttendancePerSession());
    dispatch(fetchAverageAgeOfParticipants());
    dispatch(fetchQuarterlyTrainingInsights());
    dispatch(fetchTrainingByRegion());
    dispatch(fetchParticipantsPerSession());
  }, [dispatch]);

  // NEW: A reusable function to capture a component and download it as a PNG
  const handleScreenshot = useCallback(async (elementRef: React.RefObject<HTMLElement>, filename: string) => {
    if (!elementRef.current) return;
    const canvas = await html2canvas(elementRef.current, { scale: 2, backgroundColor: '#ffffff' });
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  // REFACTORED: Use useMemo to transform data for charts, improving performance
  const processedSessionData = useMemo(() => {
    return participantsPerSession.map(session => ({
      ...session,
      // Create a descriptive label for the X-axis
      label: `${new Date(session.training_date).toLocaleDateString()} - ${session.training_topic}`,
    }));
  }, [participantsPerSession]);

  // Enhanced training statistics with colors and trends
  const summaryStats = [
    { 
      title: 'Total Unique Trainings', 
      value: totalUniqueTrainings, 
      icon: BookOpen, 
      color: 'blue' as const,
      subtitle: 'Training Sessions'
    },
    { 
      title: 'Total Unique Participants', 
      value: totalUniqueParticipants, 
      icon: Users, 
      color: 'green' as const,
      subtitle: 'Active Learners'
    },
    { 
      title: 'Avg. Attendance/Session', 
      value: averageAttendancePerSession, 
      icon: TrendingUp, 
      color: 'purple' as const,
      subtitle: 'Per Session'
    },
    { 
      title: 'Avg. Age of Participants', 
      value: averageAgeOfParticipants, 
      icon: Award, 
      color: 'orange' as const,
      subtitle: 'Years Old'
    },
  ];

  // Enhanced loading state with skeleton
  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="space-y-2">
          <div className="h-8 bg-gray-200 rounded-lg animate-pulse w-64"></div>
          <div className="h-5 bg-gray-100 rounded animate-pulse w-96"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border-2 border-gray-100 p-6 animate-pulse">
              <div className="flex items-center justify-between">
                <div className="space-y-3 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-8 bg-gray-300 rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border-2 border-gray-100 p-6 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
              <div className="h-64 bg-gray-100 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 p-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Error Loading Data</h2>
          <p className="text-gray-600 max-w-md">{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

    return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Enhanced Header */}
        <div className="text-center space-y-4 animate-fadeInScale">
          <div className="flex items-center justify-center space-x-3 mb-4">
            
            <h1 className="text-4xl font-bold bg-blue-600 bg-clip-text text-transparent">
              Training Reports Dashboard
            </h1>
         
          </div>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Comprehensive training analytics and insights
          </p>
   
        </div>

      {/* Enhanced Summary Cards with animations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryStats.map((stat, index) => (
          <TrainingStatsCard 
            key={index} 
            title={stat.title} 
            value={stat.value} 
            icon={stat.icon}
            color={stat.color}
            subtitle={stat.subtitle}
            index={index}
          />
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quarterly Training Trends with Screenshot Button */}
        <div ref={quarterlyChartRef} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quarterly Training Trends</h3>
            <button onClick={() => handleScreenshot(quarterlyChartRef, 'quarterly-trends.png')} className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors">
              <Camera size={18} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={quarterlyTrainingInsights}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="quarter" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="total_sessions" stroke="#3B82F6" strokeWidth={2} name="Total Sessions" />
              <Line type="monotone" dataKey="total_participants" stroke="#10B981" strokeWidth={2} name="Total Participants" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Training by Region with Screenshot Button */}
        <div ref={regionChartRef} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Training by Region</h3>
            <button onClick={() => handleScreenshot(regionChartRef, 'training-by-region.png')} className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors">
              <Camera size={18} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trainingByRegion}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="region_name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_sessions" fill="#3B82F6" name="Total Sessions" />
              <Bar dataKey="total_participants" fill="#F59E0B" name="Total Participants" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Participants Per Session with Screenshot Button */}
        <div ref={sessionChartRef} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Participants per Session</h3>
            <button onClick={() => handleScreenshot(sessionChartRef, 'participants-per-session.png')} className="p-1 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors">
              <Camera size={18} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={processedSessionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" angle={-30} textAnchor="end" interval={0} height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_participants" fill="#EF4444" name="Participants" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingReportsDashboard;