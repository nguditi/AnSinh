import React from 'react';
import {
  SimulationParams,
  SimulationResult,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';

interface ResultsComparisonTableProps {
  params: SimulationParams;
  result: SimulationResult;
}

export const ResultsComparisonTable: React.FC<ResultsComparisonTableProps> = ({
  params,
  result,
}) => {
  const retireAgeRounded = Math.round(result.actualRetireAgeDecimal);

  const voidCell = (reason: string) => (
    <div className="flex flex-wrap items-baseline gap-1.5 text-slate-400">
      <span className="font-sans text-base font-bold">—</span>
      <span className="text-xs font-normal">({reason})</span>
    </div>
  );

  const rows: {
    metric: string;
    pensionVal: React.ReactNode;
    lumpSumVal: React.ReactNode;
    note: React.ReactNode;
  }[] = [
    {
      metric: 'Thời gian đóng bảo hiểm quy đổi',
      pensionVal: result.eligibleForPension ? (
        <>
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatNumberVi(result.roundedYears, 1)} năm
          </span>{' '}
          <span className="text-slate-600">
            (
            <span className="font-sans text-sm font-bold text-slate-900 tabular-nums">
              {result.totalMonths} tháng
            </span>
            )
          </span>
        </>
      ) : (
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-baseline gap-1.5 text-slate-400">
            <span className="font-sans text-base font-bold">—</span>
            <span className="text-xs font-medium text-amber-700">
              Thiếu{' '}
              <span className="font-sans text-[13px] font-bold tabular-nums">
                {formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm
              </span>{' '}
              để đủ 15 năm
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Hiện có{' '}
            <span className="font-sans font-semibold text-slate-700 tabular-nums">
              {formatNumberVi(result.roundedYears, 1)} năm
            </span>{' '}
            ({result.totalMonths} tháng)
          </div>
        </div>
      ),
      lumpSumVal: (
        <span className="text-slate-600">
          Trước 2014:{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {formatNumberVi(result.yearsBefore2014, 1)} năm
          </span>{' '}
          · Từ 2014 trở đi:{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {formatNumberVi(result.yearsFrom2014, 1)} năm
          </span>
        </span>
      ),
      note: 'Quy tắc làm tròn tháng lẻ: từ 1–6 tháng tính là 0,5 năm; từ 7–11 tháng tính là 1 năm.',
    },
    {
      metric: 'Mức bình quân tiền lương đóng bảo hiểm xã hội',
      pensionVal: result.eligibleForPension ? (
        <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
          {formatVnd(result.mbqtlVnd)}
        </span>
      ) : (
        voidCell('Không tính hưởng hưu')
      ),
      lumpSumVal: (
        <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
          {formatVnd(result.mbqtlVnd)}
        </span>
      ),
      note: (
        <>
          <span className="font-semibold text-slate-800">
            {result.stateAveragingWindowLabel}
          </span>{' '}
          · Hệ số trượt giá trung bình{' '}
          <span className="font-sans text-[13px] font-bold text-slate-900 tabular-nums">
            ×{result.effectiveSlippageMultiplier.toFixed(2)}
          </span>{' '}
          (quy đổi lương quá khứ lúc chốt hồ sơ).
        </>
      ),
    },
    {
      metric: 'Mốc ngừng đóng và thời gian chờ nghỉ hưu',
      pensionVal: !result.eligibleForPension ? (
        voidCell('Chưa đủ điều kiện bảo lưu hưởng hưu')
      ) : result.stoppedEarlyBeforeRetirement ? (
        <span className="text-slate-600">
          Ngừng đóng ở{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {result.stopContributingAge} tuổi
          </span>{' '}
          · Bảo lưu{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {result.waitingYearsBeforeRetirement} năm
          </span>{' '}
          chờ đến{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {retireAgeRounded} tuổi
          </span>
        </span>
      ) : (
        <span className="text-slate-600">
          Đóng đến{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {result.stopContributingAge} tuổi
          </span>{' '}
          · Nhận hưu ngay từ{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {retireAgeRounded} tuổi
          </span>
        </span>
      ),
      lumpSumVal: (
        <span className="text-slate-600">
          Ngừng đóng ở{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-slate-900 tabular-nums">
            {result.stopContributingAge} tuổi
          </span>{' '}
          · Rút sau 12 tháng nghỉ việc (từ{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {result.lumpSumPayoutAge} tuổi
          </span>
          )
        </span>
      ),
      note: !result.eligibleForPension
        ? `Do chưa đóng đủ 15 năm, người lao động không thể chỉ bảo lưu sổ để nhận lương hưu mà cần đóng bổ sung thêm tối thiểu ${formatNumberVi(Math.max(0, 15 - result.roundedYears), 1)} năm.`
        : result.stoppedEarlyBeforeRetirement
        ? 'Khi ngừng đóng trước tuổi hưu, tiền rút một lần được nhận sớm để sinh lãi, còn lương hưu phải chờ đủ tuổi mới bắt đầu chi trả.'
        : 'Người lao động đóng liên tục cho đến khi đủ hoặc vượt tuổi nghỉ hưu theo quy định.',
    },
    {
      metric: 'Điều kiện hưởng theo Luật Bảo hiểm xã hội năm 2024',
      pensionVal: result.eligibleForPension ? (
        <span className="text-slate-600">
          <span className="font-semibold text-teal-800">Đủ điều kiện hưởng</span>{' '}
          (từ đủ 15 năm trở lên) · Nghỉ hưu ở{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            tuổi {formatNumberVi(result.actualRetireAgeDecimal, 1)}
          </span>
        </span>
      ) : (
        <span className="text-sm font-bold text-amber-700">
          Chưa đủ tối thiểu 15 năm đóng bảo hiểm
        </span>
      ),
      lumpSumVal: result.canWithdrawLumpSumNormally ? (
        <span className="text-slate-700">
          Thuộc diện được rút một lần sau 12 tháng nghỉ việc
        </span>
      ) : (
        <span className="font-semibold text-amber-700">
          Hạn chế rút thông thường (chỉ rút trong 4 trường hợp đặc biệt)
        </span>
      ),
      note: result.lumpSumEligibilityNote,
    },
    {
      metric: 'Công thức và tỷ lệ tính mức hưởng',
      pensionVal: result.eligibleForPension ? (
        <span className="text-slate-600">
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatNumberVi(result.pensionRatePercent, 1)}%
          </span>{' '}
          × Lương bình quân
          {result.earlyPenaltyPercent > 0 && (
            <>
              {' '}
              (đã trừ{' '}
              <span className="font-sans text-sm font-bold text-amber-700 tabular-nums">
                {result.earlyPenaltyPercent}%
              </span>{' '}
              do nghỉ sớm)
            </>
          )}
        </span>
      ) : (
        voidCell('Không áp dụng')
      ),
      lumpSumVal: result.isUnderOneYearRule ? (
        <span className="text-slate-600">
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700">
            22%
          </span>{' '}
          tổng tiền lương đã đóng (tối đa 2 tháng lương bình quân)
        </span>
      ) : (
        <span className="text-slate-600">
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {formatNumberVi(result.lumpSumMonthsMultiplier, 2)} tháng
          </span>{' '}
          × Lương bình quân
        </span>
      ),
      note: result.isUnderOneYearRule
        ? 'Áp dụng cho người đóng chưa đủ 1 năm.'
        : 'Mỗi năm trước 2014 tính 1,5 tháng lương bình quân; mỗi năm từ 2014 trở đi tính 2,0 tháng lương bình quân.',
    },
    {
      metric: 'Số tiền nhận tại thời điểm giải quyết chế độ',
      pensionVal: result.eligibleForPension ? (
        <>
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatVnd(result.monthlyPensionVnd)}
          </span>{' '}
          <span className="text-slate-600">/ tháng</span>
        </>
      ) : (
        voidCell('Không phát sinh lương hưu')
      ),
      lumpSumVal: (
        <>
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {formatVnd(result.lumpSumVnd)}
          </span>{' '}
          <span className="text-slate-600">(nhận trọn một lần)</span>
        </>
      ),
      note: !result.eligibleForPension
        ? 'Chưa đủ 15 năm đóng nên không phát sinh lương hưu hằng tháng; người lao động chỉ có thể rút một lần hoặc tiếp tục đóng cho đủ 15 năm.'
        : result.excessOneTimeAllowanceVnd > 0 ? (
          <>
            Được nhận thêm khoản trợ cấp vượt trần 75%:{' '}
            <span className="font-sans text-[13px] font-bold text-teal-800 tabular-nums">
              {formatVnd(result.excessOneTimeAllowanceVnd)}
            </span>
            .
          </>
        ) : (
          'Lương hưu được chi trả đều đặn hằng tháng suốt đời.'
        ),
    },
    {
      metric: 'Trợ cấp một lần khi đóng vượt mức trần 75%',
      pensionVal: !result.eligibleForPension ? (
        voidCell('Không áp dụng')
      ) : result.excessOneTimeAllowanceVnd > 0 ? (
        <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
          {formatVnd(result.excessOneTimeAllowanceVnd)}
        </span>
      ) : (
        <span className="text-slate-500">Không có (chưa vượt mức trần)</span>
      ),
      lumpSumVal: <span className="text-slate-400">Không áp dụng</span>,
      note: `Mức trần ${
        params.gender === 'female' ? '30 năm đối với nữ' : '35 năm đối với nam'
      }: mỗi năm vượt trước tuổi hưu hưởng 0,5 tháng; sau tuổi hưu hưởng 2,0 tháng lương bình quân.`,
    },
    {
      metric: 'Khả năng hòa vốn (Lương hưu vượt Rút một lần)',
      pensionVal: !result.eligibleForPension ? (
        voidCell('Không đối chiếu')
      ) : result.breakEvenImpossibleWithYield ? (
        <span className="text-slate-600">
          <span className="text-sm font-bold text-amber-700">
            Không thể hòa vốn
          </span>{' '}
          (khi tính lãi kép{' '}
          <span className="font-sans text-sm font-bold text-amber-700 tabular-nums">
            {formatNumberVi(params.referenceYieldRate, 1)}%/năm
          </span>
          )
        </span>
      ) : (
        <span className="text-slate-600">
          Hòa vốn tại{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatNumberVi(result.breakEvenAgeWithYield ?? 0, 1)} tuổi
          </span>{' '}
          (sau{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatNumberVi(result.breakEvenYearsFromRetireWithYield ?? 0, 1)} năm
          </span>{' '}
          nhận hưu)
        </span>
      ),
      lumpSumVal: !result.eligibleForPension ? (
        voidCell('Không phát sinh điểm hòa vốn')
      ) : result.breakEvenAgeNominal !== null ? (
        <span className="text-slate-600">
          Nếu không tính lãi đầu tư (0%/năm): Lương hưu hòa vốn ở{' '}
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatNumberVi(result.breakEvenAgeNominal, 1)} tuổi
          </span>
        </span>
      ) : (
        <span className="text-slate-500">Không phát sinh điểm hòa vốn</span>
      ),
      note: result.breakEvenExplanation,
    },
    {
      metric: result.eligibleForPension
        ? `Tổng số tiền tích lũy đến ${formatNumberVi(params.lifeExpectancy, 1)} tuổi`
        : 'Tổng số tiền thực nhận (không phát sinh lương hưu)',
      pensionVal: result.eligibleForPension ? (
        <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
          {formatVnd(result.totalPensionAtLifeExpectancy)}
        </span>
      ) : (
        voidCell('Không áp dụng')
      ),
      lumpSumVal: result.eligibleForPension ? (
        <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
          {formatVnd(result.totalLumpSumWithYieldAtLifeExpectancy)}
        </span>
      ) : (
        <>
          <span className="font-sans text-sm sm:text-[15px] font-bold text-amber-700 tabular-nums">
            {formatVnd(result.lumpSumVnd)}
          </span>{' '}
          <span className="text-slate-600">(tiền rút một lần gốc)</span>
        </>
      ),
      note: result.eligibleForPension
        ? `Tính dựa trên giả định điều chỉnh tăng lương hưu sau khi nghỉ hưu ${formatNumberVi(params.pensionIndexationRate, 1)}%/năm (Điều 67 Luật 2024, khác với hệ số trượt giá lúc xét hồ sơ) và lãi suất đầu tư tiền rút một lần ${formatNumberVi(params.referenceYieldRate, 1)}%/năm.`
        : 'Hiển thị đúng số tiền rút một lần gốc thực nhận. Chỉ khi đủ 15 năm để có phương án lương hưu, hệ thống mới giả định gửi lãi đến cuối đời để đối chiếu.',
    },
    {
      metric: 'Quyền lợi Bảo hiểm y tế và chế độ tử tuất đi kèm',
      pensionVal: result.eligibleForPension ? (
        <span className="text-slate-600">
          Thẻ Bảo hiểm y tế miễn phí{' '}
          <span className="font-sans text-sm font-bold text-teal-800">
            95% viện phí
          </span>{' '}
          (ước tính ~
          <span className="font-sans text-sm sm:text-[15px] font-bold text-teal-800 tabular-nums">
            {formatVnd(result.totalBhytValueAtLifeExpectancy)}
          </span>
          ) kèm trợ cấp mai táng và tử tuất
        </span>
      ) : (
        voidCell('Không được cấp thẻ Bảo hiểm y tế hưu trí')
      ),
      lumpSumVal: (
        <span className="text-slate-600">
          Phải tự mua Bảo hiểm y tế hộ gia đình · Không còn quyền hưởng chế độ tử tuất
        </span>
      ),
      note: 'Người đang hưởng lương hưu được cấp thẻ Bảo hiểm y tế miễn phí trọn đời với mức chi trả 95% chi phí khám chữa bệnh.',
    },
  ];

  return (
    <section
      id="comparison-table"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Bảng đối chiếu chi tiết kết quả & công thức pháp lý
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Số liệu cập nhật trực tiếp theo Công văn 340/BHXH-CSXH (năm 2026) và Luật Bảo hiểm xã hội số 41/2024/QH15
          </p>
        </div>
        <div className="text-xs text-slate-600 whitespace-nowrap">
          Lương gốc trung bình:{' '}
          <span className="font-sans text-sm font-bold text-slate-900 tabular-nums">
            {formatVnd(result.averageRawSalaryVnd)}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4 sm:px-6 w-[23%]">Chỉ tiêu so sánh</th>
              <th
                className={`py-3 px-4 w-[25%] ${
                  result.eligibleForPension ? 'text-teal-800' : 'text-slate-400'
                }`}
              >
                Phương án nhận Lương hưu
                {!result.eligibleForPension && ' (Chưa đủ 15 năm)'}
              </th>
              <th className="py-3 px-4 w-[24%] text-amber-800">
                Phương án rút một lần
              </th>
              <th className="py-3 px-4 sm:px-6 w-[28%]">Căn cứ & Giải thích</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className="hover:bg-slate-50/70 transition-colors align-top"
              >
                <td className="py-3.5 px-4 sm:px-6 font-medium text-slate-800">
                  {row.metric}
                </td>
                <td
                  className={`py-3.5 px-4 text-[13px] leading-relaxed ${
                    !result.eligibleForPension ? 'bg-slate-50/40' : ''
                  }`}
                >
                  {row.pensionVal}
                </td>
                <td className="py-3.5 px-4 text-[13px] leading-relaxed">
                  {row.lumpSumVal}
                </td>
                <td className="py-3.5 px-4 sm:px-6 text-xs text-slate-600 leading-relaxed">
                  {row.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
