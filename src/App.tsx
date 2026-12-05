import { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Compass, Download } from 'lucide-react';
import {
  SimulationParams,
  formatMillionVnd,
  formatNumberVi,
  runSimulation,
} from './utils/bhxhCalculator';
import { VIETNAM_LIFE_EXPECTANCY } from './data/demographicBenchmarks';
import { DemographicContextStrip } from './components/DemographicContextStrip';
import { InputPanel } from './components/InputPanel';
import { KpiSummaryStrip } from './components/KpiSummaryStrip';
import { ComparisonCharts } from './components/ComparisonCharts';
import { ResultsComparisonTable } from './components/ResultsComparisonTable';
import { LegalReferenceSection, ReferenceTab } from './components/LegalReferenceSection';
import {
  GuidedTour,
  TOUR_STEPS,
  TourStatus,
  TourStepId,
} from './components/GuidedTour';

const TOUR_STORAGE_KEY = 'ansinh_bhxh_onboarding_done_v1';

const DEFAULT_PARAMS: SimulationParams = {
  inputMode: 'quick',
  gender: 'male',
  birthYear: 1997,
  workCondition: 'normal',
  earlyRetireYears: 0,
  enrollmentPeriod: 'before_2025_07',
  sector: 'private',
  stateJoinYear: 2018,
  monthlySalaryMillion: 15,
  totalYears: 22,
  startYear: 2018,
  postRetirementYears: 0,
  salaryGrowthRate: 3,
  lifeExpectancy: VIETNAM_LIFE_EXPECTANCY.overall,
  pensionIndexationRate: 6,
  referenceYieldRate: 5,
  stages: [
    {
      id: 'stage-1',
      startYear: 2018,
      endYear: 2022,
      monthsCount: 60,
      monthlySalaryVnd: 10_000_000,
      sector: 'private',
    },
    {
      id: 'stage-2',
      startYear: 2023,
      endYear: 2029,
      monthsCount: 84,
      monthlySalaryVnd: 15_000_000,
      sector: 'private',
    },
    {
      id: 'stage-3',
      startYear: 2030,
      endYear: 2039,
      monthsCount: 120,
      monthlySalaryVnd: 20_000_000,
      sector: 'private',
    },
  ],
};

export function App() {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [legalTab, setLegalTab] = useState<ReferenceTab>('citations');
  const [tourStatus, setTourStatus] = useState<TourStatus>('closed');
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [confirmedTourSteps, setConfirmedTourSteps] = useState<Set<TourStepId>>(
    () => new Set()
  );

  useEffect(() => {
    try {
      const done = window.localStorage.getItem(TOUR_STORAGE_KEY);
      if (!done) {
        const timer = window.setTimeout(() => {
          setTourStatus('prompt');
        }, 450);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const markTourSeen = () => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  const ensureModeForStep = (idx: number) => {
    const stepId = TOUR_STEPS[idx]?.id;
    if (
      stepId === 'tour-step-salary' ||
      stepId === 'tour-step-tenure' ||
      stepId === 'tour-step-sector'
    ) {
      setParams((prev) =>
        prev.inputMode === 'quick' ? prev : { ...prev, inputMode: 'quick' }
      );
    }
  };

  const handleStartTour = () => {
    setTourStepIndex(0);
    setConfirmedTourSteps(new Set());
    ensureModeForStep(0);
    setTourStatus('active');
    markTourSeen();
  };

  const handleCloseTour = () => {
    setTourStatus('closed');
    markTourSeen();
  };

  const handleNextTourStep = () => {
    const currentId = TOUR_STEPS[tourStepIndex]?.id;
    if (currentId) {
      setConfirmedTourSteps((prev) => {
        const next = new Set(prev);
        next.add(currentId);
        return next;
      });
    }
    if (tourStepIndex >= TOUR_STEPS.length - 1) {
      setTourStatus('closed');
      markTourSeen();
      return;
    }
    const nextIdx = tourStepIndex + 1;
    ensureModeForStep(nextIdx);
    setTourStepIndex(nextIdx);
  };

  const handlePrevTourStep = () => {
    const prevIdx = Math.max(0, tourStepIndex - 1);
    ensureModeForStep(prevIdx);
    setTourStepIndex(prevIdx);
  };

  const handleJumpTourStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(TOUR_STEPS.length - 1, idx));
    ensureModeForStep(clamped);
    setTourStepIndex(clamped);
  };

  const activeTourStepId =
    tourStatus === 'active' ? TOUR_STEPS[tourStepIndex]?.id ?? null : null;

  const result = useMemo(() => runSimulation(params), [params]);

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
  };

  const handleOpenLegalTab = (tab: ReferenceTab) => {
    setLegalTab(tab);
    document.getElementById('legal-reference')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleViewPensionHistory = () => {
    handleOpenLegalTab('pensionHistory');
  };

  const handleExportCsv = () => {
    const lines: string[] = [
      'Tuổi,Năm dương lịch,Giai đoạn,Lương hưu năm (VNĐ),Tổng lương hưu tích lũy (VNĐ),Rút một lần (+ lãi tham chiếu) (VNĐ),Rút một lần gốc (VNĐ),Giá trị Bảo hiểm y tế 95% tích lũy (VNĐ)',
      ...result.cashflowCurve.map((pt) =>
        [
          pt.age,
          pt.calendarYear,
          pt.phase === 'waiting' ? 'Bảo lưu chờ đủ tuổi hưu' : 'Đang nhận lương hưu',
          Math.round(pt.annualPensionNominal),
          pt.cumulativePension,
          pt.lumpSumWithYield,
          pt.lumpSumNominal,
          pt.cumulativeBhytBenefit,
        ].join(',')
      ),
    ];

    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mo-phong-bhxh-${params.gender}-${formatNumberVi(result.roundedYears, 1)}nam.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#simulator"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AnSinh BHXH
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#simulator"
              className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              Mô phỏng
            </a>
            <a
              href="#charts"
              className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              Biểu đồ
            </a>
            <a
              href="#comparison-table"
              className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              Bảng so sánh
            </a>
            <a
              href="#legal-reference"
              className="hover:text-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              Pháp lý
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleStartTour}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Hướng dẫn nhập</span>
              <span className="sm:hidden">Hướng dẫn</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Xuất bảng CSV
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Header with subtle architectural dot-grid backdrop and demographic context */}
        <section
          id="simulator"
          className="space-y-6 rounded-2xl border border-slate-200/70 bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] [background-size:20px_20px] p-5 sm:p-6 bg-white/60"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Luật Bảo hiểm xã hội số 41/2024/QH15</span>
              <span aria-hidden="true">·</span>
              <span>Công văn 340/BHXH-CSXH (2026)</span>
              <span aria-hidden="true">·</span>
              <span>Nghị định 161 & 162/2026/NĐ-CP</span>
              <span aria-hidden="true">·</span>
              <span>Nghị định 135/2020/NĐ-CP</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance max-w-3xl">
              Mô phỏng & So sánh hiệu quả Lương hưu hằng tháng với Bảo hiểm xã hội một lần
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 max-w-3xl leading-relaxed">
              Kéo các thanh trượt mức lương, thời gian đóng và năm bắt đầu tham gia để xem ngay mức hưởng, giai đoạn chờ bảo lưu nếu ngừng đóng sớm, tuổi hòa vốn dòng tiền và quyền lợi an sinh dài hạn.
            </p>
          </div>

          <DemographicContextStrip />
        </section>

        {/* Main Workspace Split: Left Control Panel + Right Sticky Live Visualization Viewport */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <InputPanel
              params={params}
              result={result}
              onChange={setParams}
              onReset={handleReset}
              onViewPensionHistory={handleViewPensionHistory}
              activeTourStepId={activeTourStepId}
              confirmedTourSteps={confirmedTourSteps}
              onStartTour={handleStartTour}
            />
          </div>

          <div
            id="tour-step-results"
            className={`lg:col-span-7 order-1 lg:order-2 lg:sticky lg:top-20 space-y-4 rounded-2xl transition-all duration-300 ${
              activeTourStepId === 'tour-step-results'
                ? 'ring-2 ring-teal-600 ring-offset-4 ring-offset-slate-50 shadow-[0_0_0_8px_rgba(15,118,110,0.1)]'
                : ''
            }`}
          >
            <KpiSummaryStrip params={params} result={result} />
            <ComparisonCharts params={params} result={result} />
          </div>
        </div>

        {/* Full-Width Detailed Comparison Table */}
        <ResultsComparisonTable
          params={params}
          result={result}
          onOpenLegalTab={handleOpenLegalTab}
        />

        {/* Legal References, Lookup Tables & Disclaimer */}
        <LegalReferenceSection activeTab={legalTab} onTabChange={setLegalTab} />
      </main>

      <GuidedTour
        status={tourStatus}
        stepIndex={tourStepIndex}
        confirmedSteps={confirmedTourSteps}
        params={params}
        result={result}
        onStartTour={handleStartTour}
        onNextStep={handleNextTourStep}
        onPrevStep={handlePrevTourStep}
        onJumpToStep={handleJumpTourStep}
        onCloseTour={handleCloseTour}
      />

      {/* Clean Institutional Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 pb-20 lg:pb-0">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            AnSinh BHXH · Công cụ mô phỏng tham khảo dựa trên Luật BHXH số 41/2024/QH15, Công văn 340/BHXH-CSXH và Nghị định 161, 162/2026/NĐ-CP.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://vbpl.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-800 hover:underline whitespace-nowrap"
            >
              vbpl.vn
            </a>
            <a
              href="https://chinhphu.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-800 hover:underline whitespace-nowrap"
            >
              chinhphu.vn
            </a>
            <a
              href="https://dichvucong.baohiemxahoi.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-800 hover:underline whitespace-nowrap"
            >
              dichvucong.baohiemxahoi.gov.vn
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Live Readout Bar when scrolling lower controls */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-4 py-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <div className="min-w-0">
              <div className="text-[10px] font-medium text-slate-500 truncate">
                {result.eligibleForPension
                  ? `Hưu (${Math.round(result.actualRetireAgeDecimal)}t)`
                  : 'Lương hưu'}
              </div>
              <div
                className={`font-display text-sm font-bold tabular-nums truncate ${
                  result.eligibleForPension ? 'text-teal-800' : 'text-slate-400'
                }`}
              >
                {result.eligibleForPension
                  ? `${formatMillionVnd(result.monthlyPensionVnd, 1)}/tháng`
                  : 'Chưa đủ 15 năm'}
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-medium text-slate-500 truncate">
                Rút 1 lần ({result.lumpSumPayoutAge}t)
              </div>
              <div className="font-display text-sm font-bold text-amber-700 tabular-nums truncate">
                {formatMillionVnd(result.lumpSumVnd, 0)}
              </div>
            </div>
          </div>

          <a
            href="#charts"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg whitespace-nowrap shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            Xem biểu đồ
          </a>
        </div>
      </div>
    </div>
  );
}

export default App;
