import React, { useState, useEffect } from "react";
import { DecisionAnalysis, DecisionHistoryItem } from "./types";
import DecisionForm from "./components/DecisionForm";
import AnalysisResults from "./components/AnalysisResults";
import HistorySidebar from "./components/HistorySidebar";
import {
  BrainCircuit,
  Sparkles,
  Info,
  Scale,
  Plus,
  Compass,
  AlertTriangle,
  Github,
  Globe,
  ChevronRight,
  TrendingDown,
  Activity,
  User,
  Heart,
  HelpCircle
} from "lucide-react";

const DRIFT_EXAMPLES = [
  {
    title: "Startup vs. Corporate Tech Job",
    description: "Should I accept an early-stage, fast-paced GenAI startup offer with premium equity or stay as a Senior Engineer with a stable corporate salary?",
    goal: "Maximizing long-term net worth and hands-on skill growth in AI.",
    options: ["Join Early-Stage Startup", "Stay at Stable Corporate Tech"]
  },
  {
    title: "Buy suburban house vs. Continue city renting",
    description: "Should I purchase a 3-bedroom suburban townhouse with a 30-year fixed mortgage, or continue renting in the city and investing surplus savings in index funds?",
    goal: "Achieving wealth compounding and lifestyle flexibility over the next 5 years.",
    options: ["Buy Suburban House", "Rent & Invest Capital"]
  },
  {
    title: "Switch career path to UX Designer",
    description: "Should I invest 6 months and $5,000 into a comprehensive career transition bootcamp for Product/UX design, or double down on current project management track?",
    goal: "Finding high daily creative fulfillment and remote-flexibility options.",
    options: ["Pivot to UX Bootcamp", "Advance in Project Management"]
  }
];

export default function App() {
  const [history, setHistory] = useState<DecisionHistoryItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("tiebreaker_history");
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (err) {
      console.error("Failed to read from localStorage:", err);
    }
  }, []);

  // Sync history to localStorage
  const saveToLocalStorage = (updatedHistory: DecisionHistoryItem[]) => {
    try {
      localStorage.setItem("tiebreaker_history", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Failed to write to localStorage:", err);
    }
  };

  const currentAnalysis = history.find((h) => h.id === selectedId)?.analysis;

  const handleAnalyze = async (dilemma: string, options: string[], userGoal: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze-decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dilemma, options, userGoal }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to solve tiebreaker. Please check server connections.");
      }

      const clientAnalysisObj = await response.json();

      // Formulate history element
      const decisionTitle = clientAnalysisObj.title || dilemma;
      const finalOptions = clientAnalysisObj.options || ["Option A", "Option B"];
      const recommendedOptionName = clientAnalysisObj.recommendation?.recommendedOption || finalOptions[0];

      const newHistoryItem: DecisionHistoryItem = {
        id: `decision-${Date.now()}`,
        title: decisionTitle,
        createdAt: new Date().toISOString(),
        options: finalOptions,
        recommendedOption: recommendedOptionName,
        analysis: {
          ...clientAnalysisObj,
          id: `analysis-${Date.now()}`,
          createdAt: new Date().toISOString(),
          userGoal: userGoal || undefined,
        },
      };

      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      setSelectedId(newHistoryItem.id);
      saveToLocalStorage(updatedHistory);
    } catch (err: any) {
      console.error("Analysis process error:", err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateAnalysis = (updatedAnalysis: DecisionAnalysis) => {
    const updatedHistory = history.map((item) => {
      if (item.analysis.id === updatedAnalysis.id) {
        // Redetermine winner based on local weights update
        const scores = updatedAnalysis.prosCons.map((item) => {
          const prosSum = item.pros.reduce((acc, curr) => acc + (curr.userWeight ?? curr.defaultWeight), 0);
          const consSum = item.cons.reduce((acc, curr) => acc + (curr.userWeight ?? curr.defaultWeight), 0);
          return { option: item.option, score: prosSum - consSum };
        });

        const isTied = scores.length >= 2 && scores[0].score === scores[1].score;
        const recommendedOption = isTied
          ? "Tied"
          : scores.length > 0
          ? scores.reduce((prev, current) => (prev.score > current.score ? prev : current)).option
          : item.recommendedOption;

        return {
          ...item,
          recommendedOption,
          analysis: {
            ...updatedAnalysis,
            recommendation: {
              ...updatedAnalysis.recommendation,
              recommendedOption,
            },
          },
        };
      }
      return item;
    });

    setHistory(updatedHistory);
    saveToLocalStorage(updatedHistory);
  };

  const handleDeleteHistory = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    if (selectedId === id) {
      setSelectedId(null);
    }
    saveToLocalStorage(updated);
  };

  const handleNewDecision = () => {
    setSelectedId(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-100/50 flex flex-col font-sans text-slate-800">
      {/* Visual Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-xs">
              <Scale className="w-5.5 h-5.5 text-amber-300" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">
                The Tiebreaker
              </h1>
              <span className="text-[11px] text-slate-500 font-medium">Your AI Decision Co-pilot</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Full-Stack Cloud Core</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        {/* Left Side: Sidebar History (1/4 columns on wide viewports) */}
        <div className="w-full lg:w-80 shrink-0 flex flex-col">
          <HistorySidebar
            history={history}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDelete={handleDeleteHistory}
            onNewDecision={handleNewDecision}
          />
        </div>

        {/* Right Side: Active Sandbox or Result Panel (3/4 columns) */}
        <div className="flex-1 min-w-0">
          {error && (
            <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3.5 shadow-xs">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-rose-800">Dilemma Extraction Failed</h4>
                <p className="text-xs text-rose-600 leading-normal">{error}</p>
              </div>
            </div>
          )}

          {currentAnalysis ? (
            <div className="space-y-6">
              {/* Back to creation breadcrumbs */}
              <div className="flex items-center justify-between bg-white border border-slate-200 px-4 py-3 rounded-xl shadow-2xs">
                <div className="flex items-center gap-2 text-xs md:text-sm text-slate-500">
                  <Compass className="w-4 h-4 text-slate-400" />
                  <span>Interactive Sandboxes</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span className="font-semibold text-slate-800 truncate max-w-[200px] md:max-w-[300px]">
                    {currentAnalysis.title}
                  </span>
                </div>

                <button
                  onClick={handleNewDecision}
                  className="text-xs font-bold text-slate-800 hover:text-slate-900 border border-slate-300 px-3 py-1.5 bg-slate-50 hover:bg-slate-100 rounded-lg active:scale-95 transition-all cursor-pointer"
                >
                  Create New Dilemma
                </button>
              </div>

              {/* Show complete SWOT / Pros-Cons lists */}
              <AnalysisResults analysis={currentAnalysis} onSave={handleUpdateAnalysis} />
            </div>
          ) : (
            <div className="space-y-8">
              {/* Landing Hero Onboarding Card */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-slate-50 rounded-full opacity-60 blur-3xl" />

                <div className="relative z-10 max-w-2xl space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50/80 border border-amber-200 rounded-full text-xs font-bold text-amber-800">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Decision Science Framework Engine</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
                    Unshackle your analysis from decision fatigue.
                  </h2>
                  <p className="text-sm md:text-base text-slate-600 leading-relaxed">
                    Welcome to <strong>The Tiebreaker</strong>. Enter any professional or personal dilemma you are stuck pondering. Our system leverage structured decision sciences—generating interactive <strong className="text-slate-900">Pros & Cons Lists</strong>, <strong className="text-slate-900">SWOT grids</strong>, and <strong className="text-slate-900">Contrast Tables</strong> to reveal which direction truly suits your target goals.
                  </p>
                </div>

                {/* Grid of Examples to auto-populate */}
                <div className="space-y-3 pt-2 relative z-10">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5" /> Try a pre-structured dilemma sandbox:
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {DRIFT_EXAMPLES.map((ex, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="p-4 border border-slate-200 bg-slate-50 hover:bg-slate-100/70 hover:border-slate-300 rounded-2xl text-left flex flex-col justify-between gap-4 cursor-pointer transition-all hover:shadow-2xs"
                        onClick={() => handleAnalyze(ex.description, ex.options, ex.goal)}
                      >
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">
                            {ex.title}
                          </h4>
                          <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                            {ex.description}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-0.5 mt-auto">
                          <span>Instantly Run analysis</span>
                          <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Wizard Form */}
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400 block pl-1">
                  Draft Your Decision File
                </span>
                <DecisionForm onSubmit={handleAnalyze} isLoading={isLoading} />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Page Footer branding footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center sm:flex sm:items-center sm:justify-between text-slate-400 text-xs font-medium space-y-2 sm:space-y-0">
          <p>© 2026 The Tiebreaker Decision Playground. Powered by Google Gemini-3.5-flash.</p>
          <div className="flex items-center justify-center gap-1.5">
            <span>Built with precision</span>
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>for clear-minded action.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
