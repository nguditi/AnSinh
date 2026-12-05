import React, { useState } from 'react';
import { Plus, Trash2, RotateCcw, Compass, Check } from 'lucide-react';
import {
  ContributionStage,
  EnrollmentPeriod,
  Gender,
  InputMode,
  SalarySector,
  SimulationParams,
  SimulationResult,
  WorkCondition,
  formatMillionVnd,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';
import { SliderControl } from './SliderControl';
import { InfoTooltip } from './InfoTooltip';
import { TourStepId } from './GuidedTour';
import { CONTRIBUTION_CEILING_MILLION } from '../data/bhxhLegalData';

interface InputPanelProps {
  params: SimulationParams;
  result: SimulationResult;
  onChange: (updater: (prev: SimulationParams) => SimulationParams) => void;
  onReset: () => void;
  onViewPensionHistory?: () => void;
  activeTourStepId?: TourStepId | null;
  confirmedTourSteps?: Set<TourStepId>;
  onStartTour?: () => void;
}

type PanelGroupFilter = 'all' | 'profile' | 'salary' | 'assumptions';

export const InputPanel: React.FC<InputPanelProps> = ({
  params,
  result,
  onChange,
  onReset,
  onViewPensionHistory,
  activeTourStepId = null,
  confirmedTourSteps,
  onStartTour,
}) => {
  const [activeGroup, setActiveGroup] = useState<PanelGroupFilter>('all');

  const updateField = <K extends keyof SimulationParams>(
    key: K,
    value: SimulationParams[K]
  ) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const handleBirthYearChange = (newBirthYear: number) => {
    const autoStartYear = Math.min(2026, Math.max(1986, newBirthYear + 21));
    onChange((prev) => ({
      ...prev,
      birthYear: newBirthYear,
      startYear: autoStartYear,
      enrollmentPeriod:
        autoStartYear >= 2026 ? 'from_2025_07' : 'before_2025_07',
    }));
  };

  const applyPreset = (
    preset: 'stop_early_45' | 'young_15y' | 'full_35y' | 'early_withdraw_10y'
  ) => {
    if (preset === 'stop_early_45') {
      onChange((prev) => {
        const targetStopYear = prev.birthYear + 45;
        const canKeepStartYear =
          targetStopYear - prev.startYear >= 1 &&
          targetStopYear - prev.startYear <= 45;
        const nextStartYear = canKeepStartYear
          ? prev.startYear
          : Math.min(2026, Math.max(1986, prev.birthYear + 21));
        const nextTotalYears = Math.max(
          1,
          Math.min(45, targetStopYear - nextStartYear)
        );
        return {
          ...prev,
          inputMode: 'quick',
          startYear: nextStartYear,
          totalYears: nextTotalYears,
          postRetirementYears: 0,
        };
      });
    } else if (preset === 'young_15y') {
      onChange((prev) => ({
        ...prev,
        inputMode: 'quick',
        gender: 'female',
        totalYears: 15,
        postRetirementYears: 0,
      }));
    } else if (preset === 'full_35y') {
      onChange((prev) => ({
        ...prev,
        inputMode: 'quick',
        totalYears: 36,
        postRetirementYears: 1,
      }));
    } else {
      onChange((prev) => ({
        ...prev,
        inputMode: 'quick',
        totalYears: 10,
        postRetirementYears: 0,
      }));
    }
  };

  const handleStageUpdate = (
    id: string,
    patch: Partial<ContributionStage>
  ) => {
    onChange((prev) => ({
      ...prev,
      stages: prev.stages.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...patch };
        if (next.endYear < next.startYear) {
          next.endYear = next.startYear;
        }
        const maxPossibleMonths = (next.endYear - next.startYear + 1) * 12;
        if (patch.startYear !== undefined || patch.endYear !== undefined) {
          next.monthsCount = maxPossibleMonths;
        } else if (next.monthsCount > maxPossibleMonths) {
          next.monthsCount = maxPossibleMonths;
        }
        return next;
      }),
    }));
  };

  const addStage = () => {
    onChange((prev) => {
      const last = prev.stages[prev.stages.length - 1];
      const nextStart = last ? Math.min(2035, last.endYear + 1) : 2020;
      const nextEnd = Math.min(2040, nextStart + 4);
      const newStage: ContributionStage = {
        id: `stage-${Date.now()}`,
        startYear: nextStart,
        endYear: nextEnd,
        monthsCount: (nextEnd - nextStart + 1) * 12,
        monthlySalaryVnd: last ? last.monthlySalaryVnd : 12_000_000,
        sector: last ? last.sector : 'private',
      };
      return { ...prev, stages: [...prev.stages, newStage] };
    });
  };

  const removeStage = (id: string) => {
    onChange((prev) => {
      if (prev.stages.length <= 1) return prev;
      return { ...prev, stages: prev.stages.filter((s) => s.id !== id) };
    });
  };

  const ceilingYears = params.gender === 'female' ? 30 : 35;

  const workConditionOptions: {
    value: WorkCondition;
    label: string;
    hoverHint: string;
  }[] = [
    {
      value: 'normal',
      label: 'Bình thường',
      hoverHint: 'Làm việc trong môi trường tiêu chuẩn, nghỉ hưu đúng tuổi quy định.',
    },
    {
      value: 'hazardous',
      label: 'Nặng nhọc, độc hại',
      hoverHint:
        'Làm nghề nặng nhọc, độc hại hoặc vùng đặc biệt khó khăn từ đủ 15 năm: được nghỉ hưu sớm tối đa 5 năm mà không bị trừ tỷ lệ hưởng.',
    },
    {
      value: 'reduced_capacity',
      label: 'Suy giảm sức khỏe',
      hoverHint:
        'Suy giảm khả năng lao động từ 61% trở lên: được nghỉ hưu sớm nhưng mỗi năm nghỉ sớm bị trừ 2% tỷ lệ lương hưu.',
    },
  ];

  const effectiveGroup: PanelGroupFilter = activeTourStepId ? 'all' : activeGroup;
  const showProfile = effectiveGroup === 'all' || effectiveGroup === 'profile';
  const showSalary = effectiveGroup === 'all' || effectiveGroup === 'salary';
  const showAssumptions =
    effectiveGroup === 'all' || effectiveGroup === 'assumptions';

  const getStepWrapperClass = (stepId: TourStepId) =>
    activeTourStepId === stepId
      ? 'px-3 py-2.5 -mx-3 rounded-xl ring-2 ring-teal-600 ring-offset-2 bg-teal-50/45 shadow-[0_0_0_6px_rgba(15,118,110,0.1)] transition-all duration-300 space-y-4'
      : 'px-3 py-1 -mx-3 rounded-xl transition-all duration-200 space-y-4';

  const renderConfirmedNote = (stepId: TourStepId) => {
    if (!confirmedTourSteps?.has(stepId) || activeTourStepId === stepId) {
      return null;
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 ml-auto">
        <Check className="w-3 h-3" />
        Đã xác nhận
      </span>
    );
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      {/* Header & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Thông số mô phỏng
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kéo thanh trượt để cập nhật · Di chuột vào (?) để xem giải thích
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onStartTour && (
            <button
              type="button"
              onClick={onStartTour}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              Hướng dẫn
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 hover:text-slate-900 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mặc định
          </button>
        </div>
      </div>

      {/* Group Filter Tabs so users can jump straight to any parameter group without scrolling */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
        {(
          [
            { key: 'all', label: 'Tất cả' },
            { key: 'profile', label: 'Hồ sơ' },
            { key: 'salary', label: 'Lương & Đóng' },
            { key: 'assumptions', label: 'Giả định' },
          ] as { key: PanelGroupFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveGroup(tab.key)}
            className={`px-2 py-1.5 text-xs font-semibold rounded-md transition-colors truncate cursor-pointer ${
              activeGroup === tab.key
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Quick Scenario Presets */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Kịch bản mẫu thực tế
          </span>
          <InfoTooltip
            title="Kịch bản mẫu thực tế"
            meaning="Các hồ sơ mẫu phổ biến giúp bạn kiểm tra nhanh sự khác biệt khi ngừng đóng sớm, đóng đủ 15 năm, hoặc đóng vượt trần."
            whyItExists="Giúp người dùng hình dung ngay tác động của Luật Bảo hiểm xã hội năm 2024 mà không cần tự dò thông số từ đầu."
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => applyPreset('stop_early_45')}
            title="Chỉ điều chỉnh thời gian đóng để ngừng đóng ở tuổi 45, giữ nguyên năm sinh, giới tính và mức lương của bạn"
            className={`px-3 py-2 text-xs font-medium text-left border rounded-lg transition-colors truncate cursor-pointer ${
              params.inputMode === 'quick' && result.stopContributingAge === 45
                ? 'bg-teal-50 text-teal-900 border-teal-300 font-semibold'
                : 'text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 border-slate-200 hover:border-teal-200'
            }`}
          >
            Ngừng đóng lúc 45 tuổi
          </button>
          <button
            type="button"
            onClick={() => applyPreset('young_15y')}
            title="Chỉ chuyển giới tính Nữ và thời gian đóng 15 năm, giữ nguyên các thông số khác của bạn"
            className={`px-3 py-2 text-xs font-medium text-left border rounded-lg transition-colors truncate cursor-pointer ${
              params.inputMode === 'quick' &&
              params.gender === 'female' &&
              params.totalYears === 15
                ? 'bg-teal-50 text-teal-900 border-teal-300 font-semibold'
                : 'text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 border-slate-200 hover:border-teal-200'
            }`}
          >
            Nữ · Đóng đủ 15 năm
          </button>
          <button
            type="button"
            onClick={() => applyPreset('full_35y')}
            title="Chỉ đặt thời gian đóng 36 năm vượt trần 75%, giữ nguyên các thông số khác của bạn"
            className={`px-3 py-2 text-xs font-medium text-left border rounded-lg transition-colors truncate cursor-pointer ${
              params.inputMode === 'quick' && params.totalYears === 36
                ? 'bg-teal-50 text-teal-900 border-teal-300 font-semibold'
                : 'text-slate-700 bg-slate-50 hover:bg-teal-50 hover:text-teal-800 border-slate-200 hover:border-teal-200'
            }`}
          >
            Vượt trần · 36 năm
          </button>
          <button
            type="button"
            onClick={() => applyPreset('early_withdraw_10y')}
            title="Chỉ đặt thời gian đóng 10 năm (chưa đủ 15 năm hưởng hưu), giữ nguyên các thông số khác của bạn"
            className={`px-3 py-2 text-xs font-medium text-left border rounded-lg transition-colors truncate cursor-pointer ${
              params.inputMode === 'quick' && params.totalYears === 10
                ? 'bg-amber-50 text-amber-900 border-amber-300 font-semibold'
                : 'text-slate-700 bg-slate-50 hover:bg-amber-50 hover:text-amber-800 border-slate-200 hover:border-amber-200'
            }`}
          >
            Đóng 10 năm (chưa đủ hưu)
          </button>
        </div>
      </div>

      {/* Input Mode Segmented Control */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">
            Cách nhập liệu
          </span>
          <InfoTooltip
            title="Chế độ nhập liệu"
            meaning="Chọn giữa kéo thanh trượt nhanh (ước lượng quá trình đóng liên tục) hoặc nhập chi tiết từng giai đoạn có mức lương khác nhau."
            whyItExists="Thực tế nhiều người lao động có nhiều giai đoạn đổi công việc, chuyển từ khu vực Nhà nước sang Tư nhân hoặc gián đoạn đóng bảo hiểm."
          />
        </div>
        <div className="p-1 bg-slate-100 rounded-lg grid grid-cols-2 gap-1">
          {(
            [
              {
                key: 'quick',
                label: 'Thanh trượt nhanh',
                hint: 'Kéo thanh trượt để mô phỏng nhanh toàn bộ quá trình',
              },
              {
                key: 'detailed',
                label: 'Theo từng giai đoạn',
                hint: 'Chia nhỏ nhiều giai đoạn có mức lương và khu vực khác nhau',
              },
            ] as { key: InputMode; label: string; hint: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              title={tab.hint}
              onClick={() => updateField('inputMode', tab.key)}
              className={`px-3 py-2 text-xs font-semibold rounded-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                params.inputMode === tab.key
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Group 1: Hồ sơ người lao động */}
      {showProfile && (
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <h3 className="text-xs font-semibold text-slate-800">
          1. Hồ sơ cá nhân & Tuổi nghỉ hưu
        </h3>

        {/* Gender + Birth Year (Tour Step 1) */}
        <div
          id="tour-step-profile"
          className={getStepWrapperClass('tour-step-profile')}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-slate-700">Giới tính</span>
              <InfoTooltip
                title="Giới tính người lao động"
                meaning="Xác định lộ trình tuổi nghỉ hưu chuẩn và cách tính tỷ lệ hưởng lương hưu theo giới tính."
                whyItExists="Theo Điều 169 Bộ luật Lao động 45/2019/QH14, Nghị định 135/2020/NĐ-CP và Điều 66 Luật BHXH số 41/2024/QH15: Nam nghỉ hưu tiến tới 62 tuổi (đóng 35 năm đạt trần 75%), Nữ tiến tới 60 tuổi (đóng 30 năm đạt trần 75%)."
              />
            </div>
            <div className="flex items-center gap-2">
              {renderConfirmedNote('tour-step-profile')}
              <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    {
                      value: 'male',
                      label: 'Nam',
                      hint: 'Tuổi trần 62 tuổi (từ 2028) · Đóng 35 năm đạt tối đa 75%',
                    },
                    {
                      value: 'female',
                      label: 'Nữ',
                      hint: 'Tuổi trần 60 tuổi (từ 2035) · Đóng 30 năm đạt tối đa 75%',
                    },
                  ] as { value: Gender; label: string; hint: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.hint}
                    onClick={() => updateField('gender', opt.value)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      params.gender === opt.value
                        ? 'bg-white text-teal-800 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Birth Year Slider */}
          <SliderControl
            id="birth-year-slider"
            label="Năm sinh"
            value={params.birthYear}
            min={1965}
            max={2005}
            step={1}
            displayValue={`${params.birthYear}`}
            minLabel="1965"
            subLabel={
              <>
                Tuổi nghỉ hưu chuẩn:{' '}
                <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                  {result.standardRetireAgeYears} tuổi
                  {result.standardRetireAgeMonths > 0
                    ? ` ${result.standardRetireAgeMonths} tháng`
                    : ''}
                </span>{' '}
                (năm{' '}
                <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                  {result.standardRetireCalendarYear}
                </span>
                )
              </>
            }
            tooltip={{
              meaning:
                'Năm sinh của bạn dùng để tra cứu lộ trình tăng tuổi nghỉ hưu và tự động gợi ý năm bắt đầu đi làm đóng bảo hiểm ở tuổi 21.',
              whyItExists:
                'Theo Nghị định 135/2020/NĐ-CP, người sinh ở các năm khác nhau sẽ có độ tuổi nghỉ hưu chuẩn khác nhau (tăng dần 3 tháng/năm với nam đến 62 tuổi, 4 tháng/năm với nữ đến 60 tuổi).',
            }}
            onChange={handleBirthYearChange}
          />
        </div>

        {/* Work condition */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-slate-700">
              Điều kiện làm việc
            </span>
            <InfoTooltip
              title="Điều kiện làm việc khi đóng bảo hiểm"
              meaning="Phân loại môi trường lao động hoặc tình trạng sức khỏe để xác định bạn có được nghỉ hưu sớm hơn tuổi chuẩn hay không."
              whyItExists="Theo Điều 64 và Khoản 3 Điều 66 Luật BHXH số 41/2024/QH15, người làm nghề nặng nhọc/độc hại từ đủ 15 năm được nghỉ sớm tối đa 5 năm không bị trừ tỷ lệ; người suy giảm khả năng lao động từ 61% được nghỉ sớm hơn nhưng bị trừ 2% cho mỗi năm nghỉ sớm."
            />
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {workConditionOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                title={opt.hoverHint}
                onClick={() => updateField('workCondition', opt.value)}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors truncate cursor-pointer ${
                  params.workCondition === opt.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {params.workCondition !== 'normal' && (
          <SliderControl
            id="early-retire-slider"
            label="Số năm nghỉ hưu sớm"
            value={params.earlyRetireYears}
            min={0}
            max={params.workCondition === 'reduced_capacity' ? 10 : 5}
            step={1}
            displayValue={`${params.earlyRetireYears} năm`}
            minLabel="0 năm"
            subLabel={
              params.workCondition === 'reduced_capacity' ? (
                <>
                  Bị trừ{' '}
                  <span className="font-sans text-sm font-bold text-amber-700 tabular-nums">
                    {result.earlyPenaltyPercent}%
                  </span>{' '}
                  tỷ lệ hưởng lương hưu
                </>
              ) : (
                <span className="text-[13px] font-semibold text-teal-800">
                  Không bị trừ tỷ lệ hưởng lương hưu
                </span>
              )
            }
            accentColor="amber"
            tooltip={{
              meaning:
                'Số năm bạn dự kiến nhận lương hưu sớm hơn tuổi nghỉ hưu chuẩn của năm sinh.',
              whyItExists:
                'Người làm nghề nặng nhọc, độc hại (tối đa 5 năm) giữ nguyên tỷ lệ hưởng; người nghỉ sớm do suy giảm khả năng lao động từ 61% trở lên bị trừ 2% cho mỗi năm nghỉ trước tuổi.',
            }}
            onChange={(val) => updateField('earlyRetireYears', val)}
          />
        )}

        {/* Enrollment Date Cut-off (Tour Step 2) */}
        <div
          id="tour-step-enrollment"
          className={
            activeTourStepId === 'tour-step-enrollment'
              ? 'px-3 py-2.5 -mx-3 rounded-xl ring-2 ring-teal-600 ring-offset-2 bg-teal-50/45 shadow-[0_0_0_6px_rgba(15,118,110,0.1)] transition-all duration-300 space-y-2'
              : 'px-3 py-1 -mx-3 rounded-xl transition-all duration-200 space-y-2'
          }
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-slate-700">
                Mốc tham gia bảo hiểm lần đầu
              </span>
              <InfoTooltip
                title="Mốc tham gia lần đầu (Trước hay Từ 01/07/2025)"
                meaning="Xác định lần đầu tiên bạn bắt đầu đóng Bảo hiểm xã hội rơi vào trước hay từ ngày Luật Bảo hiểm xã hội năm 2024 có hiệu lực (01/07/2025)."
                whyItExists="Theo Điều 70 Luật Bảo hiểm xã hội năm 2024, người tham gia từ 01/07/2025 trở đi không còn được rút một lần sau 12 tháng nghỉ việc thông thường (trừ 4 trường hợp đặc biệt như định cư nước ngoài hoặc bệnh hiểm nghèo)."
              />
            </div>
            {renderConfirmedNote('tour-step-enrollment')}
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                {
                  value: 'before_2025_07',
                  label: 'Trước 01/07/2025',
                  hint: 'Vẫn được rút bảo hiểm 1 lần sau 12 tháng nghỉ việc nếu đóng chưa đủ 20 năm',
                },
                {
                  value: 'from_2025_07',
                  label: 'Từ 01/07/2025',
                  hint: 'Không được rút 1 lần sau 12 tháng nghỉ việc thông thường theo luật mới',
                },
              ] as { value: EnrollmentPeriod; label: string; hint: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                title={opt.hint}
                onClick={() => updateField('enrollmentPeriod', opt.value)}
                className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  params.enrollmentPeriod === opt.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* Group 2: Mức lương & Thời gian đóng */}
      {showSalary && (
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <h3 className="text-xs font-semibold text-slate-800">
          2. Tiền lương & Quá trình đóng bảo hiểm
        </h3>

        {params.inputMode === 'quick' ? (
          <>
            <div
              id="tour-step-salary"
              className={
                activeTourStepId === 'tour-step-salary'
                  ? 'px-3 py-2.5 -mx-3 rounded-xl ring-2 ring-teal-600 ring-offset-2 bg-teal-50/45 shadow-[0_0_0_6px_rgba(15,118,110,0.1)] transition-all duration-300'
                  : 'px-3 py-1 -mx-3 rounded-xl transition-all duration-200'
              }
            >
              <SliderControl
                id="salary-slider"
                label="Mức lương đóng bảo hiểm hiện tại"
                value={params.monthlySalaryMillion}
                min={3}
                max={CONTRIBUTION_CEILING_MILLION}
                step={0.5}
                displayValue={`${formatNumberVi(params.monthlySalaryMillion, 1)} triệu ₫/tháng`}
                minLabel="3,0 triệu ₫"
                maxLabel="50,6 triệu ₫ (trần từ 01/07/2026)"
                tooltip={{
                  meaning:
                    'Mức tiền lương tháng làm căn cứ trích đóng Bảo hiểm xã hội trên bảng lương (thường bằng lương cơ bản cộng phụ cấp đóng bảo hiểm).',
                  whyItExists:
                    'Theo Khoản 1 Điều 31 Luật BHXH số 41/2024/QH15 và Nghị định 161/2026/NĐ-CP (áp dụng từ 01/07/2026), mức lương đóng tối đa bằng 20 lần mức tham chiếu = 20 × 2.530.000 đ = 50,6 triệu đồng/tháng (mức trần trước 01/07/2026 là 46,8 triệu đồng/tháng).',
                }}
                onChange={(val) => updateField('monthlySalaryMillion', val)}
              />
            </div>

            <div
              id="tour-step-tenure"
              className={getStepWrapperClass('tour-step-tenure')}
            >
              <SliderControl
                id="years-slider"
                label="Tổng thời gian đóng bảo hiểm"
                value={params.totalYears}
                min={1}
                max={45}
                step={0.5}
                displayValue={`${formatNumberVi(params.totalYears, 1)} năm`}
                minLabel="1 năm"
                subLabel={
                  params.totalYears >= 15 ? (
                    <>
                      Đạt ngưỡng tối thiểu 15 năm (tỷ lệ hưởng{' '}
                      <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                        {formatNumberVi(result.pensionRatePercent, 1)}%
                      </span>
                      )
                    </>
                  ) : (
                    <span className="text-[13px] font-semibold text-amber-700">
                      Chưa đủ tối thiểu 15 năm để hưởng lương hưu
                    </span>
                  )
                }
                tooltip={{
                  meaning:
                    'Tổng số năm bạn tham gia đóng Bảo hiểm xã hội cộng dồn (kể cả đóng ngắt quãng).',
                  whyItExists:
                    'Theo Điều 64 và Điều 66 Luật BHXH số 41/2024/QH15, điều kiện tối thiểu hưởng lương hưu giảm từ 20 năm xuống 15 năm. Đóng càng lâu thì tỷ lệ hưởng lương hưu (tối đa 75%) và số tiền rút một lần càng tăng.',
                }}
                onChange={(val) => updateField('totalYears', val)}
              />

              <SliderControl
                id="start-year-slider"
                label="Năm bắt đầu đóng bảo hiểm"
                value={params.startYear}
                min={1986}
                max={2026}
                step={1}
                displayValue={
                  <>
                    {params.startYear}{' '}
                    <span className="text-teal-800">
                      ({result.contributionStartAge} tuổi)
                    </span>
                  </>
                }
                minLabel="1986"
                subLabel={
                  <>
                    Trước 2014:{' '}
                    <span className="font-sans text-[13px] font-bold text-slate-900 tabular-nums">
                      {formatNumberVi(result.yearsBefore2014, 1)} năm
                    </span>{' '}
                    · Từ 2014:{' '}
                    <span className="font-sans text-[13px] font-bold text-slate-900 tabular-nums">
                      {formatNumberVi(result.yearsFrom2014, 1)} năm
                    </span>
                  </>
                }
                tooltip={{
                  meaning:
                    'Năm đầu tiên bạn bắt đầu tham gia đóng bảo hiểm. Kết hợp với tổng số năm đóng để tính chính xác năm và độ tuổi bạn ngừng đóng.',
                  whyItExists:
                    'Có 2 căn cứ trực tiếp: (1) Khoản 2 Điều 70 Luật BHXH 41/2024/QH15 tính mức rút 1 lần khác nhau giữa trước 2014 (1,5 tháng/năm) và từ 2014 (2,0 tháng/năm); (2) Hệ số trượt giá Công văn 340/BHXH-CSXH thay đổi theo từng năm đóng.',
                }}
                onChange={(val) => {
                  onChange((prev) => ({
                    ...prev,
                    startYear: val,
                    enrollmentPeriod:
                      val >= 2026 ? 'from_2025_07' : 'before_2025_07',
                  }));
                }}
              />
            </div>

            {/* Early stop / Visual Timeline Readout Card */}
            {(() => {
              const retireAgeRounded = Math.round(result.actualRetireAgeDecimal);
              const spanEndAge = Math.max(
                retireAgeRounded,
                result.stopContributingAge
              );
              const totalSpan = Math.max(
                1,
                spanEndAge - result.contributionStartAge
              );
              const contribPct = Math.min(
                100,
                Math.max(
                  6,
                  ((result.stopContributingAge - result.contributionStartAge) /
                    totalSpan) *
                    100
                )
              );
              const waitPct = Math.max(0, 100 - contribPct);

              return (
                <div className="p-4 bg-teal-50/45 border border-teal-200/80 rounded-xl space-y-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700">
                      Thời điểm ngừng đóng dự kiến
                    </span>
                    <div className="font-display text-base sm:text-lg font-bold text-teal-900 tabular-nums">
                      Năm {result.stopContributingYear}{' '}
                      <span className="text-teal-700">
                        ({result.stopContributingAge} tuổi)
                      </span>
                    </div>
                  </div>

                  {/* Proportional Career Milestone Track */}
                  {result.eligibleForPension ? (
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full rounded-md bg-slate-200/80 overflow-hidden flex">
                        <div
                          className="h-full bg-teal-700 transition-all duration-200"
                          style={{ width: `${contribPct}%` }}
                          title={`Đóng bảo hiểm ${formatNumberVi(result.roundedYears, 1)} năm`}
                        />
                        {result.stoppedEarlyBeforeRetirement && waitPct > 0 && (
                          <div
                            className="h-full bg-amber-400/80 transition-all duration-200"
                            style={{ width: `${waitPct}%` }}
                            title={`Thời gian chờ đủ tuổi nghỉ hưu: ${result.waitingYearsBeforeRetirement} năm`}
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-sans tabular-nums text-slate-600">
                        <span>Bắt đầu: {result.contributionStartAge}t</span>
                        {result.stoppedEarlyBeforeRetirement ? (
                          <span className="font-bold text-amber-700">
                            Ngừng: {result.stopContributingAge}t (chờ{' '}
                            {result.waitingYearsBeforeRetirement} năm)
                          </span>
                        ) : (
                          <span className="font-bold text-teal-800">
                            Đóng liên tục đến hưu
                          </span>
                        )}
                        <span className="font-bold text-teal-800">
                          Nghỉ hưu: {retireAgeRounded}t
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="h-2.5 w-full rounded-md bg-slate-200/80 overflow-hidden flex">
                        <div
                          className="h-full bg-amber-500 transition-all duration-200"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(5, (result.roundedYears / 15) * 100)
                            )}%`,
                          }}
                          title={`Đã đóng ${formatNumberVi(result.roundedYears, 1)} / 15 năm tối thiểu`}
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-sans tabular-nums text-slate-600">
                        <span>Bắt đầu: {result.contributionStartAge}t</span>
                        <span className="font-bold text-amber-700">
                          Mới đạt {formatNumberVi(result.roundedYears, 1)} / 15 năm
                        </span>
                        <span className="font-bold text-slate-700">
                          Thiếu {formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm
                        </span>
                      </div>
                    </div>
                  )}

                  {!result.eligibleForPension ? (
                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-teal-200/70">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-medium text-slate-600">
                          Nếu rút 1 lần (sau 12 tháng)
                        </div>
                        <div className="font-display text-base font-bold text-amber-700 tabular-nums">
                          Tuổi {result.lumpSumPayoutAge}
                        </div>
                        <div className="text-[11px] text-slate-600 leading-snug">
                          Thực nhận{' '}
                          <span className="font-sans text-xs font-bold text-amber-700 tabular-nums">
                            {formatVnd(result.lumpSumVnd)}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-0.5 pl-3 border-l border-teal-200/70">
                        <div className="text-[11px] font-medium text-slate-600">
                          Phương án lương hưu
                        </div>
                        <div className="font-display text-base font-bold text-slate-400 tabular-nums">
                          Chưa đủ điều kiện
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">
                          Cần đóng thêm{' '}
                          <span className="font-sans text-xs font-bold text-slate-700 tabular-nums">
                            {formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm
                          </span>{' '}
                          nữa để hưởng
                        </div>
                      </div>
                    </div>
                  ) : result.stoppedEarlyBeforeRetirement ? (
                    <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-teal-200/70">
                      <div className="space-y-0.5">
                        <div className="text-[11px] font-medium text-slate-600">
                          Nếu rút 1 lần (sau 12 tháng)
                        </div>
                        <div className="font-display text-base font-bold text-amber-700 tabular-nums">
                          Tuổi {result.lumpSumPayoutAge}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">
                          Nhận sớm{' '}
                          <span className="font-sans text-xs font-bold text-amber-700 tabular-nums">
                            {result.waitingYearsBeforeRetirement} năm
                          </span>{' '}
                          trước tuổi hưu
                        </div>
                      </div>
                      <div className="space-y-0.5 pl-3 border-l border-teal-200/70">
                        <div className="text-[11px] font-medium text-slate-600">
                          Nếu giữ sổ nhận lương hưu
                        </div>
                        <div className="font-display text-base font-bold text-teal-800 tabular-nums">
                          Tuổi {retireAgeRounded}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">
                          Bảo lưu chờ{' '}
                          <span className="font-sans text-xs font-bold text-teal-800 tabular-nums">
                            {result.waitingYearsBeforeRetirement} năm
                          </span>{' '}
                          để hưởng
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="pt-2 border-t border-teal-200/70 text-xs text-slate-600 leading-relaxed">
                      Đóng bảo hiểm đến đúng hoặc vượt quá tuổi nghỉ hưu (
                      <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                        {retireAgeRounded} tuổi
                      </span>
                      ), bắt đầu nhận lương hưu ngay khi nghỉ việc.
                    </p>
                  )}
                </div>
              );
            })()}

            {/* Sector + Salary Growth (Tour Step 5) */}
            <div
              id="tour-step-sector"
              className={getStepWrapperClass('tour-step-sector')}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-slate-700">
                      Khu vực tính bình quân tiền lương
                    </span>
                    <InfoTooltip
                      title="Khu vực làm việc (Tư nhân hay Nhà nước)"
                      meaning="Chọn cách tính mức bình quân tiền lương đóng bảo hiểm dựa trên doanh nghiệp tư nhân hay cơ quan Nhà nước hưởng lương theo ngạch bậc."
                      whyItExists="Theo Điều 72 Luật BHXH 41/2024/QH15 và Nghị định 158/2025/NĐ-CP: khu vực Tư nhân tính bình quân toàn bộ quá trình; khu vực Nhà nước tham gia trước năm 2025 tính bình quân 5 đến 20 năm cuối trước khi nghỉ hưu."
                    />
                  </div>
                  {renderConfirmedNote('tour-step-sector')}
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  {(
                    [
                      {
                        value: 'private',
                        label: 'Tư nhân (Toàn bộ)',
                        hint: 'Tính bình quân toàn bộ số tháng đã đóng từ đầu đến cuối',
                      },
                      {
                        value: 'state',
                        label: 'Nhà nước (Cuối kỳ)',
                        hint: 'Tính bình quân 5, 6, 8, 10, 15 hoặc 20 năm cuối tùy năm vào biên chế',
                      },
                    ] as { value: SalarySector; label: string; hint: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      title={opt.hint}
                      onClick={() => updateField('sector', opt.value)}
                      className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        params.sector === opt.value
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {params.sector === 'state' && (
                <SliderControl
                  id="state-join-slider"
                  label="Năm vào biên chế Nhà nước"
                  value={params.stateJoinYear}
                  min={1990}
                  max={2026}
                  step={1}
                  displayValue={`${params.stateJoinYear}`}
                  minLabel="1990"
                  subLabel={
                    <span className="text-[13px] font-semibold text-teal-800">
                      {result.stateAveragingWindowLabel}
                    </span>
                  }
                  tooltip={{
                    meaning:
                      'Mốc năm bắt đầu đóng bảo hiểm theo chế độ tiền lương do Nhà nước quy định.',
                    whyItExists:
                      'Theo Nghị định 158/2025/NĐ-CP và Thông tư 12/2025/TT-BNV, mốc này quyết định số năm cuối được lấy để tính mức bình quân tiền lương (từ 5 năm cuối nếu trước 1995 cho đến toàn bộ quá trình nếu từ năm 2025).',
                  }}
                  onChange={(val) => updateField('stateJoinYear', val)}
                />
              )}

              <SliderControl
                id="salary-growth-slider"
                label="Tăng lương thực tế qua các năm"
                value={params.salaryGrowthRate}
                min={0}
                max={10}
                step={0.5}
                displayValue={`${formatNumberVi(params.salaryGrowthRate, 1)}%/năm`}
                minLabel="0%"
                maxLabel="10%"
                tooltip={{
                  meaning:
                    'Tốc độ tăng lương thực tế bình quân mỗi năm trong giai đoạn đã đi làm trước năm hiện tại (quy đổi về mặt bằng giá năm 2026).',
                  whyItExists:
                    'Mức lương những năm đầu đi làm thường thấp hơn hiện tại; các năm tương lai được giữ theo mặt bằng giá hiện hành năm 2026 để đối chiếu công bằng với mức lương hiện tại và tránh lương hưu bị phình cao bất hợp lý do lạm phát tương lai.',
                }}
                onChange={(val) => updateField('salaryGrowthRate', val)}
              />
            </div>

            {result.roundedYears > ceilingYears && (
              <SliderControl
                id="post-retire-years-slider"
                label="Số năm đóng tiếp sau tuổi nghỉ hưu"
                value={Math.min(
                  params.postRetirementYears,
                  result.roundedYears - ceilingYears
                )}
                min={0}
                max={Math.max(0, result.roundedYears - ceilingYears)}
                step={0.5}
                displayValue={`${formatNumberVi(
                  Math.min(
                    params.postRetirementYears,
                    result.roundedYears - ceilingYears
                  ),
                  1
                )} năm`}
                minLabel="0 năm"
                subLabel={
                  <>
                    Được hưởng{' '}
                    <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                      2,0 tháng
                    </span>{' '}
                    lương bình quân / mỗi năm
                  </>
                }
                tooltip={{
                  meaning:
                    'Số năm bạn đóng vượt mức trần 75% và diễn ra sau khi đã đủ tuổi nghỉ hưu.',
                  whyItExists:
                    'Theo Điều 68 Luật Bảo hiểm xã hội năm 2024, mỗi năm đóng vượt trần trước tuổi nghỉ hưu chỉ nhận trợ cấp 0,5 tháng lương bình quân, nhưng mỗi năm đóng tiếp sau khi đủ tuổi nghỉ hưu được thưởng tới 2,0 tháng lương bình quân.',
                }}
                onChange={(val) => updateField('postRetirementYears', val)}
              />
            )}
          </>
        ) : (
          /* Detailed Multi-Stage Slider Editor */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">
                Tổng cộng:{' '}
                <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                  {result.totalMonths} tháng
                </span>{' '}
                (làm tròn{' '}
                <span className="font-sans text-sm font-bold text-teal-800 tabular-nums">
                  {formatNumberVi(result.roundedYears, 1)} năm
                </span>
                )
              </span>
              <button
                type="button"
                onClick={addStage}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm giai đoạn
              </button>
            </div>

            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {params.stages.map((stage, idx) => {
                const salaryMil = stage.monthlySalaryVnd / 1_000_000;
                const maxMonths = (stage.endYear - stage.startYear + 1) * 12;
                return (
                  <div
                    key={stage.id}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-800">
                        Giai đoạn {idx + 1} · {stage.startYear}–{stage.endYear}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="Chuyển đổi giữa khu vực Tư nhân và Nhà nước cho giai đoạn này"
                          onClick={() =>
                            handleStageUpdate(stage.id, {
                              sector:
                                stage.sector === 'private' ? 'state' : 'private',
                            })
                          }
                          className="px-2 py-0.5 text-xs font-medium bg-white border border-slate-200 rounded text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          {stage.sector === 'private' ? 'Tư nhân' : 'Nhà nước'}
                        </button>
                        {params.stages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeStage(stage.id)}
                            aria-label={`Xóa giai đoạn ${idx + 1}`}
                            className="p-1 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <SliderControl
                        id={`stage-start-${stage.id}`}
                        label="Từ năm"
                        value={stage.startYear}
                        min={1990}
                        max={2035}
                        step={1}
                        displayValue={`${stage.startYear}`}
                        onChange={(val) =>
                          handleStageUpdate(stage.id, { startYear: val })
                        }
                      />
                      <SliderControl
                        id={`stage-end-${stage.id}`}
                        label="Đến năm"
                        value={stage.endYear}
                        min={stage.startYear}
                        max={2040}
                        step={1}
                        displayValue={`${stage.endYear}`}
                        onChange={(val) =>
                          handleStageUpdate(stage.id, { endYear: val })
                        }
                      />
                    </div>

                    <SliderControl
                      id={`stage-months-${stage.id}`}
                      label="Số tháng thực đóng"
                      value={stage.monthsCount}
                      min={1}
                      max={maxMonths}
                      step={1}
                      displayValue={`${stage.monthsCount} tháng`}
                      onChange={(val) =>
                        handleStageUpdate(stage.id, { monthsCount: val })
                      }
                    />

                    <SliderControl
                      id={`stage-salary-${stage.id}`}
                      label="Mức lương đóng gốc"
                      value={salaryMil}
                      min={2}
                      max={CONTRIBUTION_CEILING_MILLION}
                      step={0.5}
                      minLabel="2,0 triệu ₫"
                      maxLabel="50,6 triệu ₫ (trần 07/2026)"
                      displayValue={formatMillionVnd(stage.monthlySalaryVnd, 1)}
                      onChange={(val) =>
                        handleStageUpdate(stage.id, {
                          monthlySalaryVnd: Math.round(val * 1_000_000),
                        })
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Group 3: Giả định dự phóng & So sánh (Tour Step 6) */}
      {showAssumptions && (
      <div
        id="tour-step-assumptions"
        className={`pt-4 border-t border-slate-100 ${getStepWrapperClass(
          'tour-step-assumptions'
        )}`}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-800">
            3. Giả định tài chính để đối chiếu công bằng
          </h3>
          {renderConfirmedNote('tour-step-assumptions')}
        </div>

        <div className="space-y-2">
          <SliderControl
            id="life-expectancy-slider"
            label="Tuổi thọ kỳ vọng để so sánh"
            value={params.lifeExpectancy}
            min={65}
            max={95}
            step={0.1}
            displayValue={`${formatNumberVi(params.lifeExpectancy, 1)} tuổi`}
            minLabel="65 tuổi"
            subLabel="Tham chiếu TB Việt Nam: 74,7 tuổi"
            tooltip={{
              meaning:
                'Mốc tuổi giả định dùng để tổng kết toàn bộ số tiền lương hưu bạn nhận được đến cuối đời so với phương án rút một lần. Theo Tổng cục Thống kê & Bộ Y tế (2024–2025), tuổi thọ TB Việt Nam đạt 74,7 tuổi (Nam 72,3; Nữ 77,3), trong đó số năm sống khỏe mạnh là 65,5 năm (WHO).',
              whyItExists:
                'Lương hưu chi trả suốt đời nên sống càng lâu tổng giá trị nhận được càng vượt trội, đặc biệt trong khoảng 9,2 năm cuối đời khi chi phí y tế tăng cao.',
            }}
            onChange={(val) => updateField('lifeExpectancy', Math.round(val * 10) / 10)}
          />
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 mr-1">Chọn nhanh theo thống kê:</span>
            {[
              { label: 'Nam (72,3)', val: 72.3 },
              { label: 'Việt Nam (74,7)', val: 74.7 },
              { label: 'Nữ (77,3)', val: 77.3 },
            ].map((b) => (
              <button
                key={b.val}
                type="button"
                onClick={() => updateField('lifeExpectancy', b.val)}
                className={`px-2 py-0.5 rounded border transition-colors tabular-nums cursor-pointer ${
                  Math.abs(params.lifeExpectancy - b.val) < 0.05
                    ? 'bg-teal-50 text-teal-800 border-teal-300 font-semibold'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <SliderControl
            id="pension-indexation-slider"
            label="Điều chỉnh tăng lương hưu hằng năm"
            value={params.pensionIndexationRate}
            min={0}
            max={8}
            step={0.5}
            displayValue={`${formatNumberVi(params.pensionIndexationRate, 1)}%/năm`}
            minLabel="0%"
            maxLabel="8% (cao)"
            subLabel={
              <span className="text-slate-600">
                Áp dụng{' '}
                <span className="font-semibold text-teal-800">sau khi nghỉ hưu</span>{' '}
                (khác hệ số trượt giá)
              </span>
            }
            tooltip={{
              meaning:
                'Không phải hệ số trượt giá tiền lương đóng bảo hiểm. Đây là tỷ lệ Nhà nước tăng trực tiếp số tiền lương hưu hằng tháng cho người ĐÃ nghỉ hưu (Điều 67 Luật Bảo hiểm xã hội năm 2024).',
              whyItExists:
                'Cần phân biệt rõ 2 bước: (1) Hệ số trượt giá (Công văn 340) chỉ dùng 1 lần lúc chốt hồ sơ để quy đổi lương quá khứ thành mức hưu ban đầu; (2) Sau khi đã nghỉ hưu, định kỳ Nhà nước tiếp tục điều chỉnh tăng lương hưu (bình quân giai đoạn 2015–2026 khoảng ~5,9%/năm danh nghĩa).',
            }}
            onChange={(val) => updateField('pensionIndexationRate', val)}
          />
          <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-slate-500 mr-0.5">Tham chiếu:</span>
              {[
                { label: '0% (giữ nguyên)', val: 0 },
                { label: '3,0% (thận trọng)', val: 3 },
                { label: '6,0% (lịch sử 2015–2026)', val: 6 },
              ].map((b) => (
                <button
                  key={b.val}
                  type="button"
                  onClick={() => updateField('pensionIndexationRate', b.val)}
                  className={`px-2 py-0.5 rounded border transition-colors tabular-nums cursor-pointer ${
                    Math.abs(params.pensionIndexationRate - b.val) < 0.05
                      ? 'bg-teal-50 text-teal-800 border-teal-300 font-semibold'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
            {onViewPensionHistory && (
              <button
                type="button"
                onClick={onViewPensionHistory}
                className="font-medium text-teal-700 hover:text-teal-900 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Xem lịch sử 2015–2026 ↓
              </button>
            )}
          </div>
        </div>

        <SliderControl
          id="reference-yield-slider"
          label="Lãi suất giả định khi rút một lần"
          value={params.referenceYieldRate}
          min={0}
          max={10}
          step={0.5}
          displayValue={`${formatNumberVi(params.referenceYieldRate, 1)}%/năm`}
          minLabel="0% (giữ tiền mặt)"
          maxLabel="10% (đầu tư)"
          accentColor="amber"
          tooltip={{
            meaning:
              'Mức sinh lời hằng năm nếu bạn chọn rút Bảo hiểm xã hội một lần rồi mang số tiền đó đi gửi tiết kiệm ngân hàng hoặc đầu tư.',
            whyItExists:
              'Nếu bạn ngừng đóng ở tuổi 45 và rút một lần lúc 46 tuổi, bạn có lợi thế nhận tiền sớm để sinh lãi trong 16 năm chờ đến tuổi hưu 62. Thanh trượt này giúp tính cả chi phí cơ hội đó để so sánh công bằng với việc chờ lương hưu.',
          }}
          onChange={(val) => updateField('referenceYieldRate', val)}
        />
      </div>
      )}
    </aside>
  );
};
