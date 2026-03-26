// newui/src/utils/aiUtils.ts

// A simple utility to get a value safely
const getValue = <T>(value: T | undefined | null, fallback: T = 0 as T): T => (value != null ? value : fallback);

// --- Narrative Generation for Main Dashboard ---
const analyzeMainDashboard = (data: any): string => {
  if (!data || Object.keys(data).length === 0) return 'No data available for analysis. The dashboard is awaiting data.';

  const beneficiaryCount = getValue(data.totalBeneficiaries);
  const householdCount = getValue(data.totalHouseholds);
  const institutionCount = getValue(data.totalCommunityInstitutions);
  const trainingCount = getValue(data.totalTrainings);
  const districtCount = getValue(data.geographicalCoverage?.districts);

  let narrative = `This dashboard provides a comprehensive overview of the program's reach and activities.\n\n`;
  
  narrative += `The program currently supports a significant population of ${beneficiaryCount} beneficiaries across ${householdCount} households. `;
  if(householdCount > 0) {
    const beneficiariesPerHousehold = (beneficiaryCount / householdCount).toFixed(1);
    narrative += `This indicates an average of ${beneficiariesPerHousehold} beneficiaries per household, suggesting a strong focus on family units.\n\n`;
  }

  narrative += `Community engagement is a key pillar, with ${institutionCount} registered community institutions. These institutions form the backbone of local implementation. `;
  narrative += `To empower beneficiaries, ${trainingCount} training sessions have been conducted, covering various essential topics.\n\n`;
  
  narrative += `Geographically, the program's footprint extends across ${districtCount} districts, demonstrating a wide-ranging and impactful presence.`;
  
  return narrative;
};

// --- Narrative Generation for Training Dashboard ---
const analyzeTrainingDashboard = (data: any): string => {
  if (!data || Object.keys(data).length === 0) return 'No training data available for analysis.';

  const totalTrainings = getValue(data.totalTrainings);
  const totalParticipants = getValue(data.totalParticipants);
  const mostCommonType = getValue(data.mostCommonTrainingType, 'N/A');
  
  let narrative = `The training dashboard reveals key trends in capacity-building efforts.\n\n`;
  
  narrative += `A total of ${totalTrainings} training sessions have been successfully conducted, reaching ${totalParticipants} participants. `;
  if (totalTrainings > 0) {
      const avgParticipants = (totalParticipants / totalTrainings).toFixed(1);
      narrative += `The average session size is ${avgParticipants} participants, suggesting an intimate and engaging learning environment.\n\n`;
  }
  
  if (data.trainingsByType && data.trainingsByType.length > 0) {
    const topTraining = data.trainingsByType[0];
    const topTrainingPercentage = ((getValue(topTraining.count) / totalTrainings) * 100).toFixed(0);
    narrative += `A clear trend emerges in the curriculum's focus. The most prominent category is "${mostCommonType}", which constitutes ${topTrainingPercentage}% of all trainings. This highlights a strategic emphasis on this particular skill set.\n\n`;
    
    narrative += 'The full distribution of training types is as follows:\n';
    data.trainingsByType.forEach((t: any) => {
        narrative += `  - ${t.training_type}: ${t.count} sessions\n`;
    });
  }

  return narrative;
};

// --- Narrative Generation for Beneficiary Data ---
const analyzeBeneficiaryData = (data: any[]): string => {
  if (!data || data.length === 0) return 'No beneficiary data available to generate a narrative.';
  
  const total = data.length;
  const maleCount = data.filter(b => b.gender && b.gender.toLowerCase() === 'male').length;
  const femaleCount = total - maleCount;
  const femalePercentage = ((femaleCount / total) * 100).toFixed(0);
  
  const ages = data.map(b => b.age).filter(age => age > 0);
  const avgAge = ages.reduce((acc, age) => acc + age, 0) / ages.length;
  
  const youthCount = ages.filter(age => age <= 35).length;
  const youthPercentage = ((youthCount / total) * 100).toFixed(0);

  let narrative = `An analysis of a sample of ${total} beneficiaries provides a story about the community being served.\n\n`;

  narrative += `A key demographic trend is the strong representation of women, who make up ${femalePercentage}% of the beneficiaries. This underscores the program's commitment to gender inclusivity and empowering women within the community.\n\n`;

  narrative += `The age distribution points towards a predominantly youthful population. With an average age of ${avgAge.toFixed(0)} and approximately ${youthPercentage}% of beneficiaries being 35 or younger, the program is heavily invested in shaping the future of the next generation.\n`;

  return narrative;
};


export const generateAnalysisFromData = (context: string, data: any): Promise<string> => {
  return new Promise(resolve => {
    // Simulate async operation for a better user experience
    setTimeout(() => {
      let result = '';
      switch (context) {
        case 'main_dashboard':
          result = analyzeMainDashboard(data);
          break;
        case 'training_dashboard':
          result = analyzeTrainingDashboard(data);
          break;
        case 'beneficiary_data':
          result = analyzeBeneficiaryData(data);
          break;
        default:
          result = 'Analysis context not recognized.';
      }
      resolve(result);
    }, 1200); // Increased delay for a more "thoughtful" feel
  });
};