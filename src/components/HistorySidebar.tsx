import React, { useState } from "react";
import { DecisionHistoryItem } from "../types";
import { Calendar, Trash2, Search, BrainCircuit, Sparkles, Filter, ChevronRight, HelpCircle } from "lucide-react";

interface HistorySidebarProps {
  history: DecisionHistoryItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewDecision: () => void;
}

export default function HistorySidebar({
  history,
  selectedId,
  onSelect,
  onDelete,
  onNewDecision,
}: HistorySidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredHistory = history.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.analysis.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.userNotes && item.userNotes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch {
      return "Date unknown";
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
      {/* Header and Call to action */}
      <div className="p-4 md:p-5 border-b border-slate-200 bg-white space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-slate-800" />
            <h3 className="text-base font-bold text-slate-800">Your Tiebreakers</h3>
          </div>
          <span className="text-xs px-2 py-0.5 font-bold bg-slate-100 text-slate-600 rounded-full">
            {history.length} Saved
          </span>
        </div>

        <button
          onClick={onNewDecision}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white hover:bg-slate-800 font-semibold text-sm rounded-xl active:scale-[0.98] transition-all cursor-pointer shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>New Decision File</span>
        </button>
      </div>

      {/* Search Input bar */}
      <div className="p-3 border-b border-slate-100 bg-white">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search decisions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-slate-400 focus:outline-none rounded-lg text-sm text-slate-700"
          />
        </div>
      </div>

      {/* Decisions List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredHistory.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <HelpCircle className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-400">
              {searchTerm ? "No matches found" : "No decisions yet"}
            </p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              {searchTerm
                ? "Try adjusting search spelling or terms."
                : "Submit a dilemma using the wizard to populate your local decision binder."}
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <div
                key={item.id}
                onClick={() => onSelect(item.id)}
                className={`group relative flex flex-col p-3.5 rounded-xl border transition-all cursor-pointer text-left ${
                  isSelected
                    ? "bg-white border-slate-800 shadow-sm ring-1 ring-slate-800"
                    : "bg-white border-slate-200 hover:border-slate-300 shadow-none hover:shadow-2xs"
                }`}
              >
                <div className="space-y-1.5 flex-1 pr-6">
                  {/* Dilemma Title */}
                  <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-slate-900">
                    {item.title}
                  </h4>

                  {/* Date and tags */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>{formatDate(item.createdAt)}</span>
                  </div>

                  {/* Rec badge */}
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-50/50 border border-slate-100 rounded px-1.5 py-0.5">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Verdict:</span>
                    <span className="text-emerald-600 font-extrabold">{item.recommendedOption}</span>
                  </div>
                </div>

                {/* Delete button (only pointer-events on hover/focus is cleaner inside sidebar cards) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="absolute right-2.5 top-2.5 p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                  title="Delete decision record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Footer statistics branding */}
      <div className="bg-white border-t border-slate-200 p-4">
        <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
              Confidence Index
            </span>
            <span className="text-xs font-semibold text-slate-600">
              {history.length > 0
                ? `${Math.round(
                    history.reduce((a, b) => a + b.analysis.recommendation.confidenceScore, 0) / history.length
                  )}% Average`
                : "None resolved"}
            </span>
          </div>
          <Sparkles className="w-4 h-4 text-amber-500" />
        </div>
      </div>
    </div>
  );
}
