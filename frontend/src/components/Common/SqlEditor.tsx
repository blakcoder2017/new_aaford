import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchDatabaseSchema,
  executeSQLQuery,
  exportQueryResults,
  getQueryExecutionPlan,
  clearQueryResult,
  clearExecutionPlan,
  resetSqlEditor
} from '../../store/slices/sqlEditorSlice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Play,
  Download,
  Database,
  Table as TableIcon,
  Eye,
  BarChart3,
  LineChart,
  PieChart,
  ChevronDown,
  ChevronRight,
  Info,
  AlertCircle,
  Clock,
  RefreshCw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart as RechartsLineChart, Line, PieChart as RechartsPieChart, Pie, Cell
} from 'recharts';

const SqlEditor: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    schema,
    allowedTables,
    sampleQueries,
    queryResult,
    executionPlan,
    loading,
    error,
    schemaLoading,
    schemaError
  } = useSelector((state: RootState) => state.sqlEditor);

  const [sqlQuery, setSqlQuery] = useState('');
  const [expandedTables, setExpandedTables] = useState<string[]>([]);
  const [queryLimit, setQueryLimit] = useState(1000);
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>('bar');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    dispatch(fetchDatabaseSchema());
  }, [dispatch]);

  const validateClientSideQuery = (query: string): string | null => {
    const trimmedQuery = query.trim().toUpperCase();
    
    // Check if query starts with SELECT
    if (!trimmedQuery.startsWith('SELECT')) {
      return 'Only SELECT queries are allowed for security reasons.';
    }
    
    // Check for potentially dangerous keywords
    const dangerousKeywords = ['DROP', 'DELETE', 'INSERT', 'UPDATE', 'ALTER', 'CREATE', 'TRUNCATE'];
    for (const keyword of dangerousKeywords) {
      if (trimmedQuery.includes(keyword)) {
        return `Keyword '${keyword}' is not allowed for security reasons.`;
      }
    }
    
    // Check for basic syntax issues
    if (trimmedQuery.includes('SELECT SELECT')) {
      return 'Multiple SELECT keywords detected. Check your query syntax.';
    }
    
    // Check for unmatched quotes
    const singleQuotes = (query.match(/'/g) || []).length;
    const doubleQuotes = (query.match(/"/g) || []).length;
    if (singleQuotes % 2 !== 0) {
      return 'Unmatched single quotes detected. Make sure all quotes are properly closed.';
    }
    if (doubleQuotes % 2 !== 0) {
      return 'Unmatched double quotes detected. Make sure all quotes are properly closed.';
    }
    
    // Check for unmatched parentheses
    const openParens = (query.match(/\(/g) || []).length;
    const closeParens = (query.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
      return 'Unmatched parentheses detected. Make sure all parentheses are properly balanced.';
    }
    
    return null; // No errors found
  };

  const handleExecuteQuery = () => {
    if (!sqlQuery.trim()) return;
    
    // Client-side validation
    const validationError = validateClientSideQuery(sqlQuery);
    if (validationError) {
      // Create a client-side error that matches our enhanced error format
      const clientError = {
        message: validationError,
        type: 'CLIENT_VALIDATION_ERROR',
        originalError: 'Client-side validation failed',
        suggestions: [
          'Review the SQL syntax guidelines',
          'Use only SELECT statements',
          'Check quotes and parentheses are properly balanced'
        ],
        timestamp: new Date().toISOString(),
        query: sqlQuery
      };
      
      // Set the error in the Redux store
      dispatch({
        type: 'sqlEditor/executeSQLQuery/rejected',
        payload: JSON.stringify(clientError)
      });
      return;
    }
    
    dispatch(executeSQLQuery({ query: sqlQuery, limit: queryLimit }));
  };

  const handleExplainQuery = () => {
    if (!sqlQuery.trim()) return;
    dispatch(getQueryExecutionPlan(sqlQuery));
  };

  const handleExportResults = (format: 'csv' = 'csv') => {
    if (!sqlQuery.trim()) return;
    dispatch(exportQueryResults({ query: sqlQuery, format }));
  };

  const insertSampleQuery = (query: string) => {
    setSqlQuery(query);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const insertTableName = (tableName: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newQuery = sqlQuery.substring(0, start) + tableName + sqlQuery.substring(end);
    setSqlQuery(newQuery);
    
    // Set cursor position after the inserted table name
    setTimeout(() => {
      textarea.setSelectionRange(start + tableName.length, start + tableName.length);
      textarea.focus();
    }, 0);
  };

  const toggleTableExpansion = (tableName: string) => {
    setExpandedTables(prev =>
      prev.includes(tableName)
        ? prev.filter(t => t !== tableName)
        : [...prev, tableName]
    );
  };

  const renderQueryResults = () => {
    if (!queryResult) return null;

    const { results, columns, summary } = queryResult;

    if (results.length === 0) {
      return (
        <div className="text-center py-8">
          <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No results found</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {/* Summary */}
        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <TableIcon className="w-4 h-4" />
            {summary.rowCount} rows
          </div>
          <div className="flex items-center gap-1">
            <Database className="w-4 h-4" />
            {summary.columnCount} columns
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {summary.executionTime}
          </div>
        </div>

        {/* Results Table */}
        <div className="border rounded-lg">
          <ScrollArea className="h-96 w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  {columns.map((col) => (
                    <TableHead key={col} className="whitespace-nowrap">
                      {col}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((row, index) => (
                  <TableRow key={index}>
                    {columns.map((col) => (
                      <TableCell key={col} className="whitespace-nowrap">
                        {row[col] !== null && row[col] !== undefined 
                          ? String(row[col]) 
                          : <span className="text-gray-400">NULL</span>
                        }
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </div>
      </div>
    );
  };

  const renderChart = () => {
    if (!queryResult || queryResult.results.length === 0) return null;

    const { results, columns } = queryResult;
    
    // Simple chart logic - assumes first column is category, second is value
    if (columns.length < 2) return null;

    const chartData = results.slice(0, 20).map((row, index) => ({
      name: String(row[columns[0]] || `Item ${index + 1}`),
      value: Number(row[columns[1]]) || 0,
      ...row
    }));

    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#F97316', '#06B6D4', '#84CC16'];

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        );
      
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <RechartsLineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} />
            </RechartsLineChart>
          </ResponsiveContainer>
        );
      
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </RechartsPieChart>
          </ResponsiveContainer>
        );
      
      default:
        return null;
    }
  };

  const renderExecutionPlan = () => {
    if (!executionPlan) return null;

    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Query Execution Plan</h3>
        <div className="bg-gray-50 p-4 rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                {Object.keys(executionPlan.executionPlan[0] || {}).map((key) => (
                  <TableHead key={key}>{key}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {executionPlan.executionPlan.map((row, index) => (
                <TableRow key={index}>
                  {Object.values(row).map((value, idx) => (
                    <TableCell key={idx}>{String(value)}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-screen max-h-[90vh]">
      {/* Schema Sidebar */}
      <div className="lg:col-span-1">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Database Schema
            </CardTitle>
            <CardDescription>
              Click on tables and columns to insert them
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              {schemaLoading && (
                <div className="flex items-center justify-center p-4">
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  Loading schema...
                </div>
              )}
              
              {schemaError && (
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>{schemaError}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                {Object.entries(schema).map(([tableName, table]) => (
                  <Collapsible
                    key={tableName}
                    open={expandedTables.includes(tableName)}
                    onOpenChange={() => toggleTableExpansion(tableName)}
                  >
                    <CollapsibleTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full justify-start p-2 h-auto"
                      >
                        {expandedTables.includes(tableName) ? (
                          <ChevronDown className="w-4 h-4 mr-2" />
                        ) : (
                          <ChevronRight className="w-4 h-4 mr-2" />
                        )}
                        <TableIcon className="w-4 h-4 mr-2" />
                        <span className="font-medium">{table.displayName}</span>
                      </Button>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="ml-6 space-y-1">
                      {table.columns.map((column) => (
                        <Button
                          key={column.name}
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start p-1 h-auto text-left"
                          onClick={() => insertTableName(`${tableName}.${column.name}`)}
                        >
                          <div className="flex flex-col items-start">
                            <span className="text-sm">{column.name}</span>
                            <div className="flex gap-1 text-xs text-gray-500">
                              <Badge variant="outline" className="text-xs">
                                {column.type}
                              </Badge>
                              {column.key && (
                                <Badge variant="secondary" className="text-xs">
                                  {column.key}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </Button>
                      ))}
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>

              {/* Sample Queries */}
              {sampleQueries.length > 0 && (
                <div className="mt-6 space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Sample Queries</h4>
                  {sampleQueries.map((query, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="w-full text-left h-auto p-2"
                      onClick={() => insertSampleQuery(query)}
                    >
                      <span className="text-xs font-mono break-all">
                        {query.substring(0, 60)}...
                      </span>
                    </Button>
                  ))}
                </div>
              )}

              {/* SQL Syntax Help */}
              <Collapsible className="mt-6">
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-start p-2 h-auto">
                    <Info className="w-4 h-4 mr-2" />
                    <span className="font-medium">SQL Syntax Help</span>
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-3 text-xs text-gray-600">
                  <div className="p-3 bg-blue-50 rounded border">
                    <h5 className="font-semibold text-blue-800 mb-2">Basic Query Structure:</h5>
                    <pre className="text-blue-700 font-mono whitespace-pre-wrap">
{`SELECT column1, column2
FROM table_name
WHERE condition
GROUP BY column
ORDER BY column
LIMIT number;`}
                    </pre>
                  </div>
                  
                  <div className="p-3 bg-green-50 rounded border">
                    <h5 className="font-semibold text-green-800 mb-2">Common Functions:</h5>
                    <ul className="space-y-1 text-green-700">
                      <li>• <code>COUNT(*)</code> - Count rows</li>
                      <li>• <code>SUM(column)</code> - Sum values</li>
                      <li>• <code>AVG(column)</code> - Average values</li>
                      <li>• <code>MAX(column)</code> - Maximum value</li>
                      <li>• <code>MIN(column)</code> - Minimum value</li>
                    </ul>
                  </div>
                  
                  <div className="p-3 bg-yellow-50 rounded border">
                    <h5 className="font-semibold text-yellow-800 mb-2">Tips:</h5>
                    <ul className="space-y-1 text-yellow-700">
                      <li>• Use single quotes for strings: <code>'value'</code></li>
                      <li>• Use LIMIT to restrict results</li>
                      <li>• Click table/column names to insert them</li>
                      <li>• Only SELECT queries are allowed</li>
                    </ul>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Main Editor and Results */}
      <div className="lg:col-span-3 space-y-6">
        {/* SQL Editor */}
        <Card>
          <CardHeader>
            <CardTitle>SQL Query Editor</CardTitle>
            <CardDescription>
              Write and execute SQL queries. Only SELECT statements are allowed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sql-query">SQL Query</Label>
              <Textarea
                ref={textareaRef}
                id="sql-query"
                placeholder="SELECT * FROM Beneficiaries LIMIT 10;"
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                className="font-mono text-sm h-32 sql-editor"
                style={{
                  background: 'linear-gradient(90deg, #f8f9fa 0%, #ffffff 100%)',
                }}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="limit">Limit</Label>
                <Input
                  id="limit"
                  type="number"
                  value={queryLimit}
                  onChange={(e) => setQueryLimit(Number(e.target.value))}
                  className="w-20"
                  min="1"
                  max="5000"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={handleExecuteQuery} 
                disabled={loading || !sqlQuery.trim()}
                className="flex-1"
              >
                <Play className="w-4 h-4 mr-2" />
                {loading ? 'Executing...' : 'Execute Query'}
              </Button>
              <Button 
                variant="outline"
                onClick={handleExplainQuery} 
                disabled={loading || !sqlQuery.trim()}
              >
                <Eye className="w-4 h-4 mr-2" />
                Explain
              </Button>
              <Button 
                variant="outline"
                onClick={() => handleExportResults('csv')} 
                disabled={loading || !queryResult}
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              {error && (
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={() => dispatch(clearQueryResult())}
                  className="text-red-600 hover:text-red-700"
                >
                  Clear Error
                </Button>
              )}
            </div>

            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="w-4 h-4" />
                <div className="space-y-3">
                  {(() => {
                    try {
                      const parsedError = JSON.parse(error);
                      if (parsedError.message && parsedError.type) {
                        return (
                          <div>
                            <AlertDescription className="font-semibold text-base">
                              {parsedError.message}
                            </AlertDescription>
                            
                            {parsedError.suggestions && parsedError.suggestions.length > 0 && (
                              <div className="mt-3">
                                <p className="text-sm font-medium mb-2">💡 Suggestions:</p>
                                <ul className="text-sm space-y-1 ml-4">
                                  {parsedError.suggestions.map((suggestion: string, index: number) => (
                                    <li key={index} className="flex items-start gap-2">
                                      <span className="text-blue-600 mt-0.5">•</span>
                                      <span>{suggestion}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            <details className="mt-3">
                              <summary className="text-sm font-medium cursor-pointer hover:text-red-700">
                                🔍 Technical Details
                              </summary>
                              <div className="mt-2 p-3 bg-red-50 rounded border text-sm">
                                <p><strong>Error Type:</strong> {parsedError.type}</p>
                                <p><strong>Original Error:</strong> {parsedError.originalError}</p>
                                <p><strong>Timestamp:</strong> {new Date(parsedError.timestamp).toLocaleString()}</p>
                                {parsedError.query && (
                                  <div className="mt-2">
                                    <strong>Query:</strong>
                                    <pre className="mt-1 p-2 bg-white rounded border font-mono text-xs overflow-auto">
                                      {parsedError.query}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </details>
                          </div>
                        );
                      }
                    } catch {
                      // Fallback to simple error display
                    }
                    return <AlertDescription>{error}</AlertDescription>;
                  })()}
                </div>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {(queryResult || executionPlan) && (
          <Card>
            <CardContent className="p-0">
              <Tabs defaultValue="results" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="results" className="flex-1">
                    <TableIcon className="w-4 h-4 mr-2" />
                    Results
                  </TabsTrigger>
                  <TabsTrigger value="chart" className="flex-1" disabled={!queryResult}>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Chart
                  </TabsTrigger>
                  <TabsTrigger value="plan" className="flex-1" disabled={!executionPlan}>
                    <Eye className="w-4 h-4 mr-2" />
                    Execution Plan
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="results" className="p-6">
                  {renderQueryResults()}
                </TabsContent>

                <TabsContent value="chart" className="p-6">
                  <div className="space-y-4">
                    <div className="flex gap-2">
                      <Button
                        variant={chartType === 'bar' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setChartType('bar')}
                      >
                        <BarChart3 className="w-4 h-4 mr-2" />
                        Bar
                      </Button>
                      <Button
                        variant={chartType === 'line' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setChartType('line')}
                      >
                        <LineChart className="w-4 h-4 mr-2" />
                        Line
                      </Button>
                      <Button
                        variant={chartType === 'pie' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setChartType('pie')}
                      >
                        <PieChart className="w-4 h-4 mr-2" />
                        Pie
                      </Button>
                    </div>
                    {renderChart()}
                  </div>
                </TabsContent>

                <TabsContent value="plan" className="p-6">
                  {renderExecutionPlan()}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default SqlEditor; 