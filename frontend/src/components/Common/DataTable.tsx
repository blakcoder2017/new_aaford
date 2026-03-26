// import React, { useState } from 'react';
// import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';

// interface Column<T> {
//   key: keyof T & string;
//   label: string;
//   render?: (value: T[keyof T], row: T) => React.ReactNode;
// }

// interface DataTableProps<T> {
//   data: T[] | null | undefined; // Explicitly allow data to be null or undefined
//   columns: Column<T>[];
//   loading?: boolean;
//   error?: string | null;
 

//   //   // Pagination-specific props
//   page: number; // Current page number (controlled)
//   itemsPerPage: number; // Number of items to show per page (controlled)
//   totalCount: number; // Total number of items across all pages
//   onPageChange: (page: number) => void; // Handler for page change
//   onPageSizeChange: (size: number) => void; // Handler for items per page change
// }



// const DataTable = <T,>({ 
//   data, // This 'data' is the prop
//   columns, 
//   loading = false, 
//   error = null,
//   itemsPerPage = 50,
//   onPageChange,
//   onPageSizeChange
// }: DataTableProps<T>) => {
//   const [currentPage, setCurrentPage] = useState(1);

//   // --- CRITICAL FIX HERE ---
//   // Ensure 'safeData' is always an array before calling array methods.
//   const safeData = Array.isArray(data) ? data : []; 
//   // --- END CRITICAL FIX ---

//   const totalPages = Math.ceil(safeData.length / itemsPerPage); // Use safeData
//   const startIndex = (currentPage - 1) * itemsPerPage;
//   const paginatedData = safeData.slice(startIndex, startIndex + itemsPerPage); // Use safeData

//   if (loading) {
//     return (
//       <div className="flex items-center justify-center h-64">
//         <Loader className="w-8 h-8 animate-spin text-blue-600" />
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="flex items-center justify-center h-64 text-red-600">
//         <p>Error: {error}</p>
//       </div>
//     );
//   }

//   // If there's no error and not loading, but data is empty
//   if (safeData.length === 0) {
//     return (
//       <div className="flex items-center justify-center h-64 text-gray-500">
//         <p>No data available.</p>
//       </div>
//     );
//   }

//   return (
//     <div>
//       <div className="overflow-x-auto">
//         <table className="w-full">
//           <thead className="bg-gray-50">
//             <tr>
//               {columns.map((column) => (
//                 <th
//                   key={column.key as string} // Add type assertion for key
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   {column.label}
//                 </th>
//               ))}
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {paginatedData.map((row, index) => (
//               <tr key={index} className="hover:bg-gray-50">
//                 {columns.map((column) => (
//                   <td key={column.key as string} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
//                     {column.render ? column.render(row[column.key], row) : String(row[column.key])}
//                   </td>
//                 ))}
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination */}
//       {/* Only show pagination controls if there's more than one page */}
//       {totalPages > 1 && ( 
//         <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
//           <div className="flex-1 flex justify-between sm:hidden">
//             <button
//               onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//               disabled={currentPage === 1}
//               className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
//             >
//               Previous
//             </button>
//             <button
//               onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
//               disabled={currentPage === totalPages}
//               className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
//             >
//               Next
//             </button>
//           </div>
//           <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
//             <div>
//               <p className="text-sm text-gray-700">
//                 Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
//                 <span className="font-medium">
//                   {Math.min(startIndex + itemsPerPage, safeData.length)} {/* Use safeData */}
//                 </span>{' '}
//                 of <span className="font-medium">{safeData.length}</span> results {/* Use safeData */}
//               </p>
//             </div>
//             <div>
//               <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
//                 <button
//                   onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
//                   disabled={currentPage === 1}
//                   className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <ChevronLeft className="h-5 w-5" />
//                 </button>
//                 {[...Array(totalPages)].map((_, i) => (
//                   <button
//                     key={i + 1}
//                     onClick={() => setCurrentPage(i + 1)}
//                     className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
//                       currentPage === i + 1
//                         ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
//                         : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
//                     }`}
//                   >
//                     {i + 1}
//                   </button>
//                 ))}
//                 <button
//                   onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
//                   disabled={currentPage === totalPages}
//                   className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <ChevronRight className="h-5 w-5" />
//                 </button>
//               </nav>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DataTable;
// frontend/src/components/Common/DataTable.tsx

import React from 'react';
import { ChevronLeft, ChevronRight, Loader } from 'lucide-react';

// Define the Column interface
interface Column<T> {
  key: keyof T & string;
  label: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

// Updated interface to include pagination-related props and handlers
interface DataTableProps<T> {
  data: T[] | null | undefined; // Data array
  columns: Column<T>[]; // Column definitions
  loading?: boolean; // Loading state
  error?: string | null; // Error message
  
  // Pagination-specific props
  page: number; // Current page number (controlled)
  itemsPerPage: number; // Number of items to show per page (controlled)
  totalCount: number; // Total number of items across all pages
  onPageChange: (page: number) => void; // Handler for page change
  onPageSizeChange: (size: number) => void; // Handler for items per page change
}

const DataTable = <T,>({ 
  data, 
  columns, 
  loading = false, 
  error = null,
  page, // Controlled current page
  itemsPerPage, // Controlled items per page
  totalCount, // Controlled total count
  onPageChange, 
  onPageSizeChange 
}: DataTableProps<T>) => {
  
  // Defensive check: Ensure 'safeData' is always an array before calling array methods.
  const safeData = Array.isArray(data) ? data : []; 

  // Calculate pagination values
  const totalPages = Math.ceil(totalCount / itemsPerPage); // Use totalCount, not safeData.length for correct total pages
  const startIndex = (page - 1) * itemsPerPage;
  // Note: paginatedData is now handled by the backend (limit/offset),
  // but if DataTable needs to slice data it receives (e.g., if backend sends all data),
  // this line would be used. For a fully backend-paginated DataTable, this line isn't strictly needed for `data` prop.
  // We keep it for consistency in displaying the *current page's data* from `safeData`.
  const paginatedData = safeData; // Assuming `data` prop already contains only the current page's data

  // --- Conditional Rendering for Loading/Error/No Data ---
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-600">
        <p>Error: {error}</p>
      </div>
    );
  }

  // If there's no error and not loading, but data is empty
  if (safeData.length === 0 && totalCount === 0) { // Check totalCount too for initial empty state
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        <p>No data available.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key as string} 
                  className="px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {/* Map over safeData, which should contain the current page's data */}
            {safeData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-50">
                {columns.map((column) => (
                  <td key={column.key as string} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {column.render ? column.render(row[column.key], row) : String(row[column.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {/* Only show pagination controls if there's more than one page or more items than current limit */}
      {totalCount > 0 && ( // Ensure pagination only shows if there's data
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          {/* Mobile Pagination */}
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
          {/* Desktop Pagination */}
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(startIndex + itemsPerPage, totalCount)} {/* Use totalCount */}
                </span>{' '}
                of <span className="font-medium">{totalCount}</span> results {/* Use totalCount */}
              </p>
            </div>
            {/* Page Size Selector */}
            <div className="flex items-center space-x-2">
                <label htmlFor="items-per-page" className="text-sm text-gray-700">Items per page:</label>
                <select 
                    id="items-per-page"
                    value={itemsPerPage} 
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                >
                    {[5, 10, 20, 50].map(size => ( // Common page sizes
                        <option key={size} value={size}>{size}</option>
                    ))}
                </select>
            </div>
            {/* Page Number Buttons */}
            {totalPages > 1 && ( // Only show page buttons if more than 1 page
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => onPageChange(page - 1)}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                {/* Dynamically render page number buttons */}
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i + 1}
                    onClick={() => onPageChange(i + 1)}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                      page === i + 1
                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' // Current page style
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50' // Other pages style
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => onPageChange(page + 1)}
                  disabled={page === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </nav>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;