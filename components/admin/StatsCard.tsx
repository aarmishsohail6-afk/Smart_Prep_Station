import { TrendingUp, TrendingDown, LucideIcon } from "lucide-react";

interface StatsCardProps {
  label: string;
  value: string;
  change?: number;
  icon: LucideIcon;
  iconColor: string;
  iconBg: string;
}

export default function StatsCard({
  label,
  value,
  change,
  icon: Icon,
  iconColor,
  iconBg,
}: StatsCardProps) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-[#fbf8f1] border border-[rgba(42,37,33,0.14)] rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 ${iconBg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        {change !== undefined && (
          <div
            className={`flex items-center gap-1 text-xs font-medium ${
              isPositive ? "text-[#9c4a2f]" : "text-red-700"
            }`}
          >
            {isPositive ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-[#2a2521]">{value}</p>
      <p className="text-[#2a2521] text-sm mt-1">{label}</p>
    </div>
  );
}