export interface SlippageCoefficientRow {
  yearLabel: string;
  yearKey: number;
  coefficient: number;
  note?: string;
}

/**
 * Mức lương cơ sở / mức tham chiếu đóng & hưởng Bảo hiểm xã hội:
 * - Giai đoạn 01/07/2024 – 30/06/2026: 2.340.000 đ/tháng (NĐ 73/2024/NĐ-CP) ⇒ Trần đóng 20 lần = 46.800.000 đ/tháng.
 * - Từ ngày 01/07/2026: 2.530.000 đ/tháng (NĐ 161/2026/NĐ-CP) ⇒ Trần đóng 20 lần (Khoản 1 Điều 31 Luật 41/2024/QH15) = 50.600.000 đ/tháng.
 */
export const REFERENCE_SALARY_PRE_2026_07_VND = 2_340_000;
export const REFERENCE_SALARY_VND = 2_530_000;
export const CONTRIBUTION_CEILING_VND = REFERENCE_SALARY_VND * 20;
export const CONTRIBUTION_CEILING_MILLION = 50.6;
export const FUNERAL_GRANT_VND = REFERENCE_SALARY_VND * 10;

/**
 * Bảng hệ số trượt giá tiền lương, thu nhập tháng đã đóng BHXH
 * Áp dụng cho năm 2026 theo Công văn 340/BHXH-CSXH (ngày 03/02/2026).
 */
export const SLIPPAGE_COEFFICIENTS_2026: Record<number, number> = {
  1994: 5.81, // Trước 1995
  1995: 4.92,
  1996: 4.65,
  1997: 4.51,
  1998: 4.18,
  1999: 4.00,
  2000: 4.07,
  2001: 4.09,
  2002: 3.93,
  2003: 3.81,
  2004: 3.54,
  2005: 3.27,
  2006: 3.04,
  2007: 2.81,
  2008: 2.29,
  2009: 2.14,
  2010: 1.96,
  2011: 1.65,
  2012: 1.51,
  2013: 1.42,
  2014: 1.36,
  2015: 1.36,
  2016: 1.32,
  2017: 1.28,
  2018: 1.24,
  2019: 1.20,
  2020: 1.16,
  2021: 1.14,
  2022: 1.11,
  2023: 1.07,
  2024: 1.03,
  2025: 1.00,
  2026: 1.00,
};

export const SLIPPAGE_TABLE_ROWS: SlippageCoefficientRow[] = [
  { yearLabel: 'Trước 1995', yearKey: 1994, coefficient: 5.81 },
  { yearLabel: '1995', yearKey: 1995, coefficient: 4.92 },
  { yearLabel: '1996', yearKey: 1996, coefficient: 4.65 },
  { yearLabel: '1997', yearKey: 1997, coefficient: 4.51 },
  { yearLabel: '1998', yearKey: 1998, coefficient: 4.18 },
  { yearLabel: '1999', yearKey: 1999, coefficient: 4.00 },
  { yearLabel: '2000', yearKey: 2000, coefficient: 4.07 },
  { yearLabel: '2001', yearKey: 2001, coefficient: 4.09 },
  { yearLabel: '2002', yearKey: 2002, coefficient: 3.93 },
  { yearLabel: '2003', yearKey: 2003, coefficient: 3.81 },
  { yearLabel: '2004', yearKey: 2004, coefficient: 3.54 },
  { yearLabel: '2005', yearKey: 2005, coefficient: 3.27 },
  { yearLabel: '2006', yearKey: 2006, coefficient: 3.04 },
  { yearLabel: '2007', yearKey: 2007, coefficient: 2.81 },
  { yearLabel: '2008', yearKey: 2008, coefficient: 2.29 },
  { yearLabel: '2009', yearKey: 2009, coefficient: 2.14 },
  { yearLabel: '2010', yearKey: 2010, coefficient: 1.96 },
  { yearLabel: '2011', yearKey: 2011, coefficient: 1.65 },
  { yearLabel: '2012', yearKey: 2012, coefficient: 1.51 },
  { yearLabel: '2013', yearKey: 2013, coefficient: 1.42 },
  { yearLabel: '2014', yearKey: 2014, coefficient: 1.36 },
  { yearLabel: '2015', yearKey: 2015, coefficient: 1.36 },
  { yearLabel: '2016', yearKey: 2016, coefficient: 1.32 },
  { yearLabel: '2017', yearKey: 2017, coefficient: 1.28 },
  { yearLabel: '2018', yearKey: 2018, coefficient: 1.24 },
  { yearLabel: '2019', yearKey: 2019, coefficient: 1.20 },
  { yearLabel: '2020', yearKey: 2020, coefficient: 1.16 },
  { yearLabel: '2021', yearKey: 2021, coefficient: 1.14 },
  { yearLabel: '2022', yearKey: 2022, coefficient: 1.11 },
  { yearLabel: '2023', yearKey: 2023, coefficient: 1.07 },
  { yearLabel: '2024', yearKey: 2024, coefficient: 1.03 },
  { yearLabel: '2025', yearKey: 2025, coefficient: 1.00 },
  { yearLabel: '2026', yearKey: 2026, coefficient: 1.00, note: 'Năm hiện hành' },
];

export function getSlippageCoefficient(year: number): number {
  if (year < 1995) return SLIPPAGE_COEFFICIENTS_2026[1994];
  if (year >= 2025) return 1.0;
  return SLIPPAGE_COEFFICIENTS_2026[year] ?? 1.0;
}

export interface RetirementRoadmapRow {
  year: number;
  maleLabel: string;
  femaleLabel: string;
  note?: string;
}

export const RETIREMENT_ROADMAP_ROWS: RetirementRoadmapRow[] = [
  { year: 2026, maleLabel: '61 tuổi 6 tháng', femaleLabel: '57 tuổi 0 tháng' },
  { year: 2027, maleLabel: '61 tuổi 9 tháng', femaleLabel: '57 tuổi 4 tháng' },
  { year: 2028, maleLabel: '62 tuổi 0 tháng', femaleLabel: '57 tuổi 8 tháng', note: 'Nam đạt trần' },
  { year: 2029, maleLabel: '62 tuổi 0 tháng', femaleLabel: '58 tuổi 0 tháng' },
  { year: 2030, maleLabel: '62 tuổi 0 tháng', femaleLabel: '58 tuổi 4 tháng' },
  { year: 2032, maleLabel: '62 tuổi 0 tháng', femaleLabel: '59 tuổi 0 tháng' },
  { year: 2034, maleLabel: '62 tuổi 0 tháng', femaleLabel: '59 tuổi 8 tháng' },
  { year: 2035, maleLabel: '62 tuổi 0 tháng', femaleLabel: '60 tuổi 0 tháng', note: 'Nữ đạt trần' },
];

export interface LegalDocumentCitation {
  code: string;
  title: string;
  effective: string;
  summary: string;
  sourceName: string;
  url: string;
}

export const LEGAL_CITATIONS: LegalDocumentCitation[] = [
  {
    code: 'Luật số 41/2024/QH15',
    title: 'Luật Bảo hiểm xã hội năm 2024',
    effective: 'Hiệu lực từ 01/07/2025',
    summary:
      'Giảm điều kiện số năm đóng tối thiểu để hưởng lương hưu từ 20 năm xuống 15 năm; quy định tỷ lệ hưởng lương hưu (Điều 66), trợ cấp 1 lần khi nghỉ hưu (Điều 68) và điều kiện rút BHXH 1 lần đối với người tham gia trước và từ 01/07/2025 (Điều 70).',
    sourceName: 'Cơ sở dữ liệu quốc gia về VBPL',
    url: 'https://vbpl.vn',
  },
  {
    code: 'Bộ luật số 45/2019/QH14 & NĐ 135/2020/NĐ-CP',
    title: 'Bộ luật Lao động (Điều 169) & Nghị định quy định tuổi nghỉ hưu',
    effective: 'Lộ trình 2021 – 2035',
    summary:
      'Quy định lộ trình tăng tuổi nghỉ hưu trong điều kiện bình thường: Nam tăng 3 tháng/năm (đạt 62 tuổi vào 2028), Nữ tăng 4 tháng/năm (đạt 60 tuổi vào 2035) và điều kiện nghỉ hưu sớm tối đa 5–10 năm.',
    sourceName: 'Cổng TTĐT Chính phủ',
    url: 'https://chinhphu.vn',
  },
  {
    code: 'Nghị định 158/2025/NĐ-CP & Thông tư 12/2025/TT-BNV',
    title: 'Hướng dẫn chi tiết BHXH bắt buộc',
    effective: 'Ban hành năm 2025',
    summary:
      'Quy định chi tiết cách tính mức bình quân tiền lương làm căn cứ đóng bảo hiểm xã hội theo từng mốc thời gian tham gia khu vực Nhà nước (5, 6, 8, 10, 15, 20 năm cuối hoặc toàn bộ quá trình) và khu vực Tư nhân.',
    sourceName: 'Cổng Thông tin điện tử Chính phủ',
    url: 'https://chinhphu.vn',
  },
  {
    code: 'Nghị định 159/2025/NĐ-CP',
    title: 'Hướng dẫn chi tiết chế độ Bảo hiểm xã hội tự nguyện',
    effective: 'Ban hành năm 2025',
    summary:
      'Quy định chi tiết mức hỗ trợ đóng từ ngân sách Nhà nước, phương thức đóng linh hoạt và cách tính mức bình quân thu nhập tháng làm căn cứ đóng Bảo hiểm xã hội tự nguyện.',
    sourceName: 'Cổng Thông tin điện tử Chính phủ',
    url: 'https://chinhphu.vn',
  },
  {
    code: 'Công văn 340/BHXH-CSXH',
    title: 'Bảng hệ số điều chỉnh tiền lương, thu nhập tháng đã đóng Bảo hiểm xã hội năm 2026',
    effective: 'Ngày 03/02/2026',
    summary:
      'Công bố bảng hệ số trượt giá áp dụng từ 01/01/2026 đến 31/12/2026 để quy đổi tiền lương đóng bảo hiểm qua các năm về mặt bằng giá hiện hành (ví dụ: trước 1995 = 5,81; 2010 = 1,96; 2015 = 1,36; 2020 = 1,16; 2023 = 1,07; 2024 = 1,03; 2025–2026 = 1,00).',
    sourceName: 'Cổng Dịch vụ công Bảo hiểm xã hội Việt Nam',
    url: 'https://dichvucong.baohiemxahoi.gov.vn',
  },
  {
    code: 'Nghị định 161/2026/NĐ-CP & Điều 31 Luật 41/2024',
    title: 'Mức lương cơ sở, mức tham chiếu & mức trần đóng BHXH từ 01/07/2026',
    effective: 'Áp dụng từ 01/07/2026',
    summary:
      'Tăng mức lương cơ sở (áp dụng làm mức tham chiếu theo Luật BHXH 2024) từ 2.340.000 đ lên 2.530.000 đ/tháng; nâng mức trần tiền lương tháng làm căn cứ đóng bắt buộc (20 lần mức tham chiếu) từ 46,8 triệu đ lên 50,6 triệu đ/tháng và trợ cấp mai táng (10 lần mức tham chiếu) lên 25,3 triệu đ.',
    sourceName: 'Cổng Thông tin điện tử Chính phủ',
    url: 'https://chinhphu.vn',
  },
  {
    code: 'Nghị định 162/2026/NĐ-CP & Điều 67 Luật 41/2024',
    title: 'Điều chỉnh tăng lương hưu, trợ cấp bảo hiểm xã hội hằng năm',
    effective: 'Áp dụng từ 01/07/2026',
    summary:
      'Tăng thêm 8% trên mức lương hưu tháng 6/2026 cho người đang hưởng trước 01/07/2026 và nâng mức sàn hỗ trợ người nghỉ hưu trước năm 1995 lên 3.800.000 đ/tháng; cụ thể hóa nguyên tắc điều chỉnh dựa trên chỉ số giá tiêu dùng và tăng trưởng kinh tế.',
    sourceName: 'Cổng Thông tin điện tử Chính phủ',
    url: 'https://chinhphu.vn',
  },
  {
    code: 'Luật số 51/2024/QH15',
    title: 'Luật sửa đổi, bổ sung một số điều của Luật Bảo hiểm y tế',
    effective: 'Hiệu lực từ 01/07/2025',
    summary:
      'Người đang hưởng lương hưu hằng tháng được cơ quan Bảo hiểm xã hội đóng Bảo hiểm y tế (mức đóng 4,5%) và được quỹ thanh toán 95% chi phí khám chữa bệnh đúng phạm vi quyền lợi.',
    sourceName: 'Cơ sở dữ liệu quốc gia về VBPL',
    url: 'https://vbpl.vn',
  },
];

export interface PensionAdjustmentHistoryRow {
  period: string;
  decree: string;
  rateLabel: string;
  isIncrease: boolean;
  floorPolicy: string;
  note: string;
}

/**
 * Lịch sử các lần Chính phủ điều chỉnh tăng lương hưu, trợ cấp bảo hiểm xã hội (2015–2026).
 * Áp dụng cho người ĐÃ nghỉ hưu (khác với hệ số trượt giá dùng lúc chốt hồ sơ).
 */
export const PENSION_ADJUSTMENT_HISTORY: PensionAdjustmentHistoryRow[] = [
  {
    period: '01/01/2015',
    decree: 'NĐ 09/2015/NĐ-CP',
    rateLabel: '+8,00%',
    isIncrease: true,
    floorPolicy: '—',
    note: 'Tăng 8% cho người đang hưởng lương hưu, trợ cấp trước ngày 01/01/2015.',
  },
  {
    period: '01/05/2016',
    decree: 'NĐ 55/2016/NĐ-CP',
    rateLabel: '+8,00% (bù)',
    isIncrease: true,
    floorPolicy: 'Nâng sàn lên 2,0 triệu đ/tháng',
    note: 'Tăng bù 8% cho người bắt đầu hưởng từ 01/01/2015 đến trước 01/05/2016; bù thêm cho nhóm hưởng dưới 2,0 triệu đ/tháng.',
  },
  {
    period: '01/07/2017',
    decree: 'NĐ 76/2017/NĐ-CP',
    rateLabel: '+7,44%',
    isIncrease: true,
    floorPolicy: '—',
    note: 'Tăng đồng loạt 7,44% trên mức lương hưu tháng 6/2017 cho tất cả đối tượng đang hưởng.',
  },
  {
    period: '01/07/2018',
    decree: 'NĐ 88/2018/NĐ-CP',
    rateLabel: '+6,92%',
    isIncrease: true,
    floorPolicy: '—',
    note: 'Tăng đồng loạt 6,92% trên mức tháng 6/2018 (riêng lao động nữ nghỉ hưu 2018–2021 được bù thêm theo NĐ 153/2018).',
  },
  {
    period: '01/07/2019',
    decree: 'NĐ 44/2019/NĐ-CP',
    rateLabel: '+7,19%',
    isIncrease: true,
    floorPolicy: '—',
    note: 'Tăng đồng loạt 7,19% trên mức lương hưu tháng 6/2019.',
  },
  {
    period: '2020 – 2021',
    decree: 'Tạm dừng điều chỉnh',
    rateLabel: '0,00%',
    isIncrease: false,
    floorPolicy: '—',
    note: 'Không có đợt tăng chung do tác động của đại dịch COVID-19 và ưu tiên nguồn lực phòng chống dịch.',
  },
  {
    period: '01/01/2022',
    decree: 'NĐ 108/2021/NĐ-CP',
    rateLabel: '+7,40%',
    isIncrease: true,
    floorPolicy: 'Nâng sàn trước 1995 lên 2,5 triệu',
    note: 'Tăng 7,4% trên mức tháng 12/2021; lần đầu áp dụng điều chỉnh bổ sung lần 2 cho người nghỉ hưu trước 1995 hưởng thấp.',
  },
  {
    period: '01/07/2023',
    decree: 'NĐ 42/2023/NĐ-CP',
    rateLabel: '+12,5% / +20,8%',
    isIncrease: true,
    floorPolicy: 'Nâng sàn trước 1995 lên 3,0 triệu',
    note: 'Tăng 12,5% với nhóm đã tăng năm 2022 và tăng 20,8% với nhóm nghỉ mới chưa hưởng đợt tăng 2022.',
  },
  {
    period: '01/07/2024',
    decree: 'NĐ 75/2024/NĐ-CP',
    rateLabel: '+15,00%',
    isIncrease: true,
    floorPolicy: 'Nâng sàn trước 1995 lên 3,5 triệu',
    note: 'Đợt tăng tỷ lệ chung cao nhất giai đoạn gần đây (+15% trên mức tháng 6/2024) để bù đắp trượt giá.',
  },
  {
    period: '2025',
    decree: 'Luật 41/2024/QH15',
    rateLabel: '0,00%',
    isIncrease: false,
    floorPolicy: 'Giữ nguyên mức sau đợt 07/2024',
    note: 'Chưa tăng thêm tỷ lệ chung sau mức tăng mạnh 15% giữa năm 2024; Luật Bảo hiểm xã hội 2024 có hiệu lực từ 01/07/2025.',
  },
  {
    period: '01/07/2026',
    decree: 'NĐ 162/2026/NĐ-CP',
    rateLabel: '+8,00%',
    isIncrease: true,
    floorPolicy: 'Nâng sàn trước 1995 lên 3,8 triệu',
    note: 'Tăng thêm 8% trên mức lương hưu tháng 6/2026 cho người đang hưởng trước 01/07/2026.',
  },
];

export const PENSION_ADJUSTMENT_SUMMARY = {
  cumulativeMultiplier2015To2026: 1.996, // 1.08 * 1.0744 * 1.0692 * 1.0719 * 1.074 * 1.125 * 1.15 * 1.08
  cumulativePercentLabel: '+99,6%',
  cagr2015To2026Percent: 5.9,
  cagrLast10YearsPercent: 6.3, // 2017–2026 (10 năm gần nhất)
  floorProgressionLabel: '2,0 → 3,8 triệu đ/tháng',
};

export const OFFICIAL_PORTALS = [
  {
    name: 'Cơ sở dữ liệu quốc gia về Văn bản pháp luật',
    domain: 'vbpl.vn',
    url: 'https://vbpl.vn',
  },
  {
    name: 'Cổng Thông tin điện tử Chính phủ',
    domain: 'chinhphu.vn',
    url: 'https://chinhphu.vn',
  },
  {
    name: 'Cổng Dịch vụ công Bảo hiểm xã hội Việt Nam',
    domain: 'dichvucong.baohiemxahoi.gov.vn',
    url: 'https://dichvucong.baohiemxahoi.gov.vn',
  },
];
