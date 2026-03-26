// newui/src/pages/CustomReports.tsx
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchCustomReport, clearReportData, ReportRequestPayload } from '../store/slices/customReportSlice';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// --- Form Builder Components ---
const BeneficiaryReportBuilder = ({ payload, setPayload }: { payload: ReportRequestPayload, setPayload: Function }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 p-4 border rounded-lg bg-gray-50">
        <div>
            <Label>Fields to Include (comma-separated)</Label>
            <Input 
                placeholder="beneficiary_id, name, Age, sex" 
                defaultValue={payload.fields.join(', ')}
                onChange={e => setPayload({ ...payload, fields: e.target.value.split(',').map(s => s.trim()) })} 
            />
            <p className="text-xs text-gray-500 mt-1">e.g., Household.Name_of_Household_head</p>
        </div>
        <div>
            <Label>Sex Filter</Label>
            <Select onValueChange={value => setPayload({ ...payload, filters: { ...payload.filters, sex: value } })}>
                <SelectTrigger><SelectValue placeholder="Filter by sex..." /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div>
            <Label>Search Term</Label>
            <Input 
                placeholder="Search name, ID..." 
                onChange={e => setPayload({ ...payload, filters: { ...payload.filters, searchTerm: e.target.value } })} 
            />
        </div>
        <div>
            <Label>Region Filter</Label>
            <Input 
                placeholder="e.g., Savannah" 
                onChange={e => setPayload({ ...payload, filters: { ...payload.filters, Region: e.target.value } })} 
            />
        </div>
    </div>
);

const TrainingReportBuilder = ({ payload, setPayload }: { payload: ReportRequestPayload, setPayload: Function }) => (
    <div className="space-y-4 mt-4 p-4 border rounded-lg bg-gray-50">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <Label>Fields to Include (comma-separated)</Label>
                <Input 
                    placeholder="session_id, module_name, trainer_name" 
                    defaultValue={payload.fields.join(', ')}
                    onChange={e => setPayload({ ...payload, fields: e.target.value.split(',').map(s => s.trim()) })} 
                />
            </div>
            <div>
                <Label>Filter by Module Name</Label>
                <Input 
                    placeholder="e.g., Agronomy" 
                    onChange={e => setPayload({ ...payload, filters: { ...payload.filters, module_name: e.target.value } })} 
                />
            </div>
        </div>
        <div className="flex items-center space-x-2 pt-2">
            <Checkbox 
                id="includeAttendees" 
                checked={payload.includeAttendees} 
                onCheckedChange={checked => setPayload({ ...payload, includeAttendees: !!checked, attendeeFields: checked ? [] : undefined, attendeeFilters: checked ? {} : undefined })} 
            />
            <Label htmlFor="includeAttendees">Include Attendees in Report</Label>
        </div>
        {payload.includeAttendees && (
            <div className="pl-6 border-l-2 ml-3 space-y-4">
                 <div>
                    <Label>Attendee Fields</Label>
                    <Input 
                        placeholder="name, sex, Age" 
                        defaultValue={payload.attendeeFields?.join(', ')}
                        onChange={e => setPayload({ ...payload, attendeeFields: e.target.value.split(',').map(s => s.trim()) })} 
                    />
                 </div>
                 <div>
                    <Label>Attendee Sex Filter</Label>
                    <Select onValueChange={value => setPayload({ ...payload, attendeeFilters: { ...payload.attendeeFilters, sex: value } })}>
                        <SelectTrigger><SelectValue placeholder="Filter attendees by sex..." /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>
            </div>
        )}
    </div>
);


// --- Main Component ---
const CustomReports = () => {
    const dispatch = useDispatch<AppDispatch>();
    
    // *** THE FIX IS HERE ***
    // Provide a default empty object to prevent crashing on the initial render.
    const { 
        reportData = [], 
        pagination = null, 
        loading = false, 
        error = null 
    } = useSelector((state: RootState) => state.customReports) || {};
    
    const [payload, setPayload] = useState<ReportRequestPayload>({
        reportType: '',
        fields: [],
        filters: {},
        includeAttendees: false,
        attendeeFields: [],
        attendeeFilters: {},
        pagination: { page: 1, limit: 25 },
    });

    const handleReportTypeChange = (value: 'beneficiary' | 'training' | '') => {
        dispatch(clearReportData());
        setPayload({
            reportType: value,
            fields: [],
            filters: {},
            includeAttendees: false,
            attendeeFields: [],
            attendeeFilters: {},
            pagination: { page: 1, limit: 25 },
        });
    };

    const handleGenerateReport = () => {
        if (!payload.reportType || payload.fields.length === 0) {
            alert('Please select a report type and specify at least one field.');
            return;
        }
        const newPayload = { ...payload, pagination: { ...payload.pagination, page: 1 } };
        setPayload(newPayload);
        dispatch(fetchCustomReport(newPayload));
    };
    
    const handlePageChange = (direction: 'next' | 'prev') => {
        if (!pagination) return;
        const currentPage = payload.pagination?.page || 1;
        const newPage = direction === 'next' ? currentPage + 1 : currentPage - 1;

        if (newPage > 0 && newPage <= pagination.totalPages) {
            const newPayload = { ...payload, pagination: { ...payload.pagination!, page: newPage } };
            setPayload(newPayload);
            dispatch(fetchCustomReport(newPayload));
        }
    };

    const columns = reportData.length > 0 ? Object.keys(reportData[0]) : [];

    const renderCell = (data: any) => {
        if (Array.isArray(data)) {
            return `[${data.length} Attendees]`;
        }
        if (typeof data === 'object' && data !== null) {
            return data.Name_of_Household_head || JSON.stringify(data);
        }
        return data;
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Custom Report Builder</CardTitle>
                    <CardDescription>Select a report type and configure your parameters to generate a report.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label>1. Select Report Type</Label>
                        <Select onValueChange={handleReportTypeChange} value={payload.reportType}>
                            <SelectTrigger><SelectValue placeholder="Select a report type..." /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="beneficiary">Beneficiary Report</SelectItem>
                                <SelectItem value="training">Training Report</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {payload.reportType === 'beneficiary' && <BeneficiaryReportBuilder payload={payload} setPayload={setPayload} />}
                    {payload.reportType === 'training' && <TrainingReportBuilder payload={payload} setPayload={setPayload} />}

                    <Button onClick={handleGenerateReport} disabled={loading || !payload.reportType}>
                        {loading ? 'Generating...' : 'Generate Report'}
                    </Button>
                </CardContent>
            </Card>

            {error && <div className="text-red-500 p-4 bg-red-50 rounded-lg">{error}</div>}

            {reportData.length > 0 && pagination && (
                <Card>
                    <CardHeader>
                        <CardTitle>Report Results</CardTitle>
                        <CardDescription>
                            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total results)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow>{columns.map(col => <TableHead key={col}>{col.replace(/_/g, ' ')}</TableHead>)}</TableRow></TableHeader>
                            <TableBody>
                                {reportData.map((row, index) => (
                                    <TableRow key={index}>
                                        {columns.map(col => <TableCell key={col}>{renderCell(row[col])}</TableCell>)}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        
                        <div className="flex items-center justify-end space-x-2 py-4">
                            <Button variant="outline" size="sm" onClick={() => handlePageChange('prev')} disabled={pagination.page <= 1 || loading}>
                                <ChevronLeft className="h-4 w-4" /> Previous
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handlePageChange('next')} disabled={pagination.page >= pagination.totalPages || loading}>
                                Next <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default CustomReports;