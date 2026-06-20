export interface ProConItem {
  id: string;
  text: string;
  category: string;
  defaultWeight: number; // 1-5 rating of relevance
  userWeight?: number;   // User can adjust this in the UI
}

export interface OptionProsCons {
  option: string;
  pros: ProConItem[];
  cons: ProConItem[];
}

export interface SWOTAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface ComparisonCriterion {
  criterionName: string;
  description: string;
  ratings: {
    option: string;
    description: string;
    score: number; // 1-5 score where higher is better for that option
  }[];
}

export interface DecisionRecommendation {
  recommendedOption: string;
  confidenceScore: number; // 1 to 100
  tiebreakerReason: string; // The core reason that tips the scale
  nextSteps: string[];
}

export interface DecisionAnalysis {
  id: string;
  title: string;
  createdAt: string;
  options: string[];
  recommendation: DecisionRecommendation;
  prosCons: OptionProsCons[];
  swot: SWOTAnalysis;
  comparisonTable: ComparisonCriterion[];
  userGoal?: string; // Optional context about what is most important to user
}

export interface DecisionHistoryItem {
  id: string;
  title: string;
  createdAt: string;
  options: string[];
  recommendedOption: string;
  analysis: DecisionAnalysis;
  userNotes?: string;
}
