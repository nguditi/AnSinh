export interface DemographicBenchmark {
  id: string;
  value: string;
  label: string;
  detail: string;
  source: string;
}

/**
 * Số liệu nhân khẩu học & sức khỏe người cao tuổi tại Việt Nam
 * Tổng hợp từ Tổng cục Thống kê (Cục Thống kê), Bộ Y tế / Cục Dân số và Tổ chức Y tế Thế giới (WHO).
 */
export const VIETNAM_LIFE_EXPECTANCY = {
  overall: 74.7,
  male: 72.3,
  female: 77.3,
  healthyYears: 65.5,
  illnessYearsGap: 9.2,
  target2030Overall: 75.5,
  target2030Healthy: 68.0,
};

export const DEMOGRAPHIC_BENCHMARKS: DemographicBenchmark[] = [
  {
    id: 'life-expectancy',
    value: '74,7 tuổi',
    label: 'Tuổi thọ trung bình Việt Nam',
    detail: 'Nam giới đạt 72,3 tuổi; Nữ giới đạt 77,3 tuổi (cao hơn mức trung bình thế giới).',
    source: 'Tổng cục Thống kê & Bộ Y tế',
  },
  {
    id: 'healthy-years',
    value: '65,5 năm',
    label: 'Số năm sống khỏe mạnh',
    detail: 'Quãng thời gian trung bình người Việt Nam sống khỏe mạnh trước khi suy giảm chức năng.',
    source: 'Tổ chức Y tế Thế giới (WHO)',
  },
  {
    id: 'chronic-gap',
    value: '~9,2 năm',
    label: 'Số năm cuối đời sống với bệnh tật',
    detail: 'Trung bình mỗi người cao tuổi phải điều trị từ 3 đến 4 bệnh mạn tính suốt đời.',
    source: 'Bộ Y tế Việt Nam',
  },
  {
    id: 'aging-milestone',
    value: 'Năm 2036',
    label: 'Chính thức bước vào dân số già',
    detail: 'Hiện có khoảng 16,1 triệu người từ 60 tuổi trở lên (~16% tổng dân số cả nước).',
    source: 'Cục Dân số (Bộ Y tế)',
  },
];
