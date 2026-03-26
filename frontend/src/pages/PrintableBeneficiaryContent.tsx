// import React from 'react';

// interface Beneficiary {
//   beneficiary_id: string;
//   name: string;
//   sex?: string;
//   Age?: number;
//   Region: string;
//   District: string;
//   community: string;
//   Gh_Card_Number?: string;
//   phone_number?: string;
//   email_address?: string;
//   household_id?: string;
//   agric: string;
//   nutrition: string;
//   Land_holding?: string;
//   type_of_farmer?: string;
//   ci_id?: string;
//   qrCodePath?: string | null;
//   created_at: string;
//   updated_at: string;
// }

// interface PrintableBeneficiaryContentProps {
//   beneficiaries: Beneficiary[];
//   totalCount: number;
//   totalParticipantsInFilteredSet: number;
//   filters: Record<string, string>;
//   loading: boolean;
//   error: string | null;
// }

// const PrintableBeneficiaryContent: React.FC<PrintableBeneficiaryContentProps> = ({
//   beneficiaries,
//   totalCount,
//   totalParticipantsInFilteredSet,
//   filters,
//   loading,
//   error,
// }) => {
//   let reportContent: React.ReactNode;

//   if (loading && beneficiaries.length === 0) {
//     reportContent = <p className="text-center text-gray-500 text-xl mt-8">Loading filtered beneficiaries...</p>;
//   } else if (error) {
//     reportContent = <p className="text-center text-red-500 text-xl mt-8">Error loading filtered beneficiaries: {error}</p>;
//   } else if (beneficiaries.length === 0) {
//     reportContent = <p className="text-center text-gray-500 text-xl mt-8">No beneficiaries match the current filters.</p>;
//   } else {
//     reportContent = (
//       <div className="overflow-x-auto">
//         <table className="w-full border-collapse border border-gray-300">
//           <thead>
//             <tr>
//               <th className="border border-gray-300 px-4 py-2">ID</th>
//               <th className="border border-gray-300 px-4 py-2">Name</th>
//               <th className="border border-gray-300 px-4 py-2">Sex</th>
//               <th className="border border-gray-300 px-4 py-2">Age</th>
//               <th className="border border-gray-300 px-4 py-2">District</th>
//               <th className="border border-gray-300 px-4 py-2">Community</th>
//               <th className="border border-gray-300 px-4 py-2">Agric</th>
//               <th className="border border-gray-300 px-4 py-2">Nutrition</th>
//               <th className="border border-gray-300 px-4 py-2">Phone</th>
//             </tr>
//           </thead>
//           <tbody>
//             {Array.isArray(beneficiaries) && beneficiaries.map((b) => (
//               <tr key={b.beneficiary_id}>
//                 <td className="border border-gray-300 px-4 py-2">{b.beneficiary_id}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.name}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.sex}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.Age}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.District}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.community || 'N/A'}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.agric}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.nutrition}</td>
//                 <td className="border border-gray-300 px-4 py-2">{b.phone_number}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     );
//   }

//   return (
//     <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
//       <div className="border-b border-gray-200 pb-4 mb-4 print:border-none">
//         <h2 className="text-xl font-bold text-gray-900 text-center print:text-left">
//           Beneficiaries - <span style={{ color: 'red' }}>{totalCount.toLocaleString()}</span>
//         </h2>
//         <p className="text-gray-600 text-center print:text-left">
//           Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()} (Tamale, Northern Region, Ghana)
//         </p>
//         {Object.values(filters).some(f => f !== '') && (
//           <p className="text-gray-600 text-center print:text-left text-sm mt-1">
//             Filters applied: {
//               Object.entries(filters)
//                 .filter(([, value]) => value !== '')
//                 .map(([key, value]) => `${key}: ${value}`)
//                 .join(', ')
//             }
//           </p>
//         )}
//       </div>
//       {reportContent}
//     </div>
//   );
// };

// export default PrintableBeneficiaryContent;



import React, { useMemo } from 'react';

// Define the structure for a single beneficiary
interface Beneficiary {
  beneficiary_id: string;
  name: string;
  sex?: string;
  Age?: number;
  Region: string;
  District: string;
  community: string;
  Gh_Card_Number?: string;
  phone_number?: string;
  email_address?: string;
  household_id?: string;
  agric: string;
  nutrition: string;
  Land_holding?: string;
  type_of_farmer?: string;
  ci_id?: string;
  qrCodePath?: string | null;
  created_at: string;
  updated_at: string;
}

// Define the props the component expects
interface PrintableBeneficiaryContentProps {
  beneficiaries: Beneficiary[];
  totalCount: number;
  totalParticipantsInFilteredSet: number;
  filters: Record<string, string>;
  loading: boolean;
  error: string | null;
}

const PrintableBeneficiaryContent: React.FC<PrintableBeneficiaryContentProps> = ({
  beneficiaries,
  totalCount,
  totalParticipantsInFilteredSet,
  filters = {}, // FIX: Default value prevents crash if filters are undefined
  loading,
  error,
}) => {

  // Memoize the list of active filters for clarity and efficiency.
  const activeFilters = useMemo(() => {
    return Object.entries(filters)
      .filter(([, value]) => value) // Filters out empty or null values
      .map(([key, value]) => `${key}: ${value}`)
      .join(', ');
  }, [filters]);

  // Determine the title based on whether filters are applied.
  const reportTitle = activeFilters
    ? `Showing ${totalParticipantsInFilteredSet.toLocaleString()} of ${totalCount.toLocaleString()} Beneficiaries`
    : `Total Beneficiaries - ${totalCount.toLocaleString()}`;

  // Helper function to render the main body content based on the current state
  const renderContent = () => {
    if (loading && beneficiaries.length === 0) {
      return <p className="text-center text-gray-500 text-xl mt-8">Loading beneficiaries...</p>;
    }
    if (error) {
      return <p className="text-center text-red-500 text-xl mt-8">Error: {error}</p>;
    }
    if (beneficiaries.length === 0) {
      return <p className="text-center text-gray-500 text-xl mt-8">No beneficiaries match the current criteria.</p>;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300 text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-300 px-3 py-2">ID</th>
              <th className="border border-gray-300 px-3 py-2">Name</th>
              <th className="border border-gray-300 px-3 py-2">Sex</th>
              <th className="border border-gray-300 px-3 py-2">Age</th>
              <th className="border border-gray-300 px-3 py-2">Region</th>
              <th className="border border-gray-300 px-3 py-2">District</th>
              <th className="border border-gray-300 px-3 py-2">Community</th>
              <th className="border border-gray-300 px-3 py-2">CI</th>
              <th className="border border-gray-300 px-3 py-2">Agric</th>
              <th className="border border-gray-300 px-3 py-2">Nutrition</th>
              <th className="border border-gray-300 px-3 py-2">Phone</th>
            </tr>
          </thead>
          <tbody>
            {beneficiaries.map((b) => (
              <tr key={b.beneficiary_id} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-3 py-2">{b.beneficiary_id}</td>
                <td className="border border-gray-300 px-3 py-2">{b.name}</td>
                <td className="border border-gray-300 px-3 py-2">{b.sex ?? 'N/A'}</td>
                <td className="border border-gray-300 px-3 py-2">{b.Age ?? 'N/A'}</td>
                <td className="border border-gray-300 px-3 py-2">{b.Region ?? 'N/A'}</td>
                <td className="border border-gray-300 px-3 py-2">{b.District}</td>
                <td className="border border-gray-300 px-3 py-2">{b.community ?? 'N/A'}</td>
                <td className="border border-gray-300 px-3 py-2">{b.ci_id ?? 'N/A'}</td>
                <td className="border border-gray-300 px-3 py-2">{b.agric}</td>
                <td className="border border-gray-300 px-3 py-2">{b.nutrition}</td>
                <td className="border border-gray-300 px-3 py-2">{b.phone_number ?? 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
      <header className="border-b border-gray-200 pb-4 mb-4 text-center print:border-none print:text-left">
        <h2 className="text-xl font-bold text-gray-900">
          {reportTitle}
        </h2>
        <p className="text-gray-600 text-sm">
          Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()} (Accra, Greater Accra Region, Ghana)
        </p>
        {activeFilters && (
          <p className="text-gray-500 text-xs mt-2 capitalize">
            <span className="font-semibold">Filters Applied:</span> {activeFilters}
          </p>
        )}
      </header>
      <main>
        {renderContent()}
      </main>
    </div>
  );
};

export default PrintableBeneficiaryContent;