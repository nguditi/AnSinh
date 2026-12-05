import React, { useEffect } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
  X,
} from 'lucide-react';
import {
  SimulationParams,
  SimulationResult,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';

export type TourStepId =
  | 'tour-step-profile'
  | 'tour-step-enrollment'
  | 'tour-step-salary'
  | 'tour-step-tenure'
  | 'tour-step-sector'
  | 'tour-step-assumptions'
  | 'tour-step-results';

export interface TourStepConfig {
  id: TourStepId;
  title: string;
  description: string;
  actionHint: string;
  dockSide: 'right' | 'left';
  getCurrentValueLabel: (
    params: SimulationParams,
    result: SimulationResult
  ) => string;
}

export const TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'tour-step-profile',
    title: '1. Xác nhận Giới tính & Năm sinh',
    description:
      'Theo Điều 169 Bộ luật Lao động, Nghị định 135/2020/NĐ-CP và Điều 66 Luật BHXH 2024, hai thông số này quyết định tuổi nghỉ hưu chuẩn và số năm đóng để đạt trần 75% (Nam 35 năm, Nữ 30 năm). Khi chỉnh năm sinh, năm bắt đầu đi làm sẽ tự gợi ý theo tuổi 21.',
    actionHint: 'Chọn Nam / Nữ và kéo thanh Năm sinh đúng với hồ sơ của bạn.',
    dockSide: 'right',
    getCurrentValueLabel: (params, result) =>
      `${params.gender === 'male' ? 'Nam' : 'Nữ'} · Sinh năm ${
        params.birthYear
      } (nghỉ hưu chuẩn ${result.standardRetireAgeYears} tuổi${
        result.standardRetireAgeMonths > 0
          ? ` ${result.standardRetireAgeMonths} tháng`
          : ''
      })`,
  },
  {
    id: 'tour-step-enrollment',
    title: '2. Xác nhận mốc tham gia lần đầu',
    description:
      'Theo Điều 70 Luật Bảo hiểm xã hội số 41/2024/QH15, người tham gia lần đầu từ 01/07/2025 trở đi không còn được rút một lần sau 12 tháng nghỉ việc thông thường (trừ 4 trường hợp đặc biệt).',
    actionHint: 'Xác nhận bạn bắt đầu đóng trước hay từ ngày 01/07/2025.',
    dockSide: 'right',
    getCurrentValueLabel: (params) =>
      params.enrollmentPeriod === 'before_2025_07'
        ? 'Tham gia trước 01/07/2025 (đủ điều kiện xét rút 1 lần nếu < 20 năm)'
        : 'Tham gia từ 01/07/2025 (hạn chế rút 1 lần theo luật mới)',
  },
  {
    id: 'tour-step-salary',
    title: '3. Nhập mức lương đóng bảo hiểm hiện tại',
    description:
      'Đây là mức lương tháng làm căn cứ trích đóng trên hợp đồng lao động (mức trần tối đa từ 01/07/2026 là 50,6 triệu ₫/tháng = 20 × 2,53 triệu đ theo Khoản 1 Điều 31 Luật BHXH 2024 và Nghị định 161/2026/NĐ-CP). Nếu lương qua các thời kỳ thay đổi nhiều, bạn có thể chuyển sang tab "Theo từng giai đoạn".',
    actionHint: 'Kéo thanh trượt hoặc nhấn nút − / + để đặt mức lương đóng.',
    dockSide: 'right',
    getCurrentValueLabel: (params) =>
      `${formatNumberVi(params.monthlySalaryMillion, 1)} triệu ₫/tháng`,
  },
  {
    id: 'tour-step-tenure',
    title: '4. Điền tổng thời gian đóng & Năm bắt đầu',
    description:
      'Theo Điều 64 và Điều 70 Luật BHXH 41/2024/QH15, từ 01/07/2025 chỉ cần đóng từ đủ 15 năm là đủ điều kiện hưởng lương hưu. Hệ thống sẽ tự tính năm ngừng đóng, thời gian bảo lưu chờ hưu hoặc số tháng rút một lần (1,5 tháng trước 2014; 2,0 tháng từ 2014).',
    actionHint: 'Điều chỉnh Tổng thời gian đóng và Năm bắt đầu tham gia.',
    dockSide: 'right',
    getCurrentValueLabel: (_params, result) =>
      `${formatNumberVi(result.roundedYears, 1)} năm đóng (từ ${
        result.contributionStartYear
      } đến ${result.stopContributingYear} · ${
        result.eligibleForPension
          ? `hưởng ${formatNumberVi(result.pensionRatePercent, 1)}%`
          : 'chưa đủ 15 năm hưởng hưu'
      })`,
  },
  {
    id: 'tour-step-sector',
    title: '5. Chọn khu vực làm việc & Tăng lương thực tế',
    description:
      'Theo Điều 72 Luật BHXH 41/2024/QH15 và Nghị định 158/2025/NĐ-CP: khu vực Tư nhân tính bình quân toàn bộ quá trình; khu vực Nhà nước (tham gia trước 2025) tính bình quân 5–20 năm cuối. Hệ số trượt giá Công văn 340/BHXH-CSXH được tự động áp dụng để quy đổi lương quá khứ.',
    actionHint:
      'Xác nhận khu vực Tư nhân hoặc Nhà nước và tốc độ tăng lương giai đoạn đã làm.',
    dockSide: 'right',
    getCurrentValueLabel: (params) =>
      `${params.sector === 'private' ? 'Tư nhân (toàn bộ)' : `Nhà nước (vào ${params.stateJoinYear})`} · Tăng lương ${formatNumberVi(params.salaryGrowthRate, 1)}%/năm`,
  },
  {
    id: 'tour-step-assumptions',
    title: '6. Kiểm tra giả định tài chính & Tuổi thọ',
    description:
      'Lương hưu được điều chỉnh tăng định kỳ sau khi nghỉ hưu (khác với hệ số trượt giá lúc chốt sổ), còn tiền rút một lần có thể gửi sinh lãi kép. Điều chỉnh các giả định này giúp so sánh hai phương án công bằng.',
    actionHint:
      'Chọn nhanh tuổi thọ kỳ vọng, mức tăng lương hưu hằng năm và lãi suất đầu tư.',
    dockSide: 'right',
    getCurrentValueLabel: (params) =>
      `Tuổi thọ ${formatNumberVi(params.lifeExpectancy, 1)} tuổi · Tăng hưu ${formatNumberVi(
        params.pensionIndexationRate,
        1
      )}%/năm · Lãi rút 1 lần ${formatNumberVi(params.referenceYieldRate, 1)}%/năm`,
  },
  {
    id: 'tour-step-results',
    title: '7. Đối chiếu kết quả & Điểm hòa vốn',
    description:
      'Toàn bộ 4 thẻ chỉ số và biểu đồ dòng tiền đã cập nhật theo thông số bạn vừa xác nhận. Bạn có thể bấm trực tiếp lên biểu đồ để ghim mốc tuổi hoặc kéo xuống xem bảng đối chiếu chi tiết và lịch sử tăng lương hưu.',
    actionHint:
      'Kiểm tra mức lương hưu, số tiền rút một lần và mốc tuổi hòa vốn bên phải.',
    dockSide: 'left',
    getCurrentValueLabel: (_params, result) =>
      result.eligibleForPension
        ? `Hưu ${formatVnd(result.monthlyPensionVnd)}/tháng · Rút 1 lần ${formatVnd(
            result.lumpSumVnd
          )}`
        : `Chưa đủ 15 năm hưởng hưu · Rút 1 lần ${formatVnd(result.lumpSumVnd)}`,
  },
];

export type TourStatus = 'closed' | 'prompt' | 'active';

interface GuidedTourProps {
  status: TourStatus;
  stepIndex: number;
  confirmedSteps: Set<TourStepId>;
  params: SimulationParams;
  result: SimulationResult;
  onStartTour: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onJumpToStep: (idx: number) => void;
  onCloseTour: () => void;
}

export const GuidedTour: React.FC<GuidedTourProps> = ({
  status,
  stepIndex,
  confirmedSteps,
  params,
  result,
  onStartTour,
  onNextStep,
  onPrevStep,
  onJumpToStep,
  onCloseTour,
}) => {
  const currentStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0];

  useEffect(() => {
    if (status === 'closed') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseTour();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, onCloseTour]);

  useEffect(() => {
    if (status !== 'active') return;
    const timer = window.setTimeout(() => {
      const target = document.getElementById(currentStep.id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [status, currentStep.id]);

  if (status === 'closed') return null;

  if (status === 'prompt') {
    return (
      <div
        role="dialog"
        aria-label="Gợi ý hướng dẫn nhập thông số lần đầu"
        className="fixed bottom-16 lg:bottom-5 right-3 left-3 sm:left-auto sm:right-5 z-40 sm:w-[400px] bg-white border-2 border-teal-600 rounded-xl shadow-xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-teal-800">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="font-display text-sm font-bold text-slate-900">
              Hướng dẫn nhập thông số (7 bước nhanh)
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseTour}
            aria-label="Đóng gợi ý hướng dẫn"
            className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Lần đầu sử dụng công cụ? Hệ thống có thể tự động cuộn và làm nổi bật từng thông số bạn cần điền hoặc xác nhận để xem kết quả chính xác nhất.
        </p>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCloseTour}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            Tự khám phá
          </button>
          <button
            type="button"
            onClick={onStartTour}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            Bắt đầu hướng dẫn
          </button>
        </div>
      </div>
    );
  }

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const dockPositionClass =
    currentStep.dockSide === 'left'
      ? 'lg:left-6 lg:right-auto'
      : 'lg:right-6 lg:left-auto';

  return (
    <div
      role="dialog"
      aria-label={`Hướng dẫn từng bước: ${currentStep.title}`}
      className={`fixed bottom-16 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 ${dockPositionClass} z-40 sm:w-[430px] bg-white border-2 border-teal-700 rounded-xl shadow-2xl p-4 sm:p-5 space-y-3.5`}
    >
      {/* Top Bar: Step counter + step progress + close */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
            Bước {stepIndex + 1} / {TOUR_STEPS.length}
          </span>
          <div className="flex items-center gap-1" aria-label="Tiến độ các bước">
            {TOUR_STEPS.map((step, idx) => {
              const isCurrent = idx === stepIndex;
              const isDone = confirmedSteps.has(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onJumpToStep(idx)}
                  title={step.title}
                  aria-label={`Đi tới ${step.title}`}
                  className={`h-2 rounded-sm transition-all cursor-pointer ${
                    isCurrent
                      ? 'w-5 bg-teal-700'
                      : isDone
                      ? 'w-2.5 bg-teal-500'
                      : 'w-2 bg-slate-200 hover:bg-slate-300'
                  }`}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onCloseTour}
          aria-label="Thoát hướng dẫn"
          title="Thoát hướng dẫn (Esc)"
          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Title & Explanation */}
      <div className="space-y-1.5">
        <h3 className="font-display text-sm sm:text-[15px] font-bold text-slate-900">
          {currentStep.title}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          {currentStep.description}
        </p>
      </div>

      {/* Live Value Confirmation Readout */}
      <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
        <div className="text-[11px] font-medium text-slate-500">
          Giá trị đang chọn trên màn hình:
        </div>
        <div className="font-sans text-xs font-bold text-teal-900 tabular-nums leading-snug">
          {currentStep.getCurrentValueLabel(params, result)}
        </div>
        <div className="text-[11px] text-amber-800 font-medium">
          {currentStep.actionHint}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-2 pt-0.5">
        <button
          type="button"
          onClick={onCloseTour}
          className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
        >
          Bỏ qua
        </button>

        <div className="flex items-center gap-2">
          {!isFirst && (
            <button
              type="button"
              onClick={onPrevStep}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Quay lại
            </button>
          )}
          <button
            type="button"
            onClick={onNextStep}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            {isLast ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Hoàn tất
              </>
            ) : (
              <>
                Xác nhận & Tiếp tục
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
