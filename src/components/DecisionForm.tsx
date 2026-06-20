import React, { useState } from "react";
import { HelpCircle, Plus, Trash2, Zap, ArrowRight, Target } from "lucide-react";

interface DecisionFormProps {
  onSubmit: (dilemma: string, options: string[], userGoal: string) => void;
  isLoading: boolean;
}

export default function DecisionForm({ onSubmit, isLoading }: DecisionFormProps) {
  const [dilemma, setDilemma] = useState("");
  const [userGoal, setUserGoal] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [useCustomOptions, setUseCustomOptions] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dilemma.trim()) return;

    // Filter out blank custom options
    const filteredOptions = useCustomOptions
      ? options.map((o) => o.trim()).filter((o) => o !== "")
      : [];

    onSubmit(dilemma.trim(), filteredOptions, userGoal.trim());
  };

  const handleAddOption = () => {
    if (options.length < 5) {
      setOptions([...options, ""]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
      {/* Dilemma Input */}
      <div className="space-y-2">
        <label htmlFor="dilemma" className="block text-sm font-semibold text-slate-800">
          What decision are you facing? <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <textarea
            id="dilemma"
            required
            rows={3}
            placeholder="e.g., Should I buy an electric hybrid car now or wait another 2 years?"
            value={dilemma}
            onChange={(e) => setDilemma(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-slate-800 transition duration-150 ease-in-out text-slate-800 placeholder-slate-400 text-sm md:text-base resize-none focus:outline-none"
          />
        </div>
        <p className="text-xs text-slate-500">
          The more descriptive your decision, the deeper the AI framework analysis will be.
        </p>
      </div>

      {/* Goal Context (Optional but highly useful) */}
      <div className="space-y-2">
        <label htmlFor="userGoal" className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <Target className="w-4 h-4 text-slate-600" />
          What matters most in this decision? <span className="text-xs font-normal text-slate-500">(Optional)</span>
        </label>
        <input
          type="text"
          id="userGoal"
          placeholder="e.g., Keeping costs as low as possible / Saving daily travel time"
          value={userGoal}
          onChange={(e) => setUserGoal(e.target.value)}
          disabled={isLoading}
          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-slate-800 focus:outline-none text-slate-800 placeholder-slate-400 text-sm"
        />
        <p className="text-xs text-slate-500">
          Helps the AI prioritize weights and shape the recommendation around your unique values.
        </p>
      </div>

      {/* Custom Options Switcher */}
      <div className="pt-2 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="block text-sm font-semibold text-slate-800">Specify precise options?</span>
            <span className="text-xs text-slate-500 block">
              Toggle to define your own compared options. Otherwise, AI automatically formulates the best pathways.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setUseCustomOptions(!useCustomOptions)}
            disabled={isLoading}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              useCustomOptions ? "bg-slate-800" : "bg-slate-200"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                useCustomOptions ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Custom Options Inputs */}
        {useCustomOptions && (
          <div className="mt-4 space-y-3 pl-2 border-l-2 border-slate-100 animate-fadeIn">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Options to compare
            </span>
            {options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 w-5">#{index + 1}</span>
                <input
                  type="text"
                  required
                  placeholder={index === 0 ? "e.g., Rent an apartment" : index === 1 ? "e.g., Buy a starter house" : `Option ${index + 1}`}
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-800 focus:border-slate-800 focus:outline-none text-sm text-slate-800"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(index)}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}

            {options.length < 4 && (
              <button
                type="button"
                onClick={handleAddOption}
                disabled={isLoading}
                className="flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold px-3 py-1.5 rounded-lg border border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/50 transition-all mt-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add compared option
              </button>
            )}
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="pt-4 border-t border-slate-100">
        <button
          type="submit"
          disabled={isLoading || !dilemma.trim()}
          className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 active:scale-[0.99] font-medium transition-all disabled:opacity-50 disabled:pointer-events-none shadow-sm cursor-pointer"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Analyzing frameworks...</span>
            </div>
          ) : (
            <>
              <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
              <span>Resolve This Dilemma</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
