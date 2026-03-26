import React, { useState, useEffect } from 'react';
import { BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Skeleton } from '../ui/skeleton';
import { generateAnalysisFromData } from '@/utils/aiUtils';

interface AIInsightGeneratorProps {
  data: any;
  context: string;
}

const AIInsightGenerator: React.FC<AIInsightGeneratorProps> = ({ data, context }) => {
  const [insights, setInsights] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Clear insights when data or context changes
  useEffect(() => {
    setInsights('');
    setError(null);
  }, [data, context]);

  const handleGenerateClick = async () => {
    if (!data) {
        setError("No data available to analyze.");
        return;
    }
    setLoading(true);
    setError(null);
    try {
        const result = await generateAnalysisFromData(context, data);
        setInsights(result);
    } catch (err) {
        setError("An error occurred during analysis.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold text-gray-800">AI-Powered Insights</CardTitle>
        <Button onClick={handleGenerateClick} disabled={loading} size="sm">
          <BrainCircuit className="w-4 h-4 mr-2" />
          {loading ? 'Analyzing...' : 'Generate Analysis'}
        </Button>
      </CardHeader>
      <CardContent>
        {loading && (
            <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </div>
        )}
        {error && <p className="text-red-600 text-sm">{error}</p>}
        {insights && (
          <div className="text-gray-700 text-sm whitespace-pre-wrap font-mono p-4 bg-white rounded-lg border">
            {insights}
          </div>
        )}
        {!loading && !insights && !error && (
            <p className="text-gray-500 text-sm">Click "Generate Analysis" to get key insights on the current data.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default AIInsightGenerator;