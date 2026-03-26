
import React from 'react';
import { Clock, User, FileText, Upload } from 'lucide-react';

const RecentActivity = () => {
  const activities = [
    {
      id: 1,
      type: 'user',
      message: 'New beneficiary added: John Doe',
      time: '2 hours ago',
      icon: User
    },
    {
      id: 2,
      type: 'report',
      message: 'Training report generated',
      time: '4 hours ago',
      icon: FileText
    },
    {
      id: 3,
      type: 'upload',
      message: 'Data uploaded successfully',
      time: '6 hours ago',
      icon: Upload
    },
    {
      id: 4,
      type: 'user',
      message: 'QR codes generated for 50 beneficiaries',
      time: '1 day ago',
      icon: User
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
      <div className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-start space-x-3">
            <div className="bg-gray-100 p-2 rounded-full">
              <activity.icon className="w-4 h-4 text-gray-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-900">{activity.message}</p>
              <div className="flex items-center mt-1 text-xs text-gray-500">
                <Clock className="w-3 h-3 mr-1" />
                {activity.time}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivity;
