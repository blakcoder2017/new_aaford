// import React from "react";

// interface Household {
//   household_id: string;
//   Name_of_Household_head: string;
//   Sex: string;
//   Household_size:number;
//   vc: string;
// }

// interface printableHouseholdContentProps{
//     households: Household[];
//     filters: Record<string, string>,
//     loading: boolean;
//     error: string | null;
//     totalCount: number;
// }

// const PrintableHouseholdContent: React.FC<printableHouseholdContentProps> = ({
//   households,
//   filters,
//   loading,
//   error,
//   totalCount
// }) => {

  
//   // Component implementation goes here
//     let reportContent: React.ReactNode;
  
//     if (loading && households.length === 0) {
//       reportContent = <p className="text-center text-gray-500 text-xl mt-8">Loading filtered households...</p>;
//     } else if (error) {
//       reportContent = <p className="text-center text-red-500 text-xl mt-8">Error loading filtered households: {error}</p>;
//     } else if (households.length === 0) {
//       reportContent = <p className="text-center text-gray-500 text-xl mt-8">No households match the current filters.</p>;
//     } else {
//       reportContent = (
//         <div className="overflow-x-auto">
//           <table className="w-full border-collapse border border-gray-300">
//             <thead>
//               <tr>
//                 <th className="border border-gray-300 px-4 py-2">ID</th>
//                 <th className="border border-gray-300 px-4 py-2">Head Name</th>
//                 <th className="border border-gray-300 px-4 py-2">Sex</th>
//                 <th className="border border-gray-300 px-4 py-2">Size</th>
//                 <th className="border border-gray-300 px-4 py-2">Value Chain</th>
//               </tr>
//             </thead>
//             <tbody>
//               {Array.isArray(households) && households.map((h) => (
//                 <tr key={h.household_id}>
//                   <td className="border border-gray-300 px-4 py-2">{h.household_id}</td>
//                   <td className="border border-gray-300 px-4 py-2">{h.Name_of_Household_head}</td>
//                   <td className="border border-gray-300 px-4 py-2">{h.Sex}</td>
//                   <td className="border border-gray-300 px-4 py-2">{h.Household_size}</td>
//                   <td className="border border-gray-300 px-4 py-2">{h.vc}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       );
//     }
  
//     return (
//       <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
//         <div className="border-b border-gray-200 pb-4 mb-4 print:border-none">
//           <h2 className="text-xl font-bold text-gray-900 text-center print:text-left">
//             Households - <span style={{ color: 'red' }}>{totalCount}</span>
//           </h2>
//           <p className="text-gray-600 text-center print:text-left">
//             Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()} (Tamale, Northern Region, Ghana)
//           </p>
//           {Object.values(filters).some(f => f !== '') && (
//             <p className="text-gray-600 text-center print:text-left text-sm mt-1">
//               Filters applied: {
//                 Object.entries(filters)
//                   .filter(([, value]) => value !== '')
//                   .map(([key, value]) => `${key}: ${value}`)
//                   .join(', ')
//               }
//             </p>
//           )}
//         </div>
//         {reportContent}
//       </div>
//     );
// };

// export default PrintableHouseholdContent;

import React, { useMemo } from "react";

// --- Type Definitions ---
interface Household {
  household_id: string;
  Name_of_Household_head: string;
  Sex: string;
  Household_size: number;
  vc: string;
}

interface HouseholdContentProps {
  households: Household[];
  filters: Record<string, string>;
  loading: boolean;
  error: string | null;
  totalCount: number;
}

// --- Component ---
const HouseholdContent: React.FC<HouseholdContentProps> = React.memo(({
  households,
  filters,
  loading,
  error,
  totalCount
}) => {

  // Memoize the date formatting to prevent recalculation on every render
  const generatedDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date());
  }, []);

  // Memoize filter display logic for better performance and readability
  const displayFilters = useMemo(() => {
     if (!filters) {
    return ''; // Return an empty string if filters is null or undefined
  }
    const filterLabels: Record<string, string> = {
      vc: 'Value Chain'
    };

    return Object.entries(filters)
      .filter(([, value]) => value) // Shorthand for value !== ''
      .map(([key, value]) => `${filterLabels[key] || key}: ${value}`)
      .join(', ');
  }, [filters]);


  const renderContent = () => {
    if (loading && households.length === 0) {
      return <p className="text-center text-gray-500 text-xl mt-8">Loading households...</p>;
    }
    
    if (error) {
      return <p className="text-center text-red-500 text-xl mt-8">Error: {error}</p>;
    }
    
    if (households.length === 0) {
      return <p className="text-center text-gray-500 text-xl mt-8">No households match the current criteria.</p>;
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="border border-gray-300 px-4 py-2 text-left">Household ID</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Head Name</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Sex</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Size</th>
              <th className="border border-gray-300 px-4 py-2 text-left">Value Chain</th>
            </tr>
          </thead>
          <tbody>
            {households.map((h) => (
              <tr key={h.household_id} className="hover:bg-gray-100">
                <td className="border border-gray-300 px-4 py-2">{h.household_id}</td>
                <td className="border border-ray-300 px-4 py-2">{h.Name_of_Household_head}</td>
                <td className="border border-gray-300 px-4 py-2">{h.Sex}</td>
                <td className="border border-gray-300 px-4 py-2">{h.Household_size}</td>
                <td className="border border-gray-300 px-4 py-2">{h.vc}</td>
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
          Household Report
        </h2>
        <p className="text-sm text-gray-600">
          Total Records: <span className="font-semibold text-red-600">{totalCount}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Generated on {generatedDate} (Accra, Greater Accra Region, Ghana)
        </p>
        {displayFilters && (
          <p className="text-xs text-gray-500 mt-1">
            <span className="font-semibold">Filters Applied:</span> {displayFilters}
          </p>
        )}
      </header>
      
      <main>
        {renderContent()}
      </main>
    </div>
  );
});

export default HouseholdContent;