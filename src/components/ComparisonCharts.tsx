import React, { useMemo, useState } from 'react';
import {
  SimulationParams,
  SimulationResult,
  formatMillionVnd,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';

interface ComparisonChartsProps {
  params: SimulationParams;
  result: SimulationResult;
}

type ChartViewMode = 'cashflow' | 'tenure' | 'both';

export const ComparisonCharts: React.FC<ComparisonChartsProps> = ({
  params,
  result,
}) => {
  const [hoveredAge, setHoveredAge] = useState<number | null>(null);
  const [pinnedAge, setPinnedAge] = useState<number | null>(null);
  const [hoveredTenure, setHoveredTenure] = useState<number | null>(null);
  const [includeNominalRef, setIncludeNominalRef] = useState<boolean>(true);
  const [chartView, setChartView] = useState<ChartViewMode>('cashflow');

  // Chart 1 geometry
  const w1 = 760;
  const h1 = 350;
  const pad1 = { top: 34, right: 28, bottom: 48, left: 76 };
  const innerW1 = w1 - pad1.left - pad1.right;
  const innerH1 = h1 - pad1.top - pad1.bottom;

  const curve = result.cashflowCurve;
  const minAge = curve[0]?.age ?? 45;
  const maxAge = curve[curve.length - 1]?.age ?? 92;
  const retireAgeRounded = Math.round(result.actualRetireAgeDecimal);

  const maxVal1 = useMemo(() => {
    let m = 100_000_000;
    for (const pt of curve) {
      if (pt.cumulativePension > m) m = pt.cumulativePension;
      if (pt.lumpSumWithYield > m) m = pt.lumpSumWithYield;
    }
    return m * 1.12;
  }, [curve]);

  const xScale1 = (age: number) =>
    pad1.left + ((age - minAge) / Math.max(1, maxAge - minAge)) * innerW1;
  const yScale1 = (val: number) =>
    pad1.top + innerH1 - (val / Math.max(1, maxVal1)) * innerH1;

  const pensionPath = useMemo(() => {
    if (curve.length === 0) return '';
    return curve
      .map(
        (pt, i) =>
          `${i === 0 ? 'M' : 'L'}${xScale1(pt.age).toFixed(1)},${yScale1(
            pt.cumulativePension
          ).toFixed(1)}`
      )
      .join(' ');
  }, [curve, minAge, maxAge, maxVal1]);

  const pensionAreaPath = useMemo(() => {
    if (curve.length === 0) return '';
    const baseline = pad1.top + innerH1;
    const firstX = xScale1(curve[0].age).toFixed(1);
    const lastX = xScale1(curve[curve.length - 1].age).toFixed(1);
    return `${pensionPath} L${lastX},${baseline} L${firstX},${baseline} Z`;
  }, [pensionPath, curve]);

  const lumpYieldPath = useMemo(() => {
    if (curve.length === 0) return '';
    return curve
      .map(
        (pt, i) =>
          `${i === 0 ? 'M' : 'L'}${xScale1(pt.age).toFixed(1)},${yScale1(
            pt.lumpSumWithYield
          ).toFixed(1)}`
      )
      .join(' ');
  }, [curve, minAge, maxAge, maxVal1]);

  const lumpNominalPath = useMemo(() => {
    if (curve.length === 0) return '';
    return curve
      .map(
        (pt, i) =>
          `${i === 0 ? 'M' : 'L'}${xScale1(pt.age).toFixed(1)},${yScale1(
            pt.lumpSumNominal
          ).toFixed(1)}`
      )
      .join(' ');
  }, [curve, minAge, maxAge, maxVal1]);

  const yTicks1 = useMemo(() => {
    const count = 4;
    const ticks: number[] = [];
    for (let i = 0; i <= count; i++) {
      ticks.push((maxVal1 / count) * i);
    }
    return ticks;
  }, [maxVal1]);

  const xTicks1 = useMemo(() => {
    const ticks: number[] = [];
    const span = maxAge - minAge;
    const step = span > 35 ? 6 : span > 22 ? 5 : 4;
    for (let a = minAge; a <= maxAge; a += step) {
      ticks.push(a);
    }
    if (ticks[ticks.length - 1] !== maxAge) ticks.push(maxAge);
    return ticks;
  }, [minAge, maxAge]);

  const activePoint1 = useMemo(() => {
    const targetAge = hoveredAge ?? pinnedAge ?? Math.round(params.lifeExpectancy);
    return curve.find((p) => p.age === targetAge) ?? curve[curve.length - 1];
  }, [curve, hoveredAge, pinnedAge, params.lifeExpectancy]);

  const getAgeFromPointer = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * w1;
    const ratio = (svgX - pad1.left) / innerW1;
    const rawAge = Math.round(minAge + ratio * (maxAge - minAge));
    return Math.min(maxAge, Math.max(minAge, rawAge));
  };

  const handleMouseMove1 = (e: React.MouseEvent<SVGSVGElement>) => {
    setHoveredAge(getAgeFromPointer(e));
  };

  const handleChartClick1 = (e: React.MouseEvent<SVGSVGElement>) => {
    const clickedAge = getAgeFromPointer(e);
    setPinnedAge((prev) => (prev === clickedAge ? null : clickedAge));
  };

  const milestoneChips = useMemo(() => {
    const list: { label: string; age: number }[] = [];
    if (
      result.eligibleForPension &&
      retireAgeRounded >= minAge &&
      retireAgeRounded <= maxAge
    ) {
      list.push({ label: `Nghỉ hưu (${retireAgeRounded}t)`, age: retireAgeRounded });
    }
    if (66 >= minAge && 66 <= maxAge) {
      list.push({ label: 'Khỏe mạnh (65,5t)', age: 66 });
    }
    const expRounded = Math.round(params.lifeExpectancy);
    if (expRounded >= minAge && expRounded <= maxAge) {
      list.push({
        label: `Kỳ vọng (${formatNumberVi(params.lifeExpectancy, 1)}t)`,
        age: expRounded,
      });
    }
    if (
      result.eligibleForPension &&
      result.breakEvenAgeWithYield !== null &&
      Math.round(result.breakEvenAgeWithYield) >= minAge &&
      Math.round(result.breakEvenAgeWithYield) <= maxAge
    ) {
      list.push({
        label: `Hòa vốn (${formatNumberVi(result.breakEvenAgeWithYield, 1)}t)`,
        age: Math.round(result.breakEvenAgeWithYield),
      });
    }
    return list;
  }, [
    retireAgeRounded,
    minAge,
    maxAge,
    params.lifeExpectancy,
    result.eligibleForPension,
    result.breakEvenAgeWithYield,
  ]);

  // Chart 2: Tenure comparison (5 to 40 years)
  const w2 = 760;
  const h2 = 275;
  const pad2 = { top: 24, right: 64, bottom: 44, left: 76 };
  const innerW2 = w2 - pad2.left - pad2.right;
  const innerH2 = h2 - pad2.top - pad2.bottom;

  const tenurePoints = result.tenureComparisonCurve;
  const maxLump2 = useMemo(() => {
    let m = 50_000_000;
    for (const pt of tenurePoints) {
      if (pt.lumpSumVnd > m) m = pt.lumpSumVnd;
    }
    return m * 1.15;
  }, [tenurePoints]);

  const maxMonthlyPension2 = useMemo(() => {
    let m = 5_000_000;
    for (const pt of tenurePoints) {
      if (pt.monthlyPensionVnd > m) m = pt.monthlyPensionVnd;
    }
    return m * 1.25;
  }, [tenurePoints]);

  const barWidth = Math.max(14, (innerW2 / tenurePoints.length) * 0.42);

  const highlightedTenure = useMemo(() => {
    let best = tenurePoints[0]?.years ?? 15;
    let bestDiff = Infinity;
    for (const pt of tenurePoints) {
      const d = Math.abs(pt.years - result.roundedYears);
      if (d < bestDiff) {
        bestDiff = d;
        best = pt.years;
      }
    }
    return best;
  }, [tenurePoints, result.roundedYears]);

  const activeTenurePoint = useMemo(() => {
    const target = hoveredTenure ?? highlightedTenure;
    return tenurePoints.find((p) => p.years === target) ?? tenurePoints[0];
  }, [tenurePoints, hoveredTenure, highlightedTenure]);

  return (
    <div id="charts" className="space-y-4">
      {/* Chart Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
        <span className="text-xs font-semibold text-slate-700">
          Chế độ hiển thị biểu đồ
        </span>
        <div className="inline-flex p-1 bg-slate-100 rounded-lg">
          {(
            [
              { key: 'cashflow', label: 'Dòng tiền theo tuổi' },
              { key: 'tenure', label: 'Theo số năm đóng (5–40 năm)' },
              { key: 'both', label: 'Xem cả 2 biểu đồ' },
            ] as { key: ChartViewMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setChartView(tab.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                chartView === tab.key
                  ? 'bg-white text-teal-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chart 1: Cumulative Cashflow starting from stop-contributing age */}
      {(chartView === 'cashflow' || chartView === 'both') && (
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Dòng tiền tích lũy từ lúc ngừng đóng bảo hiểm đến tuổi già
            </h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {!result.eligibleForPension ? (
                <>
                  Thời gian đóng mới đạt{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {formatNumberVi(result.roundedYears, 1)} năm
                  </span>{' '}
                  (thiếu{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm
                  </span>{' '}
                  để hưởng lương hưu), nên chỉ áp dụng rút một lần gốc{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {formatVnd(result.lumpSumVnd)}
                  </span>{' '}
                  từ{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    tuổi {result.lumpSumPayoutAge}
                  </span>
                  .
                </>
              ) : result.stoppedEarlyBeforeRetirement ? (
                <>
                  Bạn ngừng đóng lúc{' '}
                  <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                    {result.stopContributingAge} tuổi
                  </span>{' '}
                  (sớm{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    {result.waitingYearsBeforeRetirement} năm
                  </span>{' '}
                  trước tuổi hưu{' '}
                  <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                    {retireAgeRounded} tuổi
                  </span>
                  ). Biểu đồ so sánh việc rút một lần ở{' '}
                  <span className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                    tuổi {result.lumpSumPayoutAge}
                  </span>{' '}
                  với việc bảo lưu sổ chờ nhận lương hưu từ{' '}
                  <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                    tuổi {retireAgeRounded}
                  </span>
                  .
                </>
              ) : (
                <>
                  So sánh tổng số tiền nhận được từ tuổi nghỉ hưu (
                  <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                    {retireAgeRounded} tuổi
                  </span>
                  ) đến{' '}
                  <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {maxAge} tuổi
                  </span>{' '}
                  · Di chuột hoặc nhấn vào biểu đồ để ghim mốc tuổi.
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIncludeNominalRef((v) => !v)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                includeNominalRef
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {includeNominalRef ? 'Đang hiện mốc gốc 0%' : 'Hiện mốc gốc 0%'}
            </button>
          </div>
        </div>

        {/* Legend & Live Readout Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            {result.eligibleForPension && (
              <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                <span className="w-3 h-0.5 bg-teal-700 inline-block" />
                Lương hưu tích lũy (+{formatNumberVi(params.pensionIndexationRate, 1)}%/năm)
              </span>
            )}
            <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
              <span className="w-3 h-0.5 bg-amber-600 inline-block" />
              Rút một lần (+{formatNumberVi(params.referenceYieldRate, 1)}% lãi/năm)
            </span>
            {result.eligibleForPension && result.stoppedEarlyBeforeRetirement && (
              <span className="inline-flex items-center gap-2 text-slate-600">
                <span className="w-3 h-3 bg-slate-200/80 border border-slate-300 rounded-xs inline-block" />
                Giai đoạn bảo lưu chờ đủ tuổi hưu
              </span>
            )}
            {includeNominalRef && params.referenceYieldRate > 0 && (
              <span className="inline-flex items-center gap-2 text-slate-500">
                <span className="w-3 border-t border-dashed border-slate-400 inline-block" />
                Tiền rút một lần gốc
              </span>
            )}
          </div>

          {activePoint1 && (
            <div className="flex flex-wrap items-center gap-3 font-mono text-[13px] tabular-nums bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900">
                {activePoint1.age} tuổi ({activePoint1.calendarYear})
              </span>
              {result.eligibleForPension ? (
                <>
                  <span className="text-xs text-slate-500 font-sans">
                    {activePoint1.phase === 'waiting'
                      ? 'Đang bảo lưu chờ hưu'
                      : 'Đang nhận lương hưu'}
                  </span>
                  <span className="font-bold text-teal-800">
                    Hưu: {formatMillionVnd(activePoint1.cumulativePension, 0)}
                  </span>
                  <span className="font-bold text-amber-700">
                    Rút 1 lần: {formatMillionVnd(activePoint1.lumpSumWithYield, 0)}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-xs text-slate-500 font-sans">
                    Không hưởng hưu
                  </span>
                  <span className="font-bold text-amber-700">
                    Gốc nhận: {formatMillionVnd(activePoint1.lumpSumNominal, 0)}
                  </span>
                  {params.referenceYieldRate > 0 && (
                    <span className="font-semibold text-slate-600">
                      Nếu gửi lãi: {formatMillionVnd(activePoint1.lumpSumWithYield, 0)}
                    </span>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Clickable Milestone Quick-Inspect Strip */}
        {milestoneChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
            <span className="text-slate-500 mr-0.5">Xem nhanh tại mốc:</span>
            {milestoneChips.map((chip) => {
              const isSelected = pinnedAge === chip.age;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() =>
                    setPinnedAge((prev) => (prev === chip.age ? null : chip.age))
                  }
                  className={`px-2.5 py-1 rounded-md border font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
            {pinnedAge !== null && (
              <button
                type="button"
                onClick={() => setPinnedAge(null)}
                className="text-slate-500 hover:text-slate-800 underline ml-1 cursor-pointer"
              >
                Bỏ ghim
              </button>
            )}
          </div>
        )}

        {!result.eligibleForPension && (
          <div className="mb-3 px-3.5 py-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 leading-relaxed">
            Thời gian đóng hiện tại (
            <span className="font-mono text-sm font-bold text-amber-800 tabular-nums">
              {formatNumberVi(result.roundedYears, 1)} năm
            </span>
            ) chưa đạt ngưỡng tối thiểu <strong className="text-sm">15 năm</strong> theo Luật Bảo hiểm xã hội năm 2024 nên đường lương hưu được triệt tiêu (không phát sinh). Số tiền rút một lần gốc thực nhận là{' '}
            <span className="font-mono text-sm font-bold text-amber-800 tabular-nums">
              {formatVnd(result.lumpSumVnd)}
            </span>
            . Kéo thanh thời gian đóng lên từ 15 năm để so sánh với lương hưu.
          </div>
        )}

        {result.eligibleForPension && result.breakEvenImpossibleWithYield && (
          <div className="mb-3 px-3.5 py-2.5 bg-amber-50/50 border border-amber-200/80 rounded-lg text-xs text-slate-700 leading-relaxed">
            <strong className="text-amber-800">Không thể hòa vốn (khi tính lãi kép):</strong>{' '}
            {result.breakEvenExplanation}
            {result.breakEvenAgeNominal !== null && (
              <span>
                {' '}Nếu xét theo giá trị gốc không gửi lãi (0%/năm), lương hưu vẫn hòa vốn tại{' '}
                <strong className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                  {formatNumberVi(result.breakEvenAgeNominal, 1)} tuổi
                </strong>.
              </span>
            )}
          </div>
        )}

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${w1} ${h1}`}
            className="w-full h-auto min-w-[540px] select-none cursor-crosshair"
            onMouseMove={handleMouseMove1}
            onClick={handleChartClick1}
            onMouseLeave={() => setHoveredAge(null)}
            role="img"
            aria-label="Biểu đồ dòng tiền tích lũy từ lúc ngừng đóng bảo hiểm giữa lương hưu và rút một lần"
          >
            <defs>
              <linearGradient id="pensionGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f766e" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#0f766e" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Waiting/Preservation Phase Shading if eligible and stopped early */}
            {result.eligibleForPension &&
              result.stoppedEarlyBeforeRetirement &&
              retireAgeRounded > minAge &&
              retireAgeRounded <= maxAge && (
                <g>
                  <rect
                    x={xScale1(minAge)}
                    y={pad1.top}
                    width={Math.max(0, xScale1(retireAgeRounded) - xScale1(minAge))}
                    height={innerH1}
                    fill="#f1f5f9"
                  />
                  <line
                    x1={xScale1(retireAgeRounded)}
                    y1={pad1.top}
                    x2={xScale1(retireAgeRounded)}
                    y2={pad1.top + innerH1}
                    stroke="#0f766e"
                    strokeOpacity="0.45"
                    strokeWidth="1.25"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={(xScale1(minAge) + xScale1(retireAgeRounded)) / 2}
                    y={pad1.top + 16}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-medium"
                  >
                    Chờ đủ tuổi hưu ({result.waitingYearsBeforeRetirement} năm)
                  </text>
                  <text
                    x={xScale1(retireAgeRounded)}
                    y={pad1.top - 10}
                    textAnchor="middle"
                    className="fill-teal-800 text-[10px] font-semibold"
                  >
                    Bắt đầu hưu ({retireAgeRounded} tuổi)
                  </text>
                </g>
              )}

            {/* Healthy Life Expectancy (65.5 years) Reference Line */}
            {65.5 >= minAge && 65.5 <= maxAge && Math.abs(65.5 - params.lifeExpectancy) > 2.5 && (
              <g>
                <line
                  x1={xScale1(65.5)}
                  y1={pad1.top}
                  x2={xScale1(65.5)}
                  y2={pad1.top + innerH1}
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
                <text
                  x={xScale1(65.5)}
                  y={pad1.top + innerH1 - 8}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px]"
                >
                  Khỏe mạnh TB: 65,5 tuổi
                </text>
              </g>
            )}

            {/* Horizontal grid lines */}
            {yTicks1.map((t, i) => {
              const y = yScale1(t);
              return (
                <g key={i}>
                  <line
                    x1={pad1.left}
                    y1={y}
                    x2={w1 - pad1.right}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                  />
                  <text
                    x={pad1.left - 10}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-slate-500 text-[11px] font-mono tabular-nums"
                  >
                    {t === 0
                      ? '0'
                      : `${Math.round(t / 1_000_000).toLocaleString('vi-VN')} tr`}
                  </text>
                </g>
              );
            })}

            {/* X-axis ticks */}
            {xTicks1.map((age) => {
              const x = xScale1(age);
              return (
                <g key={age}>
                  <line
                    x1={x}
                    y1={pad1.top + innerH1}
                    x2={x}
                    y2={pad1.top + innerH1 + 5}
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={pad1.top + innerH1 + 20}
                    textAnchor="middle"
                    className="fill-slate-500 text-[11px] font-mono tabular-nums"
                  >
                    {age}
                  </text>
                </g>
              );
            })}
            <text
              x={pad1.left + innerW1 / 2}
              y={h1 - 6}
              textAnchor="middle"
              className="fill-slate-500 text-[11px]"
            >
              Độ tuổi của người lao động (tuổi)
            </text>

            {/* Life expectancy vertical marker */}
            {params.lifeExpectancy >= minAge && params.lifeExpectancy <= maxAge && (
              <g>
                <line
                  x1={xScale1(params.lifeExpectancy)}
                  y1={pad1.top}
                  x2={xScale1(params.lifeExpectancy)}
                  y2={pad1.top + innerH1}
                  stroke="#94a3b8"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={xScale1(params.lifeExpectancy)}
                  y={pad1.top - 10}
                  textAnchor="middle"
                  className="fill-slate-600 text-[10px] font-medium"
                >
                  Kỳ vọng {formatNumberVi(params.lifeExpectancy, 1)} tuổi
                </text>
              </g>
            )}

            {/* Area & Lines */}
            {result.eligibleForPension && (
              <path d={pensionAreaPath} fill="url(#pensionGrad)" />
            )}
            {includeNominalRef && params.referenceYieldRate > 0 && (
              <path
                d={lumpNominalPath}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
            )}
            <path
              d={lumpYieldPath}
              fill="none"
              stroke="#d97706"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {result.eligibleForPension && (
              <path
                d={pensionPath}
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
            )}

            {/* Break-even point marker */}
            {result.eligibleForPension &&
              result.breakEvenAgeWithYield !== null &&
              result.breakEvenAgeWithYield >= minAge &&
              result.breakEvenAgeWithYield <= maxAge &&
              (() => {
                const bx = xScale1(result.breakEvenAgeWithYield);
                const approxIdx = Math.min(
                  curve.length - 1,
                  Math.max(0, Math.round(result.breakEvenAgeWithYield - minAge))
                );
                const by = yScale1(curve[approxIdx]?.cumulativePension ?? 0);
                return (
                  <g>
                    <circle
                      cx={bx}
                      cy={by}
                      r="5.5"
                      fill="#ffffff"
                      stroke="#0f766e"
                      strokeWidth="2.5"
                    />
                    <rect
                      x={Math.min(
                        w1 - pad1.right - 128,
                        Math.max(pad1.left, bx - 64)
                      )}
                      y={Math.max(pad1.top, by - 30)}
                      width="128"
                      height="20"
                      rx="4"
                      fill="#0f172a"
                    />
                    <text
                      x={Math.min(
                        w1 - pad1.right - 64,
                        Math.max(pad1.left + 64, bx)
                      )}
                      y={Math.max(pad1.top + 13, by - 17)}
                      textAnchor="middle"
                      className="fill-white text-[10px] font-mono font-medium tabular-nums"
                    >
                      Hòa vốn: {formatNumberVi(result.breakEvenAgeWithYield, 1)} tuổi
                    </text>
                  </g>
                );
              })()}

            {/* Active hover crosshair */}
            {activePoint1 && (
              <g>
                <line
                  x1={xScale1(activePoint1.age)}
                  y1={pad1.top}
                  x2={xScale1(activePoint1.age)}
                  y2={pad1.top + innerH1}
                  stroke="#0f172a"
                  strokeOpacity="0.25"
                  strokeWidth="1"
                />
                {result.eligibleForPension && (
                  <circle
                    cx={xScale1(activePoint1.age)}
                    cy={yScale1(activePoint1.cumulativePension)}
                    r="4.5"
                    fill="#0f766e"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                )}
                <circle
                  cx={xScale1(activePoint1.age)}
                  cy={yScale1(activePoint1.lumpSumWithYield)}
                  r="4.5"
                  fill="#d97706"
                  stroke="#ffffff"
                  strokeWidth="2"
                />
              </g>
            )}
          </svg>
        </div>
      </section>
      )}

      {/* Chart 2: Tenure Correlation (5 - 40 years) */}
      {(chartView === 'tenure' || chartView === 'both') && (
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Tương quan theo số năm đóng bảo hiểm (5 – 40 năm)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Minh họa mức rút một lần (cột) và lương hưu hằng tháng (đường) trên cùng mức bình quân tiền lương (
              <span className="font-mono text-sm font-bold text-teal-800 tabular-nums">
                {formatVnd(result.mbqtlVnd)}
              </span>
              )
            </p>
          </div>
          {activeTenurePoint && (
            <div className="font-mono text-[13px] tabular-nums bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200 shrink-0">
              <span className="font-bold text-slate-900">
                Mốc {activeTenurePoint.years} năm:
              </span>{' '}
              <span className={`font-bold ${activeTenurePoint.eligibleForPension ? 'text-teal-800' : 'text-slate-400'}`}>
                Hưu{' '}
                {activeTenurePoint.eligibleForPension
                  ? `${formatMillionVnd(activeTenurePoint.monthlyPensionVnd, 1)}/tháng (${activeTenurePoint.pensionRatePercent}%)`
                  : '— (chưa đủ 15 năm)'}
              </span>{' '}
              ·{' '}
              <span className="font-bold text-amber-700">
                Rút 1 lần {formatMillionVnd(activeTenurePoint.lumpSumVnd, 0)}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-5 pb-3 mb-3 border-b border-slate-100 text-xs">
          <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
            <span className="w-3 h-3 rounded-xs bg-amber-500/80 inline-block" />
            Tiền rút một lần (triệu đồng · trục trái)
          </span>
          <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
            <span className="w-3 h-0.5 bg-teal-700 inline-block" />
            Lương hưu hằng tháng (triệu đồng/tháng · trục phải)
          </span>
          <span className="inline-flex items-center gap-2 text-slate-500">
            Mốc 15 năm: Ngưỡng tối thiểu hưởng lương hưu theo Luật Bảo hiểm xã hội năm 2024
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${w2} ${h2}`}
            className="w-full h-auto min-w-[540px] select-none"
            onMouseLeave={() => setHoveredTenure(null)}
            role="img"
            aria-label="Biểu đồ tương quan lương hưu và bảo hiểm xã hội một lần theo số năm đóng"
          >
            {/* Left & Right Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = pad2.top + innerH2 * (1 - ratio);
              const leftVal = maxLump2 * ratio;
              const rightVal = maxMonthlyPension2 * ratio;
              return (
                <g key={idx}>
                  <line
                    x1={pad2.left}
                    y1={y}
                    x2={w2 - pad2.right}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeWidth="1"
                  />
                  <text
                    x={pad2.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    className="fill-amber-700 text-[10px] font-mono tabular-nums"
                  >
                    {leftVal === 0 ? '0' : `${Math.round(leftVal / 1_000_000)} tr`}
                  </text>
                  <text
                    x={w2 - pad2.right + 8}
                    y={y + 4}
                    textAnchor="start"
                    className="fill-teal-700 text-[10px] font-mono tabular-nums"
                  >
                    {rightVal === 0
                      ? '0'
                      : `${(rightVal / 1_000_000).toFixed(1)} tr`}
                  </text>
                </g>
              );
            })}

            {/* Bars for Lump-sum */}
            {tenurePoints.map((pt, i) => {
              const slotW = innerW2 / tenurePoints.length;
              const cx = pad2.left + slotW * (i + 0.5);
              const barH = (pt.lumpSumVnd / maxLump2) * innerH2;
              const y = pad2.top + innerH2 - barH;
              const isHighlighted = pt.years === highlightedTenure;
              const isHovered = pt.years === hoveredTenure;

              return (
                <g
                  key={pt.years}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredTenure(pt.years)}
                >
                  <rect
                    x={pad2.left + slotW * i}
                    y={pad2.top}
                    width={slotW}
                    height={innerH2 + 24}
                    fill="transparent"
                  />
                  <rect
                    x={cx - barWidth / 2}
                    y={y}
                    width={barWidth}
                    height={Math.max(2, barH)}
                    rx="3"
                    fill={isHighlighted || isHovered ? '#d97706' : '#f59e0b'}
                    fillOpacity={isHighlighted || isHovered ? 0.95 : 0.45}
                  />
                  <text
                    x={cx}
                    y={pad2.top + innerH2 + 18}
                    textAnchor="middle"
                    className={`text-[11px] font-mono tabular-nums ${
                      isHighlighted
                        ? 'fill-slate-900 font-bold'
                        : 'fill-slate-500'
                    }`}
                  >
                    {pt.years}
                  </text>
                </g>
              );
            })}
            <text
              x={pad2.left + innerW2 / 2}
              y={h2 - 6}
              textAnchor="middle"
              className="fill-slate-500 text-[11px]"
            >
              Tổng số năm đóng bảo hiểm (năm)
            </text>

            {/* Line for Monthly Pension */}
            {(() => {
              const slotW = innerW2 / tenurePoints.length;
              const pts = tenurePoints.map((pt, i) => {
                const cx = pad2.left + slotW * (i + 0.5);
                const cy =
                  pad2.top +
                  innerH2 -
                  (pt.monthlyPensionVnd / maxMonthlyPension2) * innerH2;
                return { cx, cy, pt };
              });
              const d = pts
                .map(
                  (p, idx) =>
                    `${idx === 0 ? 'M' : 'L'}${p.cx.toFixed(1)},${p.cy.toFixed(1)}`
                )
                .join(' ');
              return (
                <g>
                  <path
                    d={d}
                    fill="none"
                    stroke="#0f766e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {pts.map(({ cx, cy, pt }) => {
                    const isHighlighted = pt.years === highlightedTenure;
                    const isHovered = pt.years === hoveredTenure;
                    return (
                      <circle
                        key={pt.years}
                        cx={cx}
                        cy={cy}
                        r={isHighlighted || isHovered ? 5.5 : 3.5}
                        fill={pt.eligibleForPension ? '#0f766e' : '#cbd5e1'}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    );
                  })}
                </g>
              );
            })()}
          </svg>
        </div>
      </section>
      )}
    </div>
  );
};
