import React from 'react';
import { DEMOGRAPHIC_BENCHMARKS } from '../data/demographicBenchmarks';

export const DemographicContextStrip: React.FC = () => {
  return (
    <section
      aria-label="Bối cảnh nhân khẩu học và tuổi thọ Việt Nam"
      className="border-y border-slate-200/80 py-4"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
        {DEMOGRAPHIC_BENCHMARKS.map((item) => (
          <div key={item.id} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                {item.value}
              </span>
              <span className="text-[11px] text-slate-400 truncate">
                {item.source}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-700">
              {item.label}
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};
