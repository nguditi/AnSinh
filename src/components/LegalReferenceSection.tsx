import React, { useState } from 'react';
import { ExternalLink, Scale, BookOpen } from 'lucide-react';
import {
  LEGAL_CITATIONS,
  OFFICIAL_PORTALS,
  PENSION_ADJUSTMENT_HISTORY,
  PENSION_ADJUSTMENT_SUMMARY,
  RETIREMENT_ROADMAP_ROWS,
  SLIPPAGE_TABLE_ROWS,
} from '../data/bhxhLegalData';

export type ReferenceTab = 'citations' | 'slippage' | 'pensionHistory' | 'roadmap';

interface LegalReferenceSectionProps {
  activeTab?: ReferenceTab;
  onTabChange?: (tab: ReferenceTab) => void;
}

export const LegalReferenceSection: React.FC<LegalReferenceSectionProps> = ({
  activeTab: controlledTab,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<ReferenceTab>('citations');
  const activeTab = controlledTab ?? internalTab;

  const handleSelectTab = (tab: ReferenceTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  return (
    <section id="legal-reference" className="space-y-6 scroll-mt-20">
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Căn cứ pháp lý & Bảng tra cứu chính thức
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Tổng hợp văn bản pháp luật, bảng hệ số trượt giá năm 2026 và lịch sử điều chỉnh tăng lương hưu 2015–2026
            </p>
          </div>

          <div className="inline-flex flex-wrap p-1 bg-slate-100 rounded-lg self-start lg:self-auto gap-0.5">
            {(
              [
                { key: 'citations', label: 'Văn bản pháp lý' },
                { key: 'slippage', label: 'Hệ số trượt giá 2026' },
                { key: 'pensionHistory', label: 'Lịch sử tăng lương hưu' },
                { key: 'roadmap', label: 'Lộ trình tuổi nghỉ hưu' },
              ] as { key: ReferenceTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectTab(tab.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Legal Citations */}
        {activeTab === 'citations' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LEGAL_CITATIONS.map((doc) => (
                <article
                  key={doc.code}
                  className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-teal-800">
                        {doc.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.effective}</span>
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {doc.summary}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{doc.sourceName}</span>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-900 hover:underline whitespace-nowrap shrink-0"
                    >
                      Tra cứu
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Official Portals */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 mb-3">
                <BookOpen className="w-4 h-4 text-teal-700" />
                <span>Cổng tra cứu văn bản pháp luật & dịch vụ công chính thống</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {OFFICIAL_PORTALS.map((portal) => (
                  <a
                    key={portal.domain}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 border border-slate-200 rounded-lg hover:border-teal-300 hover:bg-teal-50/40 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 truncate">
                        {portal.name}
                      </div>
                      <div className="font-mono text-[11px] text-teal-700 truncate">
                        {portal.domain}
                      </div>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            {/* Demographic & Health Reference Sources */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-800">
                Nguồn số liệu nhân khẩu học & tuổi thọ khỏe mạnh tham chiếu
              </div>
              <ul className="text-xs text-slate-600 leading-relaxed space-y-1 list-disc pl-4">
                <li>
                  <strong>Tổng cục Thống kê & Bộ Y tế Việt Nam (giai đoạn 2024–2025):</strong> Tuổi thọ trung bình của người Việt Nam đạt <strong>74,7 tuổi</strong> (Nam giới: 72,3 tuổi; Nữ giới: 77,3 tuổi); cả nước có khoảng 16,1 triệu người cao tuổi (chiếm ~16% dân số) và dự kiến chính thức bước vào giai đoạn dân số già vào năm 2036.
                </li>
                <li>
                  <strong>Tổ chức Y tế Thế giới (WHO) & Bộ Y tế:</strong> Số năm sống khỏe mạnh bình quân của người Việt Nam là <strong>65,5 năm</strong>, đồng nghĩa người cao tuổi đối mặt khoảng <strong>9,2 năm cuối đời</strong> sống chung với trung bình 3–4 bệnh mạn tính.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Tab 2: Slippage Coefficient Table (Công văn 340/BHXH-CSXH) */}
        {activeTab === 'slippage' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Bảng hệ số điều chỉnh tiền lương và thu nhập tháng đã đóng bảo hiểm áp dụng từ 01/01/2026 đến 31/12/2026 theo{' '}
              <strong>Công văn 340/BHXH-CSXH ngày 03/02/2026</strong>. Công thức quy đổi: Tiền lương đã điều chỉnh = Tiền lương đóng gốc × Hệ số trượt giá của năm tương ứng.
            </p>
            <div className="p-3.5 bg-teal-50/45 border border-teal-200/80 rounded-lg text-xs text-slate-700 leading-relaxed space-y-1">
              <div className="font-semibold text-teal-900">
                Phân biệt rõ: Hệ số trượt giá không phải là "Điều chỉnh tăng lương hưu hằng năm"
              </div>
              <p>
                <strong>1. Hệ số trượt giá (bảng dưới):</strong> Chỉ dùng <strong>một lần tại thời điểm chốt hồ sơ</strong> (nghỉ hưu hoặc rút một lần) để quy đổi tiền lương đã đóng trong quá khứ về mặt bằng giá năm 2026, tính ra mức lương bình quân đóng bảo hiểm.
              </p>
              <p>
                <strong>2. Điều chỉnh tăng lương hưu hằng năm (Điều 67 Luật Bảo hiểm xã hội 2024):</strong> Áp dụng <strong>sau khi bạn đã nghỉ hưu</strong>; Chính phủ định kỳ tăng trực tiếp mức lương hưu đang nhận hằng tháng dựa trên chỉ số giá tiêu dùng và tăng trưởng kinh tế.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {SLIPPAGE_TABLE_ROWS.map((row) => (
                <div
                  key={row.yearKey}
                  className="px-3 py-2 border border-slate-200 rounded-lg flex items-center justify-between gap-2 bg-slate-50/60"
                >
                  <span className="text-xs font-medium text-slate-700">
                    {row.yearLabel}
                  </span>
                  <span className="font-mono text-xs font-semibold text-teal-800 tabular-nums">
                    {row.coefficient.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Annual Pension Adjustment History (2015–2026) */}
        {activeTab === 'pensionHistory' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Tổng hợp các đợt Chính phủ điều chỉnh tăng lương hưu và trợ cấp bảo hiểm xã hội từ năm 2015 đến năm 2026. Theo{' '}
              <strong>Điều 67 Luật Bảo hiểm xã hội năm 2024</strong>, mức điều chỉnh hằng năm không cố định mà căn cứ vào chỉ số giá tiêu dùng (CPI), tăng trưởng kinh tế và khả năng cân đối của quỹ.
            </p>

            {/* Key Historical Takeaways */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-1">
                <div className="text-[11px] font-medium text-slate-500">
                  Tổng mức tăng lũy kế (2015–2026)
                </div>
                <div className="font-display text-lg font-bold text-teal-800 tabular-nums">
                  {PENSION_ADJUSTMENT_SUMMARY.cumulativePercentLabel}{' '}
                  <span className="text-xs font-semibold text-slate-600">
                    (gấp ~{PENSION_ADJUSTMENT_SUMMARY.cumulativeMultiplier2015To2026.toFixed(2).replace('.', ',')} lần)
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 leading-snug">
                  Áp dụng cho người hưởng liên tục từ trước 01/01/2015 qua 8 đợt tăng chung.
                </div>
              </div>

              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-1">
                <div className="text-[11px] font-medium text-slate-500">
                  Bình quân danh nghĩa hằng năm
                </div>
                <div className="font-display text-lg font-bold text-teal-800 tabular-nums">
                  ~{PENSION_ADJUSTMENT_SUMMARY.cagr2015To2026Percent.toFixed(1).replace('.', ',')}%/năm
                </div>
                <div className="text-[11px] text-slate-500 leading-snug">
                  Tính cả 3 năm tạm dừng (2020, 2021, 2025); riêng 10 năm 2017–2026 đạt ~{PENSION_ADJUSTMENT_SUMMARY.cagrLast10YearsPercent.toFixed(1).replace('.', ',')}%/năm.
                </div>
              </div>

              <div className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/70 space-y-1">
                <div className="text-[11px] font-medium text-slate-500">
                  Chính sách nâng đáy người hưởng thấp
                </div>
                <div className="font-display text-lg font-bold text-amber-700 tabular-nums">
                  {PENSION_ADJUSTMENT_SUMMARY.floorProgressionLabel}
                </div>
                <div className="text-[11px] text-slate-500 leading-snug">
                  Bù thêm mức sàn cho người nghỉ hưu trước 1995 (từ NĐ 55/2016 đến NĐ 162/2026).
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-3 sm:px-4 whitespace-nowrap">Thời điểm</th>
                    <th className="py-2.5 px-3 sm:px-4 whitespace-nowrap">Văn bản áp dụng</th>
                    <th className="py-2.5 px-3 sm:px-4 text-right whitespace-nowrap">Mức tăng chung</th>
                    <th className="py-2.5 px-3 sm:px-4 whitespace-nowrap">Hỗ trợ mức thấp</th>
                    <th className="py-2.5 px-3 sm:px-4">Ghi chú đối tượng & bối cảnh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {PENSION_ADJUSTMENT_HISTORY.map((row) => (
                    <tr
                      key={row.period}
                      className={row.isIncrease ? 'hover:bg-slate-50' : 'bg-slate-50/60 text-slate-500'}
                    >
                      <td className="py-2.5 px-3 sm:px-4 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {row.period}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 font-mono text-slate-700 whitespace-nowrap">
                        {row.decree}
                      </td>
                      <td
                        className={`py-2.5 px-3 sm:px-4 font-mono text-right font-bold tabular-nums whitespace-nowrap ${
                          row.isIncrease ? 'text-teal-800' : 'text-slate-400'
                        }`}
                      >
                        {row.rateLabel}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-slate-700 whitespace-nowrap">
                        {row.floorPolicy}
                      </td>
                      <td className="py-2.5 px-3 sm:px-4 text-slate-600 leading-relaxed min-w-[260px]">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              <strong>Ghi chú khi chọn mức giả định trên thanh trượt:</strong> Tốc độ tăng danh nghĩa lịch sử giai đoạn 2015–2026 đạt khoảng <strong>5,9%–6,3%/năm</strong> (đã bao gồm phần bù lạm phát CPI khoảng 3%/năm), nên công cụ đặt mặc định <strong>6,0%/năm</strong> theo dữ liệu lịch sử. Bạn có thể chọn nhanh mốc <strong>3,0%</strong> (kịch bản thận trọng/tăng thực) hoặc <strong>0%</strong> (giữ nguyên danh nghĩa) để đối chiếu độ nhạy.
            </p>
          </div>
        )}

        {/* Tab 4: Retirement Roadmap Table */}
        {activeTab === 'roadmap' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              Theo Điều 169 Bộ luật Lao động 2019 và Nghị định 135/2020/NĐ-CP, trong điều kiện làm việc bình thường, tuổi nghỉ hưu tăng mỗi năm 3 tháng đối với nam (đạt 62 tuổi vào năm 2028) và 4 tháng đối với nữ (đạt 60 tuổi vào năm 2035).
            </p>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-4">Năm nghỉ hưu</th>
                    <th className="py-2.5 px-4">Tuổi nghỉ hưu (Nam)</th>
                    <th className="py-2.5 px-4">Tuổi nghỉ hưu (Nữ)</th>
                    <th className="py-2.5 px-4">Ghi chú lộ trình</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {RETIREMENT_ROADMAP_ROWS.map((row) => (
                    <tr key={row.year} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 tabular-nums">
                        {row.year}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-800 tabular-nums">
                        {row.maleLabel}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-800 tabular-nums">
                        {row.femaleLabel}
                      </td>
                      <td className="py-2.5 px-4 text-slate-500">
                        {row.note ?? '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Explicit Legal Disclaimer */}
      <div className="bg-slate-100/80 border border-slate-200 rounded-xl p-5 sm:p-6 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Scale className="w-4 h-4 text-slate-700 shrink-0" />
          <span>Tuyên bố miễn trừ trách nhiệm & Phạm vi áp dụng</span>
        </div>
        <div className="text-xs text-slate-600 leading-relaxed space-y-1.5">
          <p>
            1. <strong>Tính chất tham khảo:</strong> Mọi kết quả tính toán, biểu đồ và tuổi hòa vốn trên trang web này được mô phỏng dựa trên các quy định tại <strong>Luật Bảo hiểm xã hội số 41/2024/QH15</strong> (hiệu lực từ 01/07/2025), Bộ luật Lao động 45/2019/QH14, Nghị định 135/2020/NĐ-CP, Nghị định 158/2025/NĐ-CP, Nghị định 159/2025/NĐ-CP, Thông tư 12/2025/TT-BNV và Công văn 340/BHXH-CSXH ngày 03/02/2026. Công cụ chỉ phục vụ mục đích tham khảo, lập kế hoạch tài chính cá nhân và không thay thế quyết định hành chính của cơ quan nhà nước.
          </p>
          <p>
            2. <strong>Giả định kinh tế tương lai:</strong> Các thông số dự phóng như tốc độ tăng lương hằng năm, tỷ lệ điều chỉnh tăng lương hưu định kỳ của Nhà nước, hệ số trượt giá cho các năm sau 2026, tuổi thọ kỳ vọng và lãi suất đầu tư tham chiếu phụ thuộc hoàn toàn vào lựa chọn của bạn trên thanh trượt và có thể khác với diễn biến thực tế.
          </p>
          <p>
            3. <strong>Thẩm quyền giải quyết chính thức:</strong> Điều kiện hưởng lương hưu, điều kiện rút bảo hiểm một lần theo Điều 70 Luật Bảo hiểm xã hội năm 2024, cũng như quá trình đóng thực tế từng tháng sẽ do <strong>Cơ quan Bảo hiểm xã hội</strong> kiểm tra, đối chiếu trên hệ thống dữ liệu quốc gia và ứng dụng VssID khi giải quyết hồ sơ chính thức.
          </p>
        </div>
      </div>
    </section>
  );
};
