import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import {
  SimulationParams,
  SimulationResult,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';
import { InfoTooltip } from './InfoTooltip';

interface KpiSummaryStripProps {
  params: SimulationParams;
  result: SimulationResult;
}

export const KpiSummaryStrip: React.FC<KpiSummaryStripProps> = ({
  params,
  result,
}) => {
  const pensionWins = result.netBenefitDifferenceAtLifeExpectancy >= 0;
  const retireAgeRounded = Math.round(result.actualRetireAgeDecimal);

  return (
    <section
      aria-label="Chỉ số tổng quan"
      className="relative z-20 grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 border border-slate-200 rounded-xl"
    >
      {/* KPI 1: Lương hưu hằng tháng */}
      <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0 rounded-t-[11px] sm:rounded-tr-none sm:rounded-tl-[11px]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Lương hưu hằng tháng
          </span>
          <span
            className={`font-sans text-xs sm:text-[13px] font-bold tabular-nums whitespace-nowrap ${
              result.eligibleForPension ? 'text-teal-800' : 'text-amber-700'
            }`}
          >
            {result.eligibleForPension
              ? `${formatNumberVi(result.pensionRatePercent, 1)}%`
              : 'Chưa đủ 15 năm'}
          </span>
        </div>
        <div
          className={`font-display text-xl sm:text-2xl font-bold tabular-nums tracking-tight whitespace-nowrap truncate ${
            result.eligibleForPension ? 'text-slate-900' : 'text-slate-300'
          }`}
        >
          {result.eligibleForPension ? formatVnd(result.monthlyPensionVnd) : '—'}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          {result.eligibleForPension ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span>
                Từ{' '}
                <span className="font-sans text-[13px] font-bold text-teal-800 tabular-nums">
                  {retireAgeRounded} tuổi
                </span>{' '}
                (
                <span className="font-sans text-[13px] font-bold text-slate-900 tabular-nums">
                  {formatNumberVi(result.roundedYears, 1)} năm
                </span>{' '}
                đóng)
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>
                Thiếu{' '}
                <span className="font-sans text-[13px] font-bold text-amber-700 tabular-nums">
                  {formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm
                </span>{' '}
                để hưởng hưu
              </span>
            </>
          )}
        </div>
      </div>

      {/* KPI 2: Bảo hiểm xã hội rút 1 lần */}
      <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0 sm:rounded-tr-[11px]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            Mức rút một lần
          </span>
          <span className="font-sans text-xs sm:text-[13px] font-bold text-amber-700 tabular-nums whitespace-nowrap">
            {formatNumberVi(result.lumpSumMonthsMultiplier, 2)} tháng lương
          </span>
        </div>
        <div className="font-display text-xl sm:text-2xl font-bold text-slate-900 tabular-nums tracking-tight whitespace-nowrap truncate">
          {formatVnd(result.lumpSumVnd)}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-600">
          {result.canWithdrawLumpSumNormally ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>
                Nhận từ{' '}
                <span className="font-sans text-[13px] font-bold text-amber-700 tabular-nums">
                  {result.lumpSumPayoutAge} tuổi
                </span>{' '}
                (sau 12 tháng nghỉ)
              </span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Hạn chế rút (Điều 70 Luật 2024)</span>
              <InfoTooltip
                title="Hạn chế rút Bảo hiểm xã hội một lần"
                meaning={result.lumpSumEligibilityNote}
                whyItExists="Số tiền hiển thị ở trên là mức quy đổi tham khảo theo số tháng đã đóng để bạn đối chiếu với lương hưu, hoặc áp dụng nếu thuộc các trường hợp đặc biệt được phép rút theo quy định."
                align="right"
                position="bottom"
              />
            </>
          )}
        </div>
      </div>

      {/* KPI 3: Điểm hòa vốn */}
      <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0 sm:rounded-bl-[11px]">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Tuổi hòa vốn
            </span>
            <InfoTooltip
              title="Tuổi hòa vốn giữa Lương hưu và Rút một lần"
              meaning={result.breakEvenExplanation}
              whyItExists="Tiền rút một lần nếu mang đi gửi tiết kiệm/đầu tư sẽ tăng theo hàm mũ (lãi kép), trong khi lương hưu chỉ điều chỉnh tăng lũy tiến hằng năm. Khi lãi sinh ra hằng năm vượt mức lương hưu thì tổng lương hưu sẽ không thể đuổi kịp."
              align="left"
              position="bottom"
            />
          </div>
          <span className="font-sans text-xs font-bold text-slate-500 tabular-nums whitespace-nowrap">
            {result.eligibleForPension
              ? `Lãi ${formatNumberVi(params.referenceYieldRate, 1)}%/năm`
              : 'Không phát sinh'}
          </span>
        </div>
        <div
          className={`font-display text-xl sm:text-2xl font-bold tabular-nums tracking-tight whitespace-nowrap truncate ${
            !result.eligibleForPension
              ? 'text-slate-300'
              : result.breakEvenImpossibleWithYield
              ? 'text-amber-700'
              : 'text-slate-900'
          }`}
          title={result.breakEvenExplanation}
        >
          {!result.eligibleForPension
            ? '—'
            : result.breakEvenImpossibleWithYield
            ? 'Không hòa vốn'
            : `${formatNumberVi(result.breakEvenAgeWithYield ?? 0, 1)} tuổi`}
        </div>
        <div className="text-xs text-slate-600 tabular-nums leading-snug">
          {!result.eligibleForPension ? (
            'Không có lương hưu để đối chiếu'
          ) : result.breakEvenImpossibleWithYield ? (
            <>
              Lãi kép tăng lũy thừa vượt hưu · Gốc 0%:{' '}
              {result.breakEvenAgeNominal !== null ? (
                <span className="font-sans text-[13px] font-bold text-teal-800 tabular-nums">
                  {formatNumberVi(result.breakEvenAgeNominal, 1)} tuổi
                </span>
              ) : (
                'không đạt'
              )}
            </>
          ) : (
            <>
              Sau{' '}
              <span className="font-sans text-[13px] font-bold text-teal-800 tabular-nums">
                {formatNumberVi(result.breakEvenYearsFromRetireWithYield ?? 0, 1)} năm
              </span>{' '}
              nhận hưu (gốc 0%:{' '}
              <span className="font-sans text-[13px] font-bold text-slate-900 tabular-nums">
                {formatNumberVi(result.breakEvenAgeNominal ?? 0, 1)} tuổi
              </span>
              )
            </>
          )}
        </div>
      </div>

      {/* KPI 4: Chênh lệch tại tuổi thọ kỳ vọng hoặc Phương án khả dụng */}
      <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2 min-w-0 rounded-b-[11px] sm:rounded-bl-none sm:rounded-br-[11px]">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
            {result.eligibleForPension ? (
              <>
                Đến{' '}
                <span className="font-sans text-xs font-bold text-slate-800 tabular-nums">
                  {formatNumberVi(params.lifeExpectancy, 1)} tuổi
                </span>
              </>
            ) : (
              'Phương án khả dụng'
            )}
          </span>
          <span
            className={`text-xs font-bold whitespace-nowrap ${
              !result.eligibleForPension
                ? 'text-amber-700'
                : pensionWins
                ? 'text-teal-700'
                : 'text-amber-700'
            }`}
          >
            {!result.eligibleForPension
              ? 'Chỉ rút 1 lần'
              : pensionWins
              ? 'Hưu lợi hơn'
              : 'Rút 1 lần lợi hơn'}
          </span>
        </div>
        <div
          className={`font-display text-xl sm:text-2xl font-bold tabular-nums tracking-tight whitespace-nowrap truncate ${
            !result.eligibleForPension
              ? 'text-amber-700'
              : pensionWins
              ? 'text-teal-700'
              : 'text-amber-700'
          }`}
          title={
            result.eligibleForPension
              ? `${pensionWins ? '+' : ''}${formatVnd(
                  result.netBenefitDifferenceAtLifeExpectancy
                )}`
              : formatVnd(result.lumpSumVnd)
          }
        >
          {result.eligibleForPension
            ? `${pensionWins ? '+' : ''}${formatVnd(
                result.netBenefitDifferenceAtLifeExpectancy
              )}`
            : formatVnd(result.lumpSumVnd)}
        </div>
        <div className="text-xs text-slate-600 tabular-nums">
          {result.eligibleForPension ? (
            <>
              Chưa tính Bảo hiểm y tế (~
              <span className="font-sans text-[13px] font-bold text-teal-800 tabular-nums">
                {formatVnd(result.totalBhytValueAtLifeExpectancy)}
              </span>
              )
            </>
          ) : (
            'Số tiền rút 1 lần gốc thực nhận'
          )}
        </div>
      </div>
    </section>
  );
};
