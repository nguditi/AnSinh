import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  title: string;
  meaning: string;
  whyItExists: string;
  align?: 'left' | 'right' | 'center';
  position?: 'top' | 'bottom';
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  title,
  meaning,
  whyItExists,
  align = 'left',
  position = 'top',
}) => {
  const [open, setOpen] = useState(false);

  const alignClass =
    align === 'right'
      ? '-right-14 sm:right-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : '-left-20 sm:left-0';

  const posClass = position === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2';

  return (
    <span
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`Giải thích: ${title}`}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-slate-400 hover:text-teal-700 hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors cursor-help"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute ${posClass} ${alignClass} z-50 w-64 sm:w-72 p-3.5 bg-slate-900 text-slate-100 rounded-lg shadow-lg border border-slate-700 text-xs leading-relaxed pointer-events-none`}
        >
          <div className="font-semibold text-white mb-1.5">{title}</div>
          <p className="text-slate-200 mb-2">
            <span className="font-medium text-teal-300">Ý nghĩa: </span>
            {meaning}
          </p>
          <p className="text-slate-300">
            <span className="font-medium text-amber-300">Vì sao có lựa chọn này: </span>
            {whyItExists}
          </p>
        </div>
      )}
    </span>
  );
};
