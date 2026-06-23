import type { Period } from "../lib/types";

export const periodLabels: Record<Period, string> = {
  "7day": "直近1週間",
  "1month": "直近1ヶ月",
  "3month": "直近3ヶ月",
  "6month": "直近半年",
  "12month": "直近1年",
  overall: "全期間",
};

export function PeriodSelector({
  period,
  onChange,
}: {
  period: Period;
  onChange: (period: Period) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1.5 mb-6 sm:grid-cols-3 lg:grid-cols-6">
      {(Object.keys(periodLabels) as Period[]).map((value) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={`h-9 w-full rounded-full px-2 text-xs font-bold border transition-all ${period === value ? "bg-[#20D05D] text-neutral-950 border-[#20D05D] shadow-md shadow-[#20D05D]/10" : "bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-[#20D05D] hover:text-white"}`}
        >
          {periodLabels[value]}
        </button>
      ))}
    </div>
  );
}
