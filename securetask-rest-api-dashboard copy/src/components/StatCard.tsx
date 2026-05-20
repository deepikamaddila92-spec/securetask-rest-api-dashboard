import React, { ElementType } from "react";

interface StatCardProps {
  title: string;
  value: number;
  icon: ElementType;
  colorClass?: string;
  badgeContent?: string;
  badgeColorClass?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  colorClass = "text-cyan-400 bg-cyan-400/10 border-cyan-500/20",
  badgeContent,
  badgeColorClass = "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
}) => {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-slate-500">
            {title}
          </span>
          <h3 className="text-3xl font-sans font-bold text-slate-100 tracking-tight mt-1 leading-none">
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded-lg border flex items-center justify-center transition-all group-hover:scale-105 ${colorClass}`}>
          <Icon className="w-5 h-5 shrink-0" />
        </div>
      </div>

      {badgeContent && (
        <div className="mt-4 flex items-center justify-between">
          <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium tracking-wide uppercase font-mono ${badgeColorClass}`}>
            {badgeContent}
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            System Sync
          </span>
        </div>
      )}
    </div>
  );
};
