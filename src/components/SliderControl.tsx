import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { InfoTooltip } from './InfoTooltip';

interface SliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: React.ReactNode;
  subLabel?: React.ReactNode;
  minLabel?: string;
  maxLabel?: string;
  accentColor?: 'teal' | 'amber' | 'slate';
  tooltip?: {
    meaning: string;
    whyItExists: string;
  };
  onChange: (value: number) => void;
}

export const SliderControl: React.FC<SliderControlProps> = ({
  id,
  label,
  value,
  min,
  max,
  step,
  displayValue,
  subLabel,
  minLabel,
  maxLabel,
  accentColor = 'teal',
  tooltip,
  onChange,
}) => {
  const clamped = Math.min(max, Math.max(min, value));
  const percent = max > min ? ((clamped - min) / (max - min)) * 100 : 0;

  const trackFill =
    accentColor === 'amber'
      ? '#d97706'
      : accentColor === 'slate'
      ? '#334155'
      : '#0f766e';

  const handleStep = (direction: -1 | 1) => {
    const next = Math.min(
      max,
      Math.max(min, Math.round((clamped + direction * step) * 100) / 100)
    );
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <label
            htmlFor={id}
            className="text-sm font-medium text-slate-700 leading-snug"
          >
            {label}
          </label>
          {tooltip && (
            <InfoTooltip
              title={label}
              meaning={tooltip.meaning}
              whyItExists={tooltip.whyItExists}
            />
          )}
        </div>
        <span className="font-display text-base font-bold text-slate-900 tabular-nums whitespace-nowrap shrink-0">
          {displayValue}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          disabled={clamped <= min}
          aria-label={`Giảm ${label}`}
          title={`Giảm ${step}`}
          className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 py-1">
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={clamped}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="bhxh-slider"
            style={{
              background: `linear-gradient(to right, ${trackFill} 0%, ${trackFill} ${percent}%, #e2e8f0 ${percent}%, #e2e8f0 100%)`,
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => handleStep(1)}
          disabled={clamped >= max}
          aria-label={`Tăng ${label}`}
          title={`Tăng ${step}`}
          className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>

      {(minLabel || maxLabel || subLabel) && (
        <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-nums shrink-0">{minLabel ?? ''}</span>
          {subLabel ? (
            <span className="text-slate-600 text-right leading-snug">{subLabel}</span>
          ) : (
            <span className="tabular-nums shrink-0">{maxLabel ?? ''}</span>
          )}
        </div>
      )}
    </div>
  );
};
