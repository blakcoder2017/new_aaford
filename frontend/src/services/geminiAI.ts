interface DashboardData {
  totalBeneficiaries: number;
  totalHouseholds: number;
  totalCommunityInstitutions: number;
  totalUniqueBeneficiariesTrained: number;
  participationBySex: Array<{ sex: string; total_participants: number }>;
  participationByAgeGroup: Array<{ age_group: string; total_participants: number }>;
  programBreakdown: Array<{ name: string; value: number }>;
  totalUsers: number;
}

interface AIInsight {
  title: string;
  description: string;
  keyMetrics: string[];
  recommendations: string[];
  trend: 'positive' | 'neutral' | 'negative';
  confidence: number;
}

class GeminiAIService {
  private apiKey: string | null = null;
  private baseURL = 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent';

  constructor() {
    // To enable actual Gemini AI integration:
    // 1. Get your API key from: https://makersuite.google.com/app/apikey
    // 2. Create a .env file in the project root
    // 3. Add: VITE_GEMINI_API_KEY=your_actual_api_key_here
    // 4. Uncomment the actual API call in generateDashboardInsights method
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || null;
  }

  /**
   * Generate AI insights from dashboard data
   */
  async generateDashboardInsights(data: DashboardData): Promise<AIInsight> {
    try {
      // Using real Gemini AI integration
      console.log('Generating AI insights using Gemini API...');
      
      // If no API key, return mock insights for demo
      if (!this.apiKey || this.apiKey.trim() === '') {
        console.warn('No Gemini API key found, using mock insights');
        return this.generateMockInsights(data);
      }

      const prompt = this.buildAnalysisPrompt(data);
      
      const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: prompt
            }]
          }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API Error Details:', {
          status: response.status,
          statusText: response.statusText,
          url: this.baseURL,
          error: errorText
        });
        
        // If it's a 404, try alternative model names
        if (response.status === 404) {
          console.log('Trying alternative Gemini model names...');
          return await this.tryAlternativeModels(prompt, data);
        }
        
        throw new Error(`Gemini API error: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (!generatedText) {
        throw new Error('No content generated from Gemini AI');
      }

      console.log('✅ Successfully generated AI insights using Gemini API');
      return this.parseAIResponse(generatedText, data);
      
    } catch (error) {
      console.warn('Gemini AI service error, falling back to mock insights:', error);
      return this.generateMockInsights(data);
    }
  }

  /**
   * Try alternative Gemini model names if the primary one fails
   */
  private async tryAlternativeModels(prompt: string, data: DashboardData): Promise<AIInsight> {
    const alternativeModels = [
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent',
      'https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent',
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent'
    ];

    for (const altURL of alternativeModels) {
      try {
        console.log(`Trying alternative model: ${altURL}`);
        
        const response = await fetch(`${altURL}?key=${this.apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: prompt
              }]
            }]
          })
        });

        if (response.ok) {
          const result = await response.json();
          const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
          
          if (generatedText) {
            console.log(`✅ Successfully connected with alternative model: ${altURL}`);
            // Update the working URL for future requests
            this.baseURL = altURL;
            return this.parseAIResponse(generatedText, data);
          }
        } else {
          const errorText = await response.text();
          console.log(`❌ Alternative model failed: ${response.status} - ${errorText}`);
        }
      } catch (error) {
        console.log(`❌ Alternative model error:`, error);
        continue;
      }
    }
    
    // If all alternatives fail, throw error to trigger fallback
    throw new Error('All Gemini model alternatives failed');
  }

  /**
   * Build a comprehensive analysis prompt for Gemini AI
   */
  private buildAnalysisPrompt(data: DashboardData): string {
    const totalParticipation = data.participationBySex.reduce((sum, item) => sum + item.total_participants, 0);
    const femaleParticipation = data.participationBySex.find(item => item.sex === 'Female')?.total_participants || 0;
    const maleParticipation = data.participationBySex.find(item => item.sex === 'Male')?.total_participants || 0;
    const genderRatio = totalParticipation > 0 ? (femaleParticipation / totalParticipation * 100).toFixed(1) : 0;

    return `
You are an expert data analyst for The AAFORD Project in Ghana. Analyze the following dashboard metrics and provide actionable insights:

## Program Overview:
- Total Beneficiaries: ${data.totalBeneficiaries.toLocaleString()}
- Total Households: ${data.totalHouseholds.toLocaleString()}
- Community Institutions: ${data.totalCommunityInstitutions}
- Unique Beneficiaries Trained: ${data.totalUniqueBeneficiariesTrained.toLocaleString()}
- System Users: ${data.totalUsers}

## Gender Participation:
${data.participationBySex.map(item => `- ${item.sex}: ${item.total_participants.toLocaleString()} (${((item.total_participants / totalParticipation) * 100).toFixed(1)}%)`).join('\n')}

## Age Group Distribution:
${data.participationByAgeGroup.map(item => `- ${item.age_group}: ${item.total_participants.toLocaleString()}`).join('\n')}

## Program Components:
${data.programBreakdown.map(item => `- ${item.name}: ${item.value}`).join('\n')}

Please provide a comprehensive analysis in the following JSON format:
{
  "title": "Brief headline summarizing key finding",
  "description": "2-3 sentence overview of program performance and main insights",
  "keyMetrics": ["3-4 key numerical insights with context"],
  "recommendations": ["3-4 actionable recommendations for program improvement"],
  "trend": "positive|neutral|negative",
  "confidence": 0.85
}

Focus on:
1. Gender inclusion and balance
2. Age group representation and targeting
3. Scale and reach effectiveness
4. Training program efficiency
5. Areas for improvement and growth opportunities

Provide specific, data-driven insights that would be valuable for program managers and stakeholders.
`;
  }

  /**
   * Parse AI response and structure it
   */
  private parseAIResponse(response: string, data: DashboardData): AIInsight {
    try {
      // Try to extract JSON from the response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          title: parsed.title || "Program Performance Analysis",
          description: parsed.description || "Analysis of current program metrics and performance indicators.",
          keyMetrics: Array.isArray(parsed.keyMetrics) ? parsed.keyMetrics : [],
          recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
          trend: parsed.trend || 'neutral',
          confidence: parsed.confidence || 0.8
        };
      }
    } catch (error) {
      console.warn('Failed to parse AI response as JSON, using fallback');
    }

    // Fallback: parse plain text response
    return this.parseTextResponse(response, data);
  }

  /**
   * Parse plain text AI response
   */
  private parseTextResponse(response: string, data: DashboardData): AIInsight {
    const lines = response.split('\n').filter(line => line.trim());
    
    return {
      title: "AI-Generated Program Analysis",
      description: lines.slice(0, 2).join(' ') || "Comprehensive analysis of program performance and beneficiary engagement metrics.",
      keyMetrics: this.extractKeyMetrics(data),
      recommendations: lines.filter(line => 
        line.toLowerCase().includes('recommend') || 
        line.toLowerCase().includes('suggest') ||
        line.toLowerCase().includes('should')
      ).slice(0, 4),
      trend: this.determineTrend(data),
      confidence: 0.75
    };
  }

  /**
   * Generate mock insights for demo/fallback
   */
  private generateMockInsights(data: DashboardData): AIInsight {
    const totalParticipation = data.participationBySex.reduce((sum, item) => sum + item.total_participants, 0);
    const femaleParticipation = data.participationBySex.find(item => item.sex === 'Female')?.total_participants || 0;
    const maleParticipation = data.participationBySex.find(item => item.sex === 'Male')?.total_participants || 0;
    const femalePercentage = totalParticipation > 0 ? (femaleParticipation / totalParticipation * 100) : 0;
    
    const trainingEfficiency = data.totalBeneficiaries > 0 ? (data.totalUniqueBeneficiariesTrained / data.totalBeneficiaries * 100) : 0;
    const avgBeneficiariesPerHousehold = data.totalHouseholds > 0 ? (data.totalBeneficiaries / data.totalHouseholds) : 0;
    const institutionCoverage = data.totalCommunityInstitutions;

    // Dynamic title based on performance
    let title: string;
    let trend: 'positive' | 'neutral' | 'negative';
    
    if (trainingEfficiency > 75 && femalePercentage > 45) {
      title = "📈 Exceptional Program Performance with Balanced Participation";
      trend = 'positive';
    } else if (trainingEfficiency > 50 && femalePercentage > 35) {
      title = "🎯 Strong Program Progress with Expansion Opportunities";
      trend = 'positive';
    } else if (trainingEfficiency > 30) {
      title = "⚡ Growing Program Impact with Room for Enhancement";
      trend = 'neutral';
    } else {
      title = "🔄 Early Stage Program with Significant Potential";
      trend = 'neutral';
    }

    // Dynamic description
    const description = `The AFFORD agricultural development program demonstrates ${trainingEfficiency > 60 ? 'excellent' : trainingEfficiency > 40 ? 'good' : 'moderate'} reach with ${data.totalBeneficiaries.toLocaleString()} beneficiaries across ${data.totalHouseholds.toLocaleString()} households. With ${trainingEfficiency.toFixed(1)}% training participation rate and ${femalePercentage.toFixed(1)}% female involvement, the program shows ${trend === 'positive' ? 'strong momentum' : 'steady growth potential'} in community engagement.`;

    // Dynamic key metrics
    const keyMetrics = [
      `🎯 ${trainingEfficiency.toFixed(1)}% training participation rate (${data.totalUniqueBeneficiariesTrained.toLocaleString()} trained)`,
      `👥 ${femalePercentage.toFixed(1)}% female participation (${femaleParticipation.toLocaleString()} women)`,
      `🏠 ${avgBeneficiariesPerHousehold.toFixed(1)} average beneficiaries per household`,
      `🏛️ ${institutionCoverage} community institutions actively engaged`,
      `📊 ${totalParticipation.toLocaleString()} total active participants in programs`
    ];

    // Dynamic recommendations based on data
    const recommendations = [];
    
    if (trainingEfficiency < 70) {
      recommendations.push(`🚀 Scale training programs to reach ${(70 - trainingEfficiency).toFixed(1)}% more beneficiaries`);
    }
    
    if (femalePercentage < 45) {
      recommendations.push(`👩‍🌾 Enhance women's participation through targeted outreach (current: ${femalePercentage.toFixed(1)}%)`);
    }
    
    if (avgBeneficiariesPerHousehold < 2) {
      recommendations.push("🏠 Explore household-level interventions to increase family engagement");
    }
    
    if (institutionCoverage < 10) {
      recommendations.push("🤝 Strengthen partnerships with more community institutions for wider reach");
    }
    
    recommendations.push("📈 Implement impact tracking systems to measure post-training outcomes");
    recommendations.push("🔄 Establish peer-to-peer learning networks among beneficiaries");

    return {
      title,
      description,
      keyMetrics,
      recommendations: recommendations.slice(0, 4), // Limit to 4 recommendations
      trend,
      confidence: Math.min(0.95, 0.7 + (trainingEfficiency / 200) + (Math.min(femalePercentage, 50) / 100))
    };
  }

  /**
   * Extract key metrics from data
   */
  private extractKeyMetrics(data: DashboardData): string[] {
    const totalParticipation = data.participationBySex.reduce((sum, item) => sum + item.total_participants, 0);
    const femaleParticipation = data.participationBySex.find(item => item.sex === 'Female')?.total_participants || 0;
    
    return [
      `${data.totalBeneficiaries.toLocaleString()} total beneficiaries registered`,
      `${totalParticipation.toLocaleString()} active participants in training programs`,
      `${((femaleParticipation / totalParticipation) * 100).toFixed(1)}% female participation rate`,
      `${data.totalCommunityInstitutions} community institutions engaged`
    ];
  }

  /**
   * Determine overall trend based on data
   */
  private determineTrend(data: DashboardData): 'positive' | 'neutral' | 'negative' {
    const totalParticipation = data.participationBySex.reduce((sum, item) => sum + item.total_participants, 0);
    const trainingRate = data.totalBeneficiaries > 0 ? (totalParticipation / data.totalBeneficiaries) : 0;
    
    if (trainingRate > 0.7 && data.totalCommunityInstitutions > 10) {
      return 'positive';
    } else if (trainingRate > 0.4) {
      return 'neutral';
    } else {
      return 'negative';
    }
  }
}

export const geminiAI = new GeminiAIService();
export type { AIInsight, DashboardData }; 