import React, { useState, useEffect } from "react";
import { DecisionAnalysis, OptionProsCons, ProConItem } from "../types";
import {
  Scale,
  Sparkles,
  Award,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Zap,
  Info,
  Layers,
  Activity,
  ChevronRight,
  CheckCircle2,
  RefreshCw
} from "lucide-react";

interface AnalysisResultsProps {
  analysis: DecisionAnalysis;
  onSave?: (updatedAnalysis: DecisionAnalysis) => void;
}

type TabType = "scale" | "swot" | "comparison" | "steps";

export default function AnalysisResults({ analysis, onSave }: AnalysisResultsProps) {
  const [activeTab, setActiveTab] = useState<TabType>("scale");
  const [localProsCons, setLocalProsCons] = useState<OptionProsCons[]>([]);

  // Synchronize local states when the analysis changes
  useEffect(() => {
    if (analysis && analysis.prosCons) {
      // Map initial items to establish current weights
      const copy = analysis.prosCons.map((item) => ({
        option: item.option,
        pros: item.pros.map((p) => ({ ...p, userWeight: p.userWeight ?? p.defaultWeight })),
        cons: item.cons.map((c) => ({ ...c, userWeight: c.userWeight ?? c.defaultWeight })),
      }));
      setLocalProsCons(copy);
    }
  }, [analysis]);

  const handleWeightChange = (optionIndex: number, type: "pros" | "cons", itemIndex: number, newWeight: number) => {
    const updated = [...localProsCons];
    if (type === "pros") {
      updated[optionIndex].pros[itemIndex].userWeight = newWeight;
    } else {
      updated[optionIndex].cons[itemIndex].userWeight = newWeight;
    }
    setLocalProsCons(updated);
  };

  const handleResetWeights = () => {
    const reset = localProsCons.map((item) => ({
      option: item.option,
      pros: item.pros.map((p) => ({ ...p, userWeight: p.defaultWeight })),
      cons: item.cons.map((c) => ({ ...c, userWeight: c.defaultWeight })),
    }));
    setLocalProsCons(reset);
  };

  // Calculations for scale balances
  const calculateOptionScore = (optionData: OptionProsCons) => {
    const prosSum = optionData.pros.reduce((acc, curr) => acc + (curr.userWeight ?? curr.defaultWeight), 0);
    const consSum = optionData.cons.reduce((acc, curr) => acc + (curr.userWeight ?? curr.defaultWeight), 0);
    return prosSum - consSum;
  };

  const scores = localProsCons.map((item) => ({
    option: item.option,
    score: calculateOptionScore(item),
  }));

  // Work out who is winning based on sliders
  const isTied = scores.length >= 2 && scores[0].score === scores[1].score;
  const winningOptionName = isTied
    ? "Tied"
    : scores.length > 0
    ? scores.reduce((prev, current) => (prev.score > current.score ? prev : current)).option
    : "";

  // Compute scale angle
  // Let's model a pivot rotation between -12 and +12 degrees max based on differences
  let scaleAngle = 0;
  if (scores.length >= 2) {
    const diff = scores[0].score - scores[1].score;
    // Scale down a bit so normal differences result in smooth transition
    scaleAngle = Math.max(-15, Math.min(15, diff * 1.5));
  }

  // Handle Save tweak
  const handleSaveTweak = () => {
    if (onSave) {
      const updatedAnalysis: DecisionAnalysis = {
        ...analysis,
        prosCons: localProsCons,
      };
      onSave(updatedAnalysis);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Block */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-slate-800 rounded-full opacity-30 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-slate-800 rounded-full opacity-30 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-800/80 border border-slate-700/50 rounded-full text-xs font-semibold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Core Framework Recommendation</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {analysis.title || "Decision Framework"}
            </h2>
            <div className="flex items-center gap-2 text-slate-300 text-sm">
              <span className="font-semibold text-white">Recommended Choice:</span>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                {analysis.recommendation.recommendedOption}
              </span>
            </div>
            <p className="text-slate-300 text-sm md:text-base italic pt-1">
              &ldquo;{analysis.recommendation.tiebreakerReason}&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-800/50 border border-slate-700/40 px-5 py-4 rounded-2xl w-fit shrink-0">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-extrabold text-amber-400">
                {analysis.recommendation.confidenceScore}%
              </div>
              <div className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wider">
                Confidence
              </div>
            </div>
            <div className="w-px h-10 bg-slate-700" />
            <div className="p-2 bg-amber-400/10 rounded-xl text-amber-400">
              <Award className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex flex-wrap -mb-px gap-2">
          {[
            { id: "scale", label: "Tiebreaker Scale", icon: Scale },
            { id: "swot", label: "SWOT Analysis", icon: Info },
            { id: "comparison", label: "Comparison Table", icon: Layers },
            { id: "steps", label: "Recommended Path", icon: ArrowRight },
          ].map((tab) => {
            const IconComponent = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all border-b-2 cursor-pointer ${
                  active
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300"
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Contents */}

      {/* 1. TIEBREAKER SCALE (PROS & CONS WEIGHING) */}
      {activeTab === "scale" && (
        <div className="space-y-8 animate-fadeIn">
          {/* Dynamic Interactive Scale visualizer */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col items-center justify-center overflow-hidden">
            <div className="text-center space-y-1 mb-8">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                Live Option Scoreboard
              </span>
              <h3 className="text-lg md:text-xl font-bold text-slate-800">
                Adjust sliders to see who wins your unique trial
              </h3>
              <p className="text-xs text-slate-500 max-w-lg mx-auto">
                Move sliders below on individual pros/cons to represent what is actually important in your daily life. The balance tips instantly.
              </p>
            </div>

            {/* Simulated See-saw Balance Beam */}
            <div className="w-full max-w-2xl flex flex-col items-center mt-4">
              {/* Scale structure */}
              <div className="w-full relative py-6 flex flex-col items-center">
                {/* The Beam */}
                <div
                  className="w-full h-3 bg-slate-800 rounded-full shadow-sm transition-transform duration-500 ease-out origin-center relative flex justify-between px-10 items-center"
                  style={{ transform: `rotate(${scaleAngle}deg)` }}
                >
                  {/* Left Pan */}
                  <div className="absolute left-4 top-2 flex flex-col items-center origin-top" style={{ transform: `rotate(${-scaleAngle}deg)` }}>
                    <div className="w-20 bg-slate-900 border-2 border-slate-700 text-white text-xs font-bold py-1.5 px-2 rounded-lg text-center shadow-md">
                      <div className="truncate mb-0.5">{scores[0]?.option || "Option 1"}</div>
                      <div className={`text-sm ${scores[0]?.score >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{scores[0]?.score || 0}</div>
                    </div>
                    <div className="w-0.5 h-6 bg-slate-800" />
                  </div>

                  {/* Right Pan */}
                  <div className="absolute right-4 top-2 flex flex-col items-center origin-top" style={{ transform: `rotate(${-scaleAngle}deg)` }}>
                    <div className="w-20 bg-slate-900 border-2 border-slate-700 text-white text-xs font-bold py-1.5 px-2 rounded-lg text-center shadow-md">
                      <div className="truncate mb-0.5">{scores[1]?.option || "Option 2"}</div>
                      <div className={`text-sm ${scores[1]?.score >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{scores[1]?.score || 0}</div>
                    </div>
                    <div className="w-0.5 h-6 bg-slate-800" />
                  </div>
                </div>

                {/* Fulcrum (Triangle pedestal) */}
                <div className="w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-b-[32px] border-b-slate-800 mt-5 shadow-sm" />
                <div className="w-12 h-2.5 bg-slate-800 rounded-full" />
              </div>

              {/* Status Banner */}
              <div className="mt-6 flex items-center gap-2.5 bg-white border border-slate-200 px-5 py-2.5 rounded-full shadow-sm">
                <Scale className="w-4 h-4 text-emerald-500" />
                <span className="text-sm font-semibold text-slate-800">
                  {isTied ? (
                    <span className="text-slate-600">The options are currently perfectly tied! Adjust weights to shift.</span>
                  ) : (
                    <span>
                      The scale tips in favor of: <strong className="text-emerald-600 font-bold">{winningOptionName}</strong> by {Math.abs(scores[0]?.score - (scores[1]?.score || 0))} pts!
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Utility action buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleResetWeights}
                className="flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-300 rounded-xl bg-white text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset default weights
              </button>
              {onSave && (
                <button
                  onClick={handleSaveTweak}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Save custom weight tweaks
                </button>
              )}
            </div>
          </div>

          {/* Detailed sliders section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {localProsCons.map((optionData, optIdx) => (
              <div key={optIdx} className="space-y-6">
                <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                  <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-800" />
                    {optionData.option}
                  </h4>
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-100 rounded-lg text-slate-600">
                    Net Score: {scores[optIdx]?.score}
                  </span>
                </div>

                {/* Pros Grid */}
                <div className="space-y-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Pros (Positives)
                  </h5>
                  {optionData.pros.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No definite pros identified.</p>
                  ) : (
                    <div className="space-y-3.5">
                      {optionData.pros.map((pro, pIdx) => (
                        <div key={pro.id} className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4 space-y-3 shadow-none hover:shadow-sm transition-shadow">
                          <div className="flex justify-between items-start gap-4">
                            <p className="text-sm text-slate-800 leading-normal">{pro.text}</p>
                            <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 bg-emerald-100/50 rounded-md shrink-0 uppercase tracking-wide">
                              {pro.category}
                            </span>
                          </div>
                          {/* Weight Slider */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-500 font-medium h-4">
                              <span>Importance / Level</span>
                              <span className="font-semibold text-emerald-600">{pro.userWeight ?? pro.defaultWeight} / 5</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="5"
                              value={pro.userWeight ?? pro.defaultWeight}
                              onChange={(e) => handleWeightChange(optIdx, "pros", pIdx, parseInt(e.target.value))}
                              className="w-full accent-emerald-500 bg-emerald-200/50 h-1 rounded-full cursor-pointer appearance-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cons Grid */}
                <div className="space-y-4">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-rose-600 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Cons (Negatives)
                  </h5>
                  {optionData.cons.length === 0 ? (
                    <p className="text-sm text-slate-400 italic">No potential cons identified.</p>
                  ) : (
                    <div className="space-y-3.5">
                      {optionData.cons.map((con, cIdx) => (
                        <div key={con.id} className="bg-rose-50/30 border border-rose-100/70 rounded-xl p-4 space-y-3 shadow-none hover:shadow-sm transition-shadow">
                          <div className="flex justify-between items-start gap-4">
                            <p className="text-sm text-slate-800 leading-normal">{con.text}</p>
                            <span className="text-[10px] font-bold text-rose-600 px-2 py-0.5 bg-rose-100/50 rounded-md shrink-0 uppercase tracking-wide">
                              {con.category}
                            </span>
                          </div>
                          {/* Weight Slider */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs text-slate-500 font-medium h-4">
                              <span>Negative Impact</span>
                              <span className="font-semibold text-rose-600">{con.userWeight ?? con.defaultWeight} / 5</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="5"
                              value={con.userWeight ?? con.defaultWeight}
                              onChange={(e) => handleWeightChange(optIdx, "cons", cIdx, parseInt(e.target.value))}
                              className="w-full accent-rose-500 bg-rose-200/50 h-1 rounded-full cursor-pointer appearance-none"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SWOT GRID */}
      {activeTab === "swot" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-6 flex items-start gap-3">
            <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800">Macro Decision Context (SWOT)</h4>
              <p className="text-xs text-slate-500">
                This SWOT analysis helps identify elements of your internal resources and external market or environment to frame your overall state.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-gradient-to-br from-emerald-50/50 to-teal-50/30 border border-emerald-100/70 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-bold font-mono text-sm leading-none">S</span>
                <h4 className="text-base font-bold text-slate-800">Strengths (Internal Positives)</h4>
              </div>
              <ul className="space-y-2.5">
                {analysis.swot.strengths.map((str, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-slate-700 leading-normal">
                    <span className="text-emerald-500 font-bold shrink-0">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="bg-gradient-to-br from-indigo-50/40 to-slate-100/40 border border-indigo-100/50  rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 font-bold font-mono text-sm leading-none">W</span>
                <h4 className="text-base font-bold text-slate-800">Weaknesses (Internal Challenges)</h4>
              </div>
              <ul className="space-y-2.5">
                {analysis.swot.weaknesses.map((w, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-slate-700 leading-normal">
                    <span className="text-indigo-500 font-bold shrink-0">•</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="bg-gradient-to-br from-cyan-50/40 to-sky-50/30 border border-cyan-100/70 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-600 font-bold font-mono text-sm leading-none">O</span>
                <h4 className="text-base font-bold text-slate-800">Opportunities (External Growth)</h4>
              </div>
              <ul className="space-y-2.5">
                {analysis.swot.opportunities.map((o, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-slate-700 leading-normal">
                    <span className="text-cyan-500 font-bold shrink-0">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="bg-gradient-to-br from-amber-50/50 to-orange-50/30 border border-amber-100 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600 font-bold font-mono text-sm leading-none">T</span>
                <h4 className="text-base font-bold text-slate-800">Threats (External Risks)</h4>
              </div>
              <ul className="space-y-2.5">
                {analysis.swot.threats.map((t, idx) => (
                  <li key={idx} className="flex gap-2 text-sm text-slate-700 leading-normal">
                    <span className="text-amber-500 font-bold shrink-0">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 3. COMPARISON TABLE */}
      {activeTab === "comparison" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900">Feature Contrast Matrix</h3>
              <p className="text-xs text-slate-500">
                Direct structured comparison highlighting scores from 1 (poor/difficult) to 5 (excellent) across central criteria.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-none">
            <table className="w-full text-left border-collapse bg-white">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-1/4">Criterion</th>
                  {analysis.options.map((option, idx) => (
                    <th key={idx} className="p-4 text-xs font-bold text-slate-700 uppercase tracking-wider text-center">
                      {option}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analysis.comparisonTable.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/50">
                    <td className="p-4 space-y-1 align-top">
                      <div className="text-sm font-bold text-slate-800">{row.criterionName}</div>
                      <div className="text-xs text-slate-500 leading-relaxed">{row.description}</div>
                    </td>
                    {analysis.options.map((option, oIdx) => {
                      const rating = row.ratings.find((r) => r.option.toLowerCase() === option.toLowerCase() || r.option === option);
                      return (
                        <td key={oIdx} className="p-4 text-center align-top space-y-3 border-l border-slate-100">
                          {/* Description info */}
                          <div className="text-xs text-slate-700 leading-normal max-w-xs mx-auto italic">
                            &ldquo;{rating?.description || "Comparison criteria undefined"}&rdquo;
                          </div>

                          {/* Numerical Bar visualizer */}
                          <div className="flex flex-col items-center gap-1.5 justify-center">
                            <div className="flex gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                  key={star}
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    star <= (rating?.score || 0)
                                      ? "bg-slate-800"
                                      : "bg-slate-200"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-[10px] font-mono text-slate-400 font-bold">
                              Score: {rating?.score || 0} / 5
                            </span>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. PATH FORWARD & NEXT STEPS */}
      {activeTab === "steps" && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6 border border-slate-800">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-800">
              <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
              <h3 className="text-lg font-bold">Your Action Blueprint</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              <div className="md:col-span-2 space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  Core Recommendation
                </span>
                <div className="p-4 bg-slate-800 border border-slate-700 rounded-2xl relative overflow-hidden">
                  <div className="absolute right-0 top-0 text-slate-700/20 translate-x-1/4 -translate-y-1/4 select-none">
                    <Scale className="w-24 h-24 stroke-[4]" />
                  </div>
                  <div className="relative z-10 space-y-2">
                    <h4 className="text-base font-extrabold text-amber-300">
                      {analysis.recommendation.recommendedOption}
                    </h4>
                    <p className="text-xs text-slate-300 leading-normal">
                      Based on maximum priority balances, this choice reduces risks while maximizing opportunities.
                    </p>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-400">
                  <p>⚖️ Toggle back to <strong>Tiebreaker Scale</strong> to override variables if you disagree with the AI evaluation.</p>
                </div>
              </div>

              {/* Steps Lists */}
              <div className="md:col-span-3 space-y-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                  How to proceed (Suggested Steps)
                </span>
                <div className="space-y-3">
                  {analysis.recommendation.nextSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-4 p-4 bg-slate-800/40 border border-slate-800 rounded-2xl"
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-700 text-amber-300 font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-sm text-slate-200 leading-normal">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
