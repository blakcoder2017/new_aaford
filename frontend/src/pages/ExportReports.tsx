
import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, Calendar, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import FilterDropdown from '../components/Common/FilterDropdown';

const ExportReports = () => {
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    region: '',
    trainingType: '',
    format: 'pdf'
  });

  const handleExport = () => {
    console.log('Exporting reports with filters:', filters);
    // Here you would implement the actual export functionality
    
    // Mock download
    const link = document.createElement('a');
    link.href = '#';
    link.download = `training-reports.${filters.format}`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Export Reports</h1>
        <p className="text-gray-600">Export training reports in various formats</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center mb-4">
          <Filter className="w-5 h-5 mr-2 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Export Configuration</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <Label htmlFor="dateFrom">From Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                className="pl-10"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="dateTo">To Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                className="pl-10"
              />
            </div>
          </div>
          
          <FilterDropdown
            label="Select Region"
            options={['North', 'South', 'East', 'West']}
            value={filters.region}
            onChange={(value) => setFilters({ ...filters, region: value })}
          />
          
          <FilterDropdown
            label="Training Type"
            options={['Technical Skills', 'Soft Skills', 'Leadership', 'Digital Literacy']}
            value={filters.trainingType}
            onChange={(value) => setFilters({ ...filters, trainingType: value })}
          />
          
          <div>
            <Label>Export Format</Label>
            <div className="flex space-x-4 mt-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="format"
                  value="pdf"
                  checked={filters.format === 'pdf'}
                  onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                  className="mr-2"
                />
                <FileText className="w-4 h-4 mr-1" />
                PDF
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="format"
                  value="excel"
                  checked={filters.format === 'excel'}
                  onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                  className="mr-2"
                />
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                Excel
              </label>
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <Button onClick={handleExport} className="flex items-center">
            <Download className="w-4 h-4 mr-2" />
            Export Reports
          </Button>
        </div>
      </div>

      {/* Export History */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Exports</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2">File Name</th>
                <th className="text-left py-2">Format</th>
                <th className="text-left py-2">Date Created</th>
                <th className="text-left py-2">Size</th>
                <th className="text-left py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }, (_, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-2">training-reports-{new Date().getMonth() + 1}-{i + 1}</td>
                  <td className="py-2">{i % 2 === 0 ? 'PDF' : 'Excel'}</td>
                  <td className="py-2">2024-01-{String(i + 10).padStart(2, '0')}</td>
                  <td className="py-2">{(1.2 + i * 0.3).toFixed(1)} MB</td>
                  <td className="py-2">
                    <Button variant="outline" size="sm">
                      <Download className="w-3 h-3 mr-1" />
                      Download
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ExportReports;
