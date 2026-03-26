
import React from 'react';
import { Plus, Upload, Download, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuickActions = () => {
  const actions = [
    {
      title: 'Add Beneficiary',
      icon: Plus,
      path: '/beneficiaries/data',
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: 'Upload Data',
      icon: Upload,
      path: '/data-management/upload',
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      title: 'Export Reports',
      icon: Download,
      path: '/training-reports/export',
      color: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      title: 'Generate QR Codes',
      icon: QrCode,
      path: '/beneficiaries/qr-cards',
      color: 'bg-orange-600 hover:bg-orange-700'
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
      <div className="space-y-3">
        {actions.map((action, index) => (
          <Link
            key={index}
            to={action.path}
            className={`flex items-center p-3 rounded-lg text-white transition-colors ${action.color}`}
          >
            <action.icon className="w-5 h-5 mr-3" />
            <span className="font-medium">{action.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
