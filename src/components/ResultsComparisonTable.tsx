import React from 'react';
import { ExternalLink, Scale } from 'lucide-react';
import {
  SimulationParams,
  SimulationResult,
  formatNumberVi,
  formatVnd,
} from '../utils/bhxhCalculator';
import { CONTRIBUTION_CEILING_MILLION, FUNERAL_GRANT_VND, REFERENCE_SALARY_VND } from '../data/bhxhLegalData';
import type { ReferenceTab } from './LegalReferenceSection';

interface ResultsComparisonTableProps {
  params: SimulationParams;
  result: SimulationResult;
  onOpenLegalTab?: (tab: ReferenceTab) => void;
}

interface LegalRefMeta {
  citation: string;
  internalTab?: ReferenceTab;
  internalLabel?: string;
  externalUrl?: string;
  externalLabel?: string;
}

export const ResultsComparisonTable: React.FC<ResultsComparisonTableProps> = ({
  params,
  result,
  onOpenLegalTab,
}) => {
  const retireAgeRounded = Math.round(result.actualRetireAgeDecimal);
  const annualBhytRefVnd = Math.round(REFERENCE_SALARY_VND * 0.045 * 12);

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
    legalRef: LegalRefMeta;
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
      legalRef: {
        citation: 'Khoản 6 Điều 66 & Khoản 3 Điều 70 Luật BHXH 41/2024/QH15',
        internalTab: 'citations',
        internalLabel: 'Xem văn bản ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
          (trần đóng từ 01/07/2026: {formatNumberVi(CONTRIBUTION_CEILING_MILLION, 1)} triệu ₫/tháng).
        </>
      ),
      legalRef: {
        citation:
          'Điều 31 & Điều 72 Luật 41/2024/QH15 · NĐ 158/2025 · NĐ 161/2026 · CV 340/BHXH-CSXH',
        internalTab: 'slippage',
        internalLabel: 'Bảng trượt giá 2026 ↓',
        externalUrl: 'https://dichvucong.baohiemxahoi.gov.vn',
        externalLabel: 'BHXH Việt Nam',
      },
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
      legalRef: {
        citation:
          'Điều 64 Luật BHXH 41/2024/QH15 · Điều 169 Bộ luật Lao động 45/2019 · NĐ 135/2020/NĐ-CP',
        internalTab: 'roadmap',
        internalLabel: 'Lộ trình tuổi hưu ↓',
        externalUrl: 'https://chinhphu.vn',
        externalLabel: 'chinhphu.vn',
      },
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
      legalRef: {
        citation: 'Điều 64 & Khoản 1 Điều 70 Luật BHXH 41/2024/QH15 · NĐ 158/2025/NĐ-CP',
        internalTab: 'citations',
        internalLabel: 'Xem điều luật ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
        ? 'Áp dụng cho người đóng chưa đủ 1 năm (tối đa 2 tháng lương bình quân).'
        : 'Hưu: Nữ 45% (15 năm), Nam 45% (20 năm), +2%/năm đến tối đa 75%. Rút 1 lần: 1,5 tháng trước 2014; 2,0 tháng từ 2014.',
      legalRef: {
        citation: 'Khoản 1, 2, 3 Điều 66 & Khoản 2 Điều 70 Luật BHXH 41/2024/QH15',
        internalTab: 'citations',
        internalLabel: 'Xem điều luật ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
      legalRef: {
        citation: 'Điều 66, Điều 68 & Điều 70 Luật 41/2024/QH15 · Công văn 340/BHXH-CSXH',
        internalTab: 'slippage',
        internalLabel: 'Bảng trượt giá 2026 ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
      }: mỗi năm vượt trước tuổi hưu hưởng 0,5 tháng; từ đủ tuổi hưu trở đi hưởng 2,0 tháng lương bình quân.`,
      legalRef: {
        citation: 'Khoản 1, 2 Điều 68 Luật BHXH 41/2024/QH15',
        internalTab: 'citations',
        internalLabel: 'Xem điều luật ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
      legalRef: {
        citation:
          'So sánh dòng tiền tích lũy · Tham chiếu điều chỉnh hưu Điều 67 Luật 41/2024',
        internalTab: 'pensionHistory',
        internalLabel: 'Lịch sử tăng lương hưu ↓',
      },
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
        ? `Tính theo mức tăng lương hưu sau khi nghỉ ${formatNumberVi(params.pensionIndexationRate, 1)}%/năm, lãi đầu tư tiền rút 1 lần ${formatNumberVi(params.referenceYieldRate, 1)}%/năm và tuổi thọ tham chiếu Việt Nam (74,7 tuổi).`
        : 'Hiển thị đúng số tiền rút một lần gốc thực nhận. Chỉ khi đủ 15 năm để có phương án lương hưu, hệ thống mới giả định gửi lãi đến cuối đời để đối chiếu.',
      legalRef: {
        citation:
          'Điều 67 Luật 41/2024/QH15 · NĐ 162/2026/NĐ-CP · Tổng cục Thống kê & Bộ Y tế',
        internalTab: 'pensionHistory',
        internalLabel: 'Lịch sử tăng hưu 2015–2026 ↓',
        externalUrl: 'https://chinhphu.vn',
        externalLabel: 'chinhphu.vn',
      },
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
          ) kèm trợ cấp mai táng ({formatVnd(FUNERAL_GRANT_VND)}) và tử tuất
        </span>
      ) : (
        voidCell('Không được cấp thẻ Bảo hiểm y tế hưu trí')
      ),
      lumpSumVal: (
        <span className="text-slate-600">
          Phải tự mua Bảo hiểm y tế hộ gia đình · Không còn quyền hưởng chế độ tử tuất
        </span>
      ),
      note: `Người hưởng lương hưu được cấp thẻ Bảo hiểm y tế miễn phí trọn đời (chi trả 95% chi phí khám chữa bệnh; mức tham chiếu tự đóng tham khảo từ 01/07/2026 là ${formatVnd(annualBhytRefVnd)}/năm = 4,5% × ${formatVnd(REFERENCE_SALARY_VND)}) kèm trợ cấp mai táng 10 lần mức tham chiếu (${formatVnd(FUNERAL_GRANT_VND)}) và trợ cấp tuất.`,
      legalRef: {
        citation:
          'Luật BHYT sửa đổi 51/2024/QH15 · Điều 84, 85, 86 Luật 41/2024 · NĐ 161/2026/NĐ-CP',
        internalTab: 'citations',
        internalLabel: 'Xem văn bản ↓',
        externalUrl: 'https://vbpl.vn',
        externalLabel: 'vbpl.vn',
      },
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
            Số liệu cập nhật theo Luật BHXH 41/2024/QH15, Công văn 340/BHXH-CSXH (2026) và Nghị định 161/2026/NĐ-CP (từ 01/07/2026)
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
              <th className="py-3 px-4 sm:px-6 w-[22%]">Chỉ tiêu so sánh</th>
              <th
                className={`py-3 px-4 w-[24%] ${
                  result.eligibleForPension ? 'text-teal-800' : 'text-slate-400'
                }`}
              >
                Phương án nhận Lương hưu
                {!result.eligibleForPension && ' (Chưa đủ 15 năm)'}
              </th>
              <th className="py-3 px-4 w-[23%] text-amber-800">
                Phương án rút một lần
              </th>
              <th className="py-3 px-4 sm:px-6 w-[31%]">Căn cứ & Giải thích</th>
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
                <td className="py-3.5 px-4 sm:px-6 text-xs text-slate-600 leading-relaxed space-y-2">
                  <div>{row.note}</div>
                  <div className="pt-1.5 border-t border-slate-100 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                      <Scale className="w-3 h-3 text-teal-700 shrink-0" />
                      {row.legalRef.citation}
                    </span>
                    {row.legalRef.internalTab && onOpenLegalTab && (
                      <button
                        type="button"
                        onClick={() => onOpenLegalTab(row.legalRef.internalTab!)}
                        className="font-semibold text-teal-700 hover:text-teal-900 hover:underline whitespace-nowrap cursor-pointer"
                      >
                        {row.legalRef.internalLabel ?? 'Xem căn cứ ↓'}
                      </button>
                    )}
                    {row.legalRef.externalUrl && (
                      <a
                        href={row.legalRef.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium text-slate-500 hover:text-teal-800 hover:underline whitespace-nowrap"
                      >
                        {row.legalRef.externalLabel ?? 'Tra cứu'}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
