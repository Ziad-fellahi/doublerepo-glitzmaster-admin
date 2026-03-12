"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface YearSelectorProps {
  selectedYear: number;
  selectedMonth?: number;
  onYearChange?: (year: number) => void;
  onPeriodChange?: (year: number, month: number) => void;
  className?: string;
}

const monthLabels = [
  "Janvier",
  "F\u00e9vrier",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Ao\u00fbt",
  "Septembre",
  "Octobre",
  "Novembre",
  "D\u00e9cembre",
];

const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: currentYear - 2020 + 2 }, (_, i) => 2020 + i);

export default function YearSelector({
  selectedYear,
  selectedMonth,
  onYearChange,
  onPeriodChange,
  className = "",
}: YearSelectorProps) {
  const inPeriodMode = typeof selectedMonth === "number" && !!onPeriodChange;

  const changePeriod = (nextYear: number, nextMonth?: number) => {
    if (typeof nextMonth === "number" && onPeriodChange) {
      onPeriodChange(nextYear, nextMonth);
      return;
    }
    onYearChange?.(nextYear);
  };

  const onPrev = () => {
    if (inPeriodMode) {
      if (selectedMonth === 0) {
        changePeriod(selectedYear - 1, 11);
      } else {
        changePeriod(selectedYear, selectedMonth! - 1);
      }
      return;
    }
    changePeriod(selectedYear - 1);
  };

  const onNext = () => {
    if (inPeriodMode) {
      if (selectedMonth === 11) {
        changePeriod(selectedYear + 1, 0);
      } else {
        changePeriod(selectedYear, selectedMonth! + 1);
      }
      return;
    }
    changePeriod(selectedYear + 1);
  };

  const selectClass =
    "cursor-pointer appearance-none border-0 bg-transparent text-sm font-bold text-violet-800 outline-none";

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="flex items-center gap-1 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1.5">
        <button
          type="button"
          onClick={onPrev}
          className="rounded-md p-1 text-violet-700 hover:bg-violet-100 transition-colors"
          aria-label={inPeriodMode ? "Mois pr\u00e9c\u00e9dent" : "Ann\u00e9e pr\u00e9c\u00e9dente"}
        >
          <ChevronLeft size={16} />
        </button>

        {inPeriodMode ? (
          <select
            value={selectedMonth}
            onChange={(e) => changePeriod(selectedYear, Number(e.target.value))}
            className={selectClass}
            aria-label="S\u00e9lectionner un mois"
          >
            {monthLabels.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
        ) : null}

        <select
          value={selectedYear}
          onChange={(e) => {
            const yr = Number(e.target.value);
            if (inPeriodMode && onPeriodChange) {
              onPeriodChange(yr, selectedMonth!);
            } else {
              onYearChange?.(yr);
            }
          }}
          className={selectClass}
          aria-label="S\u00e9lectionner une ann\u00e9e"
        >
          {yearOptions.map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onNext}
          className="rounded-md p-1 text-violet-700 hover:bg-violet-100 transition-colors"
          aria-label={inPeriodMode ? "Mois suivant" : "Ann\u00e9e suivante"}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}