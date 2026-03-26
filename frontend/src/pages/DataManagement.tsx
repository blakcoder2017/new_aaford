import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Upload, HardDrive, RotateCcw, AlertCircle, CheckCircle, Loader, RefreshCw, Download, Calendar, FileText, Database, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RootState, AppDispatch } from '@/store/store';
import {
  uploadExcelFile,
  createBackup,
  restoreBackup,
  listBackups,
  resetUploadStatus,
  resetBackupStatus,
  resetRestoreStatus,
  clearError,
  clearSuccessMessage,
} from '@/store/slices/dataManagementSlice';

const DataManagement = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedBackupFile, setSelectedBackupFile] = useState<string>('');

  const { user } = useSelector((state: RootState) => state.auth);
  const {
    uploadStatus,
    uploadProgress,
    backupStatus,
    restoreStatus,
    backupListStatus,
    error,
    backupData,
    restoreData,
    backupList,
    successMessage,
  } = useSelector((state: RootState) => state.dataManagement);

  // Check if user has admin permissions
  const isAdmin = user?.role === 'admin';
  const canUpload = user?.role && ['admin', 'manager', 'entry', 'user'].includes(user.role);

  useEffect(() => {
    if (isAdmin) {
      dispatch(listBackups());
    }
  }, [dispatch, isAdmin]);

  // Auto-clear messages after 5 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        dispatch(clearSuccessMessage());
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, dispatch]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        dispatch(clearError());
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [error, dispatch]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    dispatch(resetUploadStatus());
  };

  const handleUploadSubmit = () => {
    if (!selectedFile) return;
    dispatch(uploadExcelFile(selectedFile));
  };

  const handleBackup = () => {
    dispatch(resetBackupStatus());
    dispatch(createBackup());
  };

  const handleRestore = () => {
    if (!selectedBackupFile) return;
    
    const confirmed = window.confirm(
      'Are you sure you want to restore this backup? This will completely overwrite all existing data and cannot be undone.'
    );
    
    if (confirmed) {
      dispatch(resetRestoreStatus());
      dispatch(restoreBackup(selectedBackupFile));
    }
  };

  const refreshBackupList = () => {
    dispatch(listBackups());
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'uploading':
      case 'backing-up':
      case 'restoring':
        return <Badge variant="secondary" className="animate-pulse">In Progress</Badge>;
      case 'success':
        return <Badge className="bg-green-100 text-green-800">Success</Badge>;
      case 'error':
        return <Badge variant="destructive">Error</Badge>;
      default:
        return <Badge variant="outline">Ready</Badge>;
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center p-6">
            <Shield className="w-12 h-12 text-gray-400 mb-4" />
            <p className="text-gray-600 text-center">Please log in to access data management features.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Data Management</h1>
        <p className="text-gray-600">Upload, backup, and restore your data</p>
      </div>

      {/* Global Messages */}
      {successMessage && (
        <Alert className="bg-green-50 border-green-200">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">{successMessage}</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload" disabled={!canUpload}>Upload Data</TabsTrigger>
          <TabsTrigger value="backup" disabled={!isAdmin}>Data Backup</TabsTrigger>
          <TabsTrigger value="restore" disabled={!isAdmin}>Data Restore</TabsTrigger>
        </TabsList>

        {/* Upload Data Tab */}
        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="w-5 h-5 mr-2 text-blue-600" />
                Upload Data File
              </CardTitle>
              <CardDescription>
                Upload Excel (.xlsx) or CSV files containing your data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!canUpload && (
                <Alert>
                  <Shield className="h-4 w-4" />
                  <AlertDescription>
                    You don't have permission to upload data. Contact your administrator.
                  </AlertDescription>
                </Alert>
              )}

              {canUpload && (
                <>
                  <div className="space-y-2">
                <Label htmlFor="dataFile">Select Data File</Label>
                <Input
                  id="dataFile"
                  type="file"
                      accept=".csv,.xlsx,.xls"
                  onChange={handleFileUpload}
                      disabled={uploadStatus === 'uploading'}
                />
                    {selectedFile && (
                      <p className="text-sm text-gray-600">
                        Selected: {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                      </p>
                    )}
              </div>

                  <Button 
                    onClick={handleUploadSubmit} 
                    disabled={!selectedFile || uploadStatus === 'uploading'}
                    className="w-full"
                  >
                    {uploadStatus === 'uploading' ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                        Uploading... {uploadProgress}%
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Upload File
                      </>
                    )}
                  </Button>

              {uploadStatus === 'uploading' && (
                    <div className="space-y-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                          style={{ width: `${uploadProgress}%` }}
                        />
                    </div>
                      <p className="text-sm text-center text-blue-600">
                        {uploadProgress}% complete - Please wait...
                      </p>
                </div>
              )}

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Status:</span>
                    {getStatusBadge(uploadStatus)}
                </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Tab */}
        <TabsContent value="backup" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Create Backup */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Database className="w-5 h-5 mr-2 text-green-600" />
                  Create New Backup
                </CardTitle>
                <CardDescription>
                  Create a complete backup of your database
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This will create a backup of all data including beneficiaries, households, training records, etc.
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={handleBackup} 
                  disabled={backupStatus === 'backing-up'}
                  className="w-full"
                >
                  {backupStatus === 'backing-up' ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Creating Backup...
                    </>
                  ) : (
                    <>
              <HardDrive className="w-4 h-4 mr-2" />
                      Create Backup
                    </>
                  )}
            </Button>

                {backupData && backupStatus === 'success' && (
                  <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                    <p className="text-sm font-medium text-green-800">Backup Details:</p>
                    <ul className="text-sm text-green-700 mt-1 space-y-1">
                      <li>File: {backupData.backupFileName}</li>
                      <li>Size: {backupData.fileSize}</li>
                      <li>Created: {formatDate(backupData.createdAt)}</li>
                    </ul>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  {getStatusBadge(backupStatus)}
                </div>
              </CardContent>
            </Card>

            {/* Backup List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-gray-600" />
                    Available Backups
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={refreshBackupList}
                    disabled={backupListStatus === 'loading'}
                  >
                    <RefreshCw className={`w-4 h-4 ${backupListStatus === 'loading' ? 'animate-spin' : ''}`} />
                  </Button>
                </CardTitle>
                <CardDescription>
                  {backupList && `${backupList.validBackups} valid backups (${backupList.totalSize})`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {backupListStatus === 'loading' && (
                  <div className="flex items-center justify-center py-4">
                    <Loader className="w-6 h-6 animate-spin" />
              </div>
            )}

                {backupList && backupList.backupFiles.length > 0 ? (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {backupList.backupFiles.map((backup, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{backup.fileName}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>{backup.fileSize}</span>
                            <span className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {formatDate(backup.createdAt)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {backup.isValid ? (
                            <Badge className="bg-green-100 text-green-800">Valid</Badge>
                          ) : (
                            <Badge variant="destructive">Invalid</Badge>
                          )}
                          {backup.url && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={backup.url} download>
                                <Download className="w-3 h-3" />
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No backup files available</p>
              </div>
            )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Restore Tab */}
        <TabsContent value="restore" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <RotateCcw className="w-5 h-5 mr-2 text-orange-600" />
                Restore Database
              </CardTitle>
              <CardDescription>
                Restore your database from a backup file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Warning:</strong> This will completely overwrite all existing data. 
                  Make sure to create a backup first if needed.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="backupSelect">Select Backup File</Label>
                <select
                  id="backupSelect"
                  value={selectedBackupFile}
                  onChange={(e) => setSelectedBackupFile(e.target.value)}
                  disabled={restoreStatus === 'restoring'}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Choose a backup file...</option>
                  {backupList?.backupFiles
                    .filter(backup => backup.isValid)
                    .map((backup, index) => (
                      <option key={index} value={backup.fileName}>
                        {backup.fileName} ({backup.fileSize}) - {formatDate(backup.createdAt)}
                      </option>
                    ))}
                </select>
            </div>

            <Button
              onClick={handleRestore}
                disabled={restoreStatus === 'restoring' || !selectedBackupFile}
              variant="destructive"
                className="w-full"
              >
                {restoreStatus === 'restoring' ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Restoring Database...
                  </>
                ) : (
                  <>
              <RotateCcw className="w-4 h-4 mr-2" />
                    Restore Database
                  </>
                )}
            </Button>

              {restoreData && restoreStatus === 'success' && (
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm font-medium text-green-800">Restore Details:</p>
                  <ul className="text-sm text-green-700 mt-1 space-y-1">
                    <li>From: {restoreData.backupFileName}</li>
                    <li>Size: {restoreData.fileSize}</li>
                    <li>Completed: {formatDate(restoreData.restoredAt)}</li>
                    {restoreData.warnings && (
                      <li className="text-yellow-700">Warnings: {restoreData.warnings}</li>
                    )}
                  </ul>
              </div>
            )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status:</span>
                {getStatusBadge(restoreStatus)}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DataManagement;