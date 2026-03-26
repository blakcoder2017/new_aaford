import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { AIInsight } from '../../services/geminiAI';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  RefreshCw, 
  Lightbulb, 
  BarChart3, 
  ChevronUp, 
  ChevronDown,
  Sparkles,
  Target,
  Clock
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AIInsightsPanelProps {
  onRefresh: () => void;
}

const AIInsightsPanel: React.FC<AIInsightsPanelProps> = ({ onRefresh }) => {
  const { insights, loading, error, lastUpdated } = useSelector((state: RootState) => state.aiInsights);
  const [isExpanded, setIsExpanded] = useState(true);
  const [animateMetrics, setAnimateMetrics] = useState(false);

  React.useEffect(() => {
    if (insights) {
      setAnimateMetrics(true);
      const timer = setTimeout(() => setAnimateMetrics(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [insights]);

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'positive':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'negative':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Minus className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'positive':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'negative':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
    }
  };

  const formatLastUpdated = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Brain className="w-8 h-8 text-blue-600 animate-pulse" />
              <Sparkles className="w-4 h-4 text-purple-500 absolute -top-1 -right-1 animate-bounce" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <div className="h-4 bg-blue-200 rounded animate-pulse w-48"></div>
                <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
              </div>
              <div className="h-3 bg-blue-100 rounded animate-pulse w-full mb-2"></div>
              <div className="h-3 bg-blue-100 rounded animate-pulse w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert className="mb-6 border-orange-200 bg-orange-50">
        <Brain className="w-4 h-4" />
        <AlertDescription className="flex items-center justify-between">
          <span>AI Analysis temporarily unavailable. Using cached insights.</span>
          <Button variant="outline" size="sm" onClick={onRefresh} className="ml-4">
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!insights) {
    return (
      <Card className="mb-6 bg-gradient-to-r from-gray-50 to-blue-50 border-gray-200">
        <CardContent className="p-6 text-center">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">AI insights will appear here once data is analyzed</p>
          <Button onClick={onRefresh} variant="outline">
            <Sparkles className="w-4 h-4 mr-2" />
            Generate AI Analysis
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 border-blue-200 shadow-lg overflow-hidden">
      <CardHeader className="bg-white/70 backdrop-blur-sm border-b border-blue-100">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-3 text-lg font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            <div className="relative">
              <Brain className="w-6 h-6 text-blue-600" />
              <Sparkles className="w-3 h-3 text-purple-500 absolute -top-1 -right-1 animate-pulse" />
            </div>
            <span>AI Program Analysis</span>
            {getTrendIcon(insights.trend)}
          </CardTitle>
          <div className="flex items-center space-x-2">
            {lastUpdated && (
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="w-3 h-3 mr-1" />
                {formatLastUpdated(lastUpdated)}
              </div>
            )}
            <Badge 
              variant="secondary" 
              className="text-xs font-medium bg-blue-100 text-blue-700 border-blue-200"
            >
              {Math.round(insights.confidence * 100)}% Confidence
            </Badge>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
              className="hover:bg-blue-100"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onRefresh}
              className="hover:bg-blue-100"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Main Insight */}
          <div className="space-y-3">
            <h3 className="text-xl font-semibold text-gray-900 flex items-center">
              <Target className="w-5 h-5 mr-2 text-blue-600" />
              {insights.title}
            </h3>
            <p className="text-gray-700 leading-relaxed">{insights.description}</p>
          </div>

          {isExpanded && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Key Metrics */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center">
                  <BarChart3 className="w-4 h-4 mr-2 text-green-600" />
                  Key Metrics
                </h4>
                <div className="space-y-3">
                  {insights.keyMetrics.map((metric, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg bg-white/70 border border-green-100 shadow-sm transition-all duration-500 ${
                        animateMetrics ? 'animate-bounce' : ''
                      }`}
                      style={{ animationDelay: `${index * 150}ms` }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-gray-700 leading-relaxed">{metric}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 flex items-center">
                  <Lightbulb className="w-4 h-4 mr-2 text-amber-600" />
                  AI Recommendations
                </h4>
                <div className="space-y-3">
                  {insights.recommendations.map((recommendation, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg bg-white/70 border border-amber-100 shadow-sm transition-all duration-500 ${
                        animateMetrics ? 'animate-pulse' : ''
                      }`}
                      style={{ animationDelay: `${index * 200}ms` }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-gray-700 leading-relaxed">{recommendation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Trend Indicator */}
          <div className={`p-4 rounded-lg border-2 ${getTrendColor(insights.trend)} transition-all duration-300`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getTrendIcon(insights.trend)}
                <span className="font-medium">
                  Program Trend: {insights.trend.charAt(0).toUpperCase() + insights.trend.slice(1)}
                </span>
              </div>
              <div className="text-sm opacity-80">
                Based on current data patterns
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AIInsightsPanel; 