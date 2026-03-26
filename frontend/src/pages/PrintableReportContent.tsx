// frontend/src/pages/PrintableReportContent.tsx

import React from 'react';
import { Link } from 'react-router-dom';

// Define props interface for clarity and type safety
// Define a type for a training session object
interface TrainingSession {
  training_session_id: string | number;
  module_name: string;
  training_topic: string;
  training_date: string;
  Region: string;
  District: string;
  Community: string;
  trainer_name: string;
  Attendances?: { id: string; participant_name: string; participant_id: string; training_session_id: string }[]; // Added Attendances for participant count
}

interface PrintableReportContentProps {
  filteredTrainings: TrainingSession[]; // Array of training session objects
  filteredTrainingsTotalCount: number; // Total count of trainings matching current filters
  totalParticipantsInFilteredSet: number; // Total unique participants in the filtered set
  filters: Record<string, string>; // Filters object to display in report header
  loading: boolean;
  error: string | null;
}

const PrintableReportContent: React.FC<PrintableReportContentProps> = ({
  filteredTrainings,
  filteredTrainingsTotalCount,
  totalParticipantsInFilteredSet,
  filters,
  loading,
  error,
}) => {
  // --- Conditional Rendering Logic for Report Content ---
  let reportContent: React.ReactNode;

  // Show loading message if data is still being fetched and no data is available yet
  if (loading && filteredTrainings.length === 0) {
    reportContent = <p className="text-center text-gray-500 text-xl mt-8">Loading filtered trainings...</p>;
  } 
  // Show error message if an error occurred during fetching
  else if (error) {
    reportContent = <p className="text-center text-red-500 text-xl mt-8">Error loading filtered trainings: {error}</p>;
  } 
  // Show "No data" message if fetch completed, no error, but the array is empty
  else if (filteredTrainings.length === 0) {
    reportContent = <p className="text-center text-gray-500 text-xl mt-8">No training sessions match the current filters.</p>;
  } 
  // If data is available, render the table
  else {
    reportContent = (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr>
              <th className="border border-gray-300 px-4 py-2">ID</th>
              <th className="border border-gray-300 px-4 py-2">Training Topic - Module</th>
              <th className="border border-gray-300 px-4 py-2">Date</th>
              <th className="border border-gray-300 px-4 py-2">Location</th>
              <th className="border border-gray-300 px-4 py-2">Participants</th>
              <th className="border border-gray-300 px-4 py-2">Trainer</th>
              <th className="border border-gray-300 px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {/* Defensively check if filteredTrainings is an array before mapping */}
            {Array.isArray(filteredTrainings) && filteredTrainings.map((training: TrainingSession) => (
              <tr key={training.training_session_id}>
                <td className="border border-gray-300 px-4 py-2">{training.training_session_id}</td>
                <td className="border border-gray-300 px-4 py-2">
                  <div>
                    <strong>{training.training_topic}</strong>
                    <br />
                    <span className="text-sm text-gray-600">{training.module_name}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-4 py-2">{training.training_date}</td>
                <td className="border border-gray-300 px-4 py-2">{training.Region} / {training.District} / {training.Community}</td>
                <td className="border border-gray-300 px-4 py-2">
                  {training.Attendances ? training.Attendances.length : 0} participants
                </td>
                <td className="border border-gray-300 px-4 py-2">{training.trainer_name}</td>
                <td className="border border-gray-300 px-4 py-2 print:hidden">
                  <Link to={`/training-reports/participants/${training.training_session_id}`} className="text-blue-600 hover:underline">
                    View Participants
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    // This div is the root of PrintableReportContent, designed to be the printable area
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
      <div className="border-b border-gray-200 pb-4 mb-4 print:border-none">
        <h2 className="text-xl font-bold text-gray-900 text-center print:text-left">Training Reports Summary</h2>
        <p className="text-gray-600 text-center print:text-left">Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()} (Tamale, Northern Region, Ghana)</p>
        {Object.values(filters).some(f => f !== '') && (
          <p className="text-gray-600 text-center print:text-left text-sm mt-1">Filters applied: {
              Object.entries(filters)
                  .filter(([, value]) => value !== '')
                  .map(([key, value]) => `${key}: ${value}`)
                  .join(', ')
          }</p>
        )}
      </div>

      {/* Dynamic Summary Cards for Filtered Data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 print:grid-cols-3 print:gap-4 print:mb-4">
        <div className="text-center">
          <p className="text-3xl font-bold text-blue-600 print:text-xl">{filteredTrainingsTotalCount !== null ? filteredTrainingsTotalCount : '...'}</p>
          <p className="text-gray-600 print:text-sm">Total Filtered Trainings</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-green-600 print:text-xl">{totalParticipantsInFilteredSet !== null ? totalParticipantsInFilteredSet : '...'}</p>
          <p className="text-gray-600 print:text-sm">Total Participants (Filtered)</p>
        </div>
 
      </div>

      <h3 className="text-lg font-semibold text-gray-900 mb-3 print:text-left">Filtered Training Sessions ({filteredTrainings.length} found)</h3>
      {reportContent}
    </div>
  );
};

export default PrintableReportContent;