// newui/src/pages/PrintableCustomReport.tsx
import React from 'react';

interface PrintableCustomReportProps {
  data: any[];
  columns: string[];
  reportType: string;
}

export const PrintableCustomReport = React.forwardRef<HTMLDivElement, PrintableCustomReportProps>(({ data, columns, reportType }, ref) => {
  return (
    <div ref={ref} className="p-4">
      <h1 className="text-2xl font-bold mb-4 text-center">Custom Report: {reportType.charAt(0).toUpperCase() + reportType.slice(1)}</h1>
      <table className="w-full border-collapse border border-gray-400">
        <thead>
          <tr className="bg-gray-200">
            {columns.map(col => (
              <th key={col} className="border border-gray-300 p-2 text-left text-sm font-bold">{col.replace(/_/g, ' ')}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr key={index} className="hover:bg-gray-50">
              {columns.map(col => (
                <td key={col} className="border border-gray-300 p-2 text-sm">
                  {/* Basic rendering for nested objects/arrays */}
                  {typeof row[col] === 'object' && row[col] !== null ? JSON.stringify(row[col]) : row[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-xs text-gray-500 mt-4 text-center">Generated on: {new Date().toLocaleString()}</p>
    </div>
  );
});