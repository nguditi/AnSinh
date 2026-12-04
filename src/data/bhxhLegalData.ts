export interface SlippageCoefficientRow {
  yearLabel: string;
  yearKey: number;
  coefficient: number;
  note?: string;
}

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
];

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
