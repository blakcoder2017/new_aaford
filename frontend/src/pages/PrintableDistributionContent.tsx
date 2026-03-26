import React from 'react';

export interface Distribution {
    id: string;
    ben_id: string;
    name: string;
    region: string;
    district: string;
    community: string;
    ci: string;
    sex: string;
    phone_number: string;
    items: string;
    qty: number;
    module: string;
    created_at: string;
    updated_at: string;
}

interface PrintableDistributionContentProps {
    distribution: Distribution[];
    totalCount: number;
     totalDistributionInFilteredSet: number;
  filters: Record<string, string>;
  loading: boolean;
  error: string | null;
}

const PrintableDistributionContent: React.FC<PrintableDistributionContentProps> = ({
  distribution,
  totalCount,
  totalDistributionInFilteredSet,
  filters,
  loading,
  error,
}) => {
  let reportContent: React.ReactNode;



  if (loading && distribution.length === 0) {
    reportContent = <p className="text-center text-gray-500 text-xl mt-8">Loading filtered beneficiaries...</p>;
  } else if (error) {
    reportContent = <p className="text-center text-red-500 text-xl mt-8">Error loading filtered distribution: {error}</p>;
  } else if (distribution.length === 0) {
    reportContent = <p className="text-center text-gray-500 text-xl mt-8">No distribution match the current filters.</p>;
  } else {
    reportContent = (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-300">
          <thead>
            <tr>
              <th className="border border-gray-300 px-4 py-2">ID</th>
              <th className="border border-gray-300 px-4 py-2">Name</th>
              <th className="border border-gray-300 px-4 py-2">Sex</th>
              <th className="border border-gray-300 px-4 py-2">Phone</th>
              <th className="border border-gray-300 px-4 py-2">Region</th>
              <th className="border border-gray-300 px-4 py-2">District</th>
              <th className="border border-gray-300 px-4 py-2">Community</th>
              <th className="border border-gray-300 px-4 py-2">Items</th>
              <th className="border border-gray-300 px-4 py-2">QTY</th>
              <th className="border border-gray-300 px-4 py-2">Module</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(distribution) && distribution.map((b) => (
              <tr key={b.id}>
                <td className="border border-gray-300 px-4 py-2">{b.ben_id}</td>
                <td className="border border-gray-300 px-4 py-2">{b.name}</td>
                <td className="border border-gray-300 px-4 py-2">{b.sex}</td>
                <td className="border border-gray-300 px-4 py-2">{b.phone_number}</td>
                <td className="border border-gray-300 px-4 py-2">{b.region}</td>
                <td className="border border-gray-300 px-4 py-2">{b.district}</td>
                <td className="border border-gray-300 px-4 py-2">{b.community}</td>
                <td className="border border-gray-300 px-4 py-2">{b.items}</td>
                <td className="border border-gray-300 px-4 py-2">{b.qty}</td>
                <td className="border border-gray-300 px-4 py-2">{b.module}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 print:shadow-none print:border-none">
      <div className="border-b border-gray-200 pb-4 mb-4 print:border-none">
        <h2 className="text-xl font-bold text-gray-900 text-center print:text-left">
          Distribution - <span style={{ color: 'red' }}>{totalCount.toLocaleString()}</span>
        </h2>
        <p className="text-gray-600 text-center print:text-left">
          Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()} (Tamale, Northern Region, Ghana)
        </p>
        {Object.values(filters).some(f => f !== '') && (
          <p className="text-gray-600 text-center print:text-left text-sm mt-1">
            Filters applied: {
              Object.entries(filters)
                .filter(([, value]) => value !== '')
                .map(([key, value]) => `${key}: ${value}`)
                .join(', ')
            }
          </p>
        )}
      </div>
      {reportContent}
    </div>
  );
};

export default PrintableDistributionContent;
