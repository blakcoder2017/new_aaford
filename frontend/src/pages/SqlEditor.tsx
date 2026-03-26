import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import SqlEditor from '../components/Common/SqlEditor';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, AlertTriangle, Database, Code } from 'lucide-react';
import { Navigate } from 'react-router-dom';

const SqlEditorPage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  // Check if user has required permissions (admin or manager only)
  const hasAccess = user && (user.role === 'admin' || user.role === 'manager');

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Show access denied if user doesn't have required role
  if (!hasAccess) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">SQL Query Editor</h1>
          <p className="text-gray-600">Advanced database querying tool</p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            <CardTitle className="text-xl text-red-600">Access Restricted</CardTitle>
            <CardDescription className="text-base">
              The SQL Editor is only available to administrators and managers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertTriangle className="w-4 h-4" />
              <AlertDescription>
                You need administrative or managerial privileges to access this feature. 
                Please contact your system administrator if you believe you should have access.
              </AlertDescription>
            </Alert>
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Current role: <span className="font-medium capitalize">{user?.role || 'Unknown'}</span>
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Required roles: <span className="font-medium">Admin, Manager</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Database className="w-6 h-6" />
            SQL Query Editor
          </h1>
          <p className="text-gray-600">Execute custom SQL queries and visualize results</p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Shield className="w-4 h-4 text-green-600" />
          <span className="text-green-600 font-medium">Authorized Access</span>
        </div>
      </div>

      {/* Security Notice */}
      <Alert>
        <Code className="w-4 h-4" />
        <AlertDescription>
          <strong>Security Notice:</strong> Only SELECT statements are allowed for security reasons. 
          All queries are logged and monitored. Use responsibly and in accordance with data protection policies.
        </AlertDescription>
      </Alert>

      {/* SQL Editor Component */}
      <SqlEditor />

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Database Schema</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Click table names to expand columns</li>
                <li>• Click column names to insert them</li>
                <li>• Use sample queries as starting points</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Query Editor</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Only SELECT statements allowed</li>
                <li>• Results limited to 5,000 rows max</li>
                <li>• Export results as CSV files</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Visualization</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Auto-generate charts from results</li>
                <li>• Support for bar, line, and pie charts</li>
                <li>• Best for 2-column aggregated data</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Performance</h4>
              <ul className="space-y-1 text-gray-600">
                <li>• Use LIMIT for large datasets</li>
                <li>• Check execution plans for optimization</li>
                <li>• Queries timeout after 30 seconds</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SqlEditorPage; 