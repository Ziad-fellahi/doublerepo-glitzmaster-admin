"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface YearSelectorProps {
  selectedYear: number;
  onYearChange: (year: number) => void;
  className?: string;
}

export default function YearSelector({ selectedYear, onYearChange, className = "" }: YearSelectorProps) {
  const onPrevYear = () => onYearChange(selectedYear - 1);
  const onNextYear = () => onYearChange(selectedYear + 1);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1.5">
        <button
          type="button"
          onClick={onPrevYear}
          className="rounded-md p-1 text-violet-700 hover:bg-violet-100 transition-colors"
          aria-label="Année précédente"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="min-w-14 text-center text-sm font-bold text-violet-800">{selectedYear}</span>
        <button
          type="button"
          onClick={onNextYear}
          className="rounded-md p-1 text-violet-700 hover:bg-violet-100 transition-colors"
          aria-label="Année suivante"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
