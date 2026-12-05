import {
  REFERENCE_SALARY_VND,
  getSlippageCoefficient,
} from '../data/bhxhLegalData';

export type Gender = 'male' | 'female';
export type WorkCondition = 'normal' | 'hazardous' | 'reduced_capacity';
export type SalarySector = 'private' | 'state';
export type EnrollmentPeriod = 'before_2025_07' | 'from_2025_07';
export type InputMode = 'quick' | 'detailed';

export interface ContributionStage {
  id: string;
  startYear: number;
  endYear: number;
  monthsCount: number;
  monthlySalaryVnd: number;
  sector: SalarySector;
}

export interface SimulationParams {
  inputMode: InputMode;
  gender: Gender;
  birthYear: number;
  workCondition: WorkCondition;
  earlyRetireYears: number;
  enrollmentPeriod: EnrollmentPeriod;
  sector: SalarySector;
  stateJoinYear: number;

  // Quick slider inputs
  monthlySalaryMillion: number;
  totalYears: number;
  startYear: number;
  postRetirementYears: number;
  salaryGrowthRate: number;

  // Economic & life-expectancy assumptions
  lifeExpectancy: number;
  pensionIndexationRate: number;
  referenceYieldRate: number;

  // Detailed stages
  stages: ContributionStage[];
}

export interface YearlyCashflowPoint {
  age: number;
  calendarYear: number;
  phase: 'waiting' | 'retired';
  annualPensionNominal: number;
  cumulativePension: number;
  lumpSumWithYield: number;
  lumpSumNominal: number;
  cumulativeBhytBenefit: number;
  netAdvantagePension: number;
}

export interface TenureComparisonPoint {
  years: number;
  pensionRatePercent: number;
  monthlyPensionVnd: number;
  lumpSumMonths: number;
  lumpSumVnd: number;
  eligibleForPension: boolean;
}

export interface SimulationResult {
  // Retirement age info
  standardRetireAgeYears: number;
  standardRetireAgeMonths: number;
  standardRetireAgeDecimal: number;
  standardRetireCalendarYear: number;
  actualRetireAgeDecimal: number;
  actualRetireCalendarYear: number;
  earlyPenaltyPercent: number;

  // Contribution timeline & early stop info
  contributionStartYear: number;
  contributionStartAge: number;
  stopContributingYear: number;
  stopContributingAge: number;
  waitingYearsBeforeRetirement: number;
  stoppedEarlyBeforeRetirement: boolean;
  lumpSumPayoutAge: number;
  timelineStartAge: number;

  // Contribution time
  totalMonths: number;
  rawYears: number;
  roundedYears: number;
  yearsBefore2014: number;
  yearsFrom2014: number;

  // Salary base (Mức bình quân tiền lương đóng BHXH)
  mbqtlVnd: number;
  averageRawSalaryVnd: number;
  effectiveSlippageMultiplier: number;
  stateAveragingWindowLabel: string;

  // Pension calculation
  eligibleForPension: boolean;
  pensionRatePercent: number;
  monthlyPensionVnd: number;
  excessYearsBeforeRetireAge: number;
  excessYearsAfterRetireAge: number;
  excessOneTimeAllowanceVnd: number;

  // Lump-sum calculation
  canWithdrawLumpSumNormally: boolean;
  lumpSumEligibilityNote: string;
  lumpSumMonthsMultiplier: number;
  lumpSumVnd: number;
  isUnderOneYearRule: boolean;

  // Comparison & Break-even
  breakEvenYearsFromRetireNominal: number | null;
  breakEvenYearsFromStopNominal: number | null;
  breakEvenAgeNominal: number | null;
  breakEvenYearsFromRetireWithYield: number | null;
  breakEvenYearsFromStopWithYield: number | null;
  breakEvenAgeWithYield: number | null;
  breakEvenImpossibleWithYield: boolean;
  breakEvenExplanation: string;
  totalPensionAtLifeExpectancy: number;
  totalLumpSumWithYieldAtLifeExpectancy: number;
  totalBhytValueAtLifeExpectancy: number;
  netBenefitDifferenceAtLifeExpectancy: number;

  // Curves
  cashflowCurve: YearlyCashflowPoint[];
  tenureComparisonCurve: TenureComparisonPoint[];
}

/**
 * Tính tuổi nghỉ hưu chuẩn (tháng) theo năm nghỉ hưu căn cứ Nghị định 135/2020/NĐ-CP
 */
export function getStandardRetirementAgeMonthsForYear(
  gender: Gender,
  retireYear: number
): number {
  if (gender === 'male') {
    if (retireYear <= 2020) return 60 * 12;
    if (retireYear >= 2028) return 62 * 12;
    return 60 * 12 + (retireYear - 2020) * 3;
  } else {
    if (retireYear <= 2020) return 55 * 12;
    if (retireYear >= 2035) return 60 * 12;
    return 55 * 12 + (retireYear - 2020) * 4;
  }
}

/**
 * Xác định tuổi nghỉ hưu chuẩn chính xác theo năm sinh và giới tính
 */
export function resolveStandardRetirementAge(
  gender: Gender,
  birthYear: number
): {
  years: number;
  months: number;
  decimal: number;
  calendarYear: number;
} {
  const birthTotalMonths = birthYear * 12 + 6;
  for (let y = birthYear + 55; y <= birthYear + 63; y++) {
    const ageMonths = getStandardRetirementAgeMonthsForYear(gender, y);
    const retireTotalMonths = birthTotalMonths + ageMonths;
    const retireY = Math.floor(retireTotalMonths / 12);
    if (retireY === y) {
      return {
        years: Math.floor(ageMonths / 12),
        months: ageMonths % 12,
        decimal: ageMonths / 12,
        calendarYear: retireY,
      };
    }
  }
  const fallbackMonths = gender === 'male' ? 62 * 12 : 60 * 12;
  return {
    years: Math.floor(fallbackMonths / 12),
    months: 0,
    decimal: fallbackMonths / 12,
    calendarYear: birthYear + Math.floor(fallbackMonths / 12),
  };
}

/**
 * Quy tắc làm tròn tháng lẻ theo Luật Bảo hiểm xã hội năm 2024:
 * Từ 1 đến 6 tháng tính là 0,5 năm; từ 7 đến 11 tháng tính là 1 năm.
 */
export function roundBhxhYears(totalMonths: number): number {
  if (totalMonths <= 0) return 0;
  const fullYears = Math.floor(totalMonths / 12);
  const remMonths = totalMonths % 12;
  if (remMonths === 0) return fullYears;
  if (remMonths <= 6) return fullYears + 0.5;
  return fullYears + 1;
}

/**
 * Xác định số năm cuối để tính bình quân tiền lương cho khu vực Nhà nước
 * (Thông tư 12/2025/TT-BNV & Luật Bảo hiểm xã hội năm 2024)
 */
export function getStateAveragingWindow(stateJoinYear: number): {
  years: number | null;
  label: string;
} {
  if (stateJoinYear < 1995) {
    return { years: 5, label: 'Tính bình quân 5 năm cuối (tham gia trước năm 1995 · Điều 72 Luật 41/2024)' };
  }
  if (stateJoinYear <= 2000) {
    return { years: 6, label: 'Tính bình quân 6 năm cuối (1995–2000 · Điều 72 Luật 41/2024)' };
  }
  if (stateJoinYear <= 2006) {
    return { years: 8, label: 'Tính bình quân 8 năm cuối (2001–2006 · Điều 72 Luật 41/2024)' };
  }
  if (stateJoinYear <= 2015) {
    return { years: 10, label: 'Tính bình quân 10 năm cuối (2007–2015 · Điều 72 Luật 41/2024)' };
  }
  if (stateJoinYear <= 2019) {
    return { years: 15, label: 'Tính bình quân 15 năm cuối (2016–2019 · Điều 72 Luật 41/2024)' };
  }
  if (stateJoinYear <= 2024) {
    return { years: 20, label: 'Tính bình quân 20 năm cuối (2020–2024 · Điều 72 Luật 41/2024)' };
  }
  return { years: null, label: 'Tính bình quân toàn bộ quá trình (tham gia từ năm 2025 · Điều 72 Luật 41/2024)' };
}

/**
 * Tính tỷ lệ hưởng lương hưu (%) theo Luật Bảo hiểm xã hội số 41/2024/QH15
 */
export function calculatePensionRatePercent(
  gender: Gender,
  roundedYears: number,
  earlyPenaltyPercent: number
): number {
  if (roundedYears < 15) return 0;

  let baseRate = 0;
  if (gender === 'female') {
    baseRate = Math.min(75, 45 + Math.max(0, roundedYears - 15) * 2);
  } else {
    if (roundedYears >= 20) {
      baseRate = Math.min(75, 45 + (roundedYears - 20) * 2);
    } else {
      baseRate = 40 + (roundedYears - 15) * 1;
    }
  }

  return Math.max(0, Math.round((baseRate - earlyPenaltyPercent) * 10) / 10);
}

/**
 * Tính hệ số tháng hưởng Bảo hiểm xã hội một lần
 */
export function calculateLumpSumMultiplier(
  yearsBefore2014: number,
  yearsFrom2014: number
): number {
  return 1.5 * yearsBefore2014 + 2.0 * yearsFrom2014;
}

export function runSimulation(params: SimulationParams): SimulationResult {
  const stdRetire = resolveStandardRetirementAge(params.gender, params.birthYear);
  const effectiveEarlyYears =
    params.workCondition === 'normal'
      ? 0
      : Math.min(
          params.earlyRetireYears,
          params.workCondition === 'reduced_capacity' ? 10 : 5
        );
  const earlyPenaltyPercent =
    params.workCondition === 'reduced_capacity' ? effectiveEarlyYears * 2 : 0;

  const actualRetireAgeDecimal = Math.max(45, stdRetire.decimal - effectiveEarlyYears);
  const actualRetireCalendarYear = Math.round(stdRetire.calendarYear - effectiveEarlyYears);

  interface YearRecord {
    year: number;
    months: number;
    rawSalary: number;
    adjustedSalary: number;
    sector: SalarySector;
  }

  const records: YearRecord[] = [];
  let totalMonths = 0;
  let monthsBefore2014 = 0;
  let monthsFrom2014 = 0;
  let contributionStartYear = params.startYear;
  let stopContributingYear = params.startYear + params.totalYears;

  if (params.inputMode === 'quick') {
    totalMonths = Math.round(params.totalYears * 12);
    const fullYears = Math.floor(params.totalYears);
    const remMonths = totalMonths - fullYears * 12;
    const baseSalaryVnd = params.monthlySalaryMillion * 1_000_000;
    const currentCalendarYear = 2026;
    const endYearFloat = params.startYear + params.totalYears;
    const endYear = Math.ceil(endYearFloat);
    contributionStartYear = params.startYear;
    stopContributingYear = endYearFloat;

    const anchorYear = Math.max(
      params.startYear,
      Math.min(endYear, currentCalendarYear)
    );

    for (let i = 0; i < fullYears + (remMonths > 0 ? 1 : 0); i++) {
      const y = params.startYear + i;
      const m = i < fullYears ? 12 : remMonths;
      const k = getSlippageCoefficient(y);
      // Quy đổi toàn bộ quá trình về mặt bằng giá hiện hành năm 2026:
      // - Giai đoạn quá khứ (y < anchorYear): lương thực tế thấp hơn hiện tại theo tốc độ tăng lương thực tế,
      //   lương danh nghĩa quá khứ = lương thực tế / hệ số trượt giá k(y).
      // - Giai đoạn hiện tại và tương lai (y >= anchorYear): giữ ở mặt bằng giá 2026 (baseSalaryVnd)
      //   vì hệ số trượt giá tương lai chưa phát sinh (k = 1,00), tránh làm lương hưu phình cao hơn lương hiện tại.
      const realSalaryAtYear =
        y < anchorYear
          ? baseSalaryVnd /
            Math.pow(1 + params.salaryGrowthRate / 100, anchorYear - y)
          : baseSalaryVnd;
      const nominalSalary = realSalaryAtYear / k;
      records.push({
        year: y,
        months: m,
        rawSalary: nominalSalary,
        adjustedSalary: realSalaryAtYear,
        sector: params.sector,
      });
      if (y < 2014) monthsBefore2014 += m;
      else monthsFrom2014 += m;
    }
  } else {
    const sortedStages = [...params.stages].sort((a, b) => a.startYear - b.startYear);
    if (sortedStages.length > 0) {
      contributionStartYear = sortedStages[0].startYear;
      stopContributingYear = Math.max(...sortedStages.map((s) => s.endYear)) + 1;
    }
    for (const stage of sortedStages) {
      const spanYears = Math.max(1, stage.endYear - stage.startYear + 1);
      const stageMonths = Math.max(0, stage.monthsCount);
      if (stageMonths === 0) continue;
      totalMonths += stageMonths;

      const avgMonthsPerYear = stageMonths / spanYears;
      for (let y = stage.startYear; y <= stage.endYear; y++) {
        const k = getSlippageCoefficient(y);
        records.push({
          year: y,
          months: avgMonthsPerYear,
          rawSalary: stage.monthlySalaryVnd,
          adjustedSalary: stage.monthlySalaryVnd * k,
          sector: stage.sector,
        });
        if (y < 2014) monthsBefore2014 += avgMonthsPerYear;
        else monthsFrom2014 += avgMonthsPerYear;
      }
    }
  }

  // Tính mức bình quân tiền lương đóng Bảo hiểm xã hội
  let mbqtlVnd = 0;
  let averageRawSalaryVnd = 0;
  let stateAveragingWindowLabel =
    'Tính bình quân toàn bộ quá trình (khu vực Tư nhân · Khoản 2 Điều 72 Luật 41/2024)';

  if (records.length > 0 && totalMonths > 0) {
    const totalRawSum = records.reduce((acc, r) => acc + r.rawSalary * r.months, 0);
    averageRawSalaryVnd = totalRawSum / totalMonths;

    const effectiveSector =
      params.inputMode === 'quick'
        ? params.sector
        : records.every((r) => r.sector === 'state')
        ? 'state'
        : 'private';

    if (effectiveSector === 'state') {
      const win = getStateAveragingWindow(
        params.inputMode === 'quick' ? params.stateJoinYear : records[0].year
      );
      stateAveragingWindowLabel = win.label;
      if (win.years !== null) {
        let remainingMonthsToTake = win.years * 12;
        let windowAdjustedSum = 0;
        let takenMonths = 0;
        for (let idx = records.length - 1; idx >= 0 && remainingMonthsToTake > 0; idx--) {
          const rec = records[idx];
          const take = Math.min(rec.months, remainingMonthsToTake);
          windowAdjustedSum += rec.adjustedSalary * take;
          takenMonths += take;
          remainingMonthsToTake -= take;
        }
        mbqtlVnd = takenMonths > 0 ? windowAdjustedSum / takenMonths : 0;
      } else {
        const totalAdj = records.reduce((acc, r) => acc + r.adjustedSalary * r.months, 0);
        mbqtlVnd = totalAdj / totalMonths;
      }
    } else {
      const totalAdj = records.reduce((acc, r) => acc + r.adjustedSalary * r.months, 0);
      mbqtlVnd = totalAdj / totalMonths;
      if (params.inputMode === 'detailed' && records.some((r) => r.sector === 'state')) {
        stateAveragingWindowLabel =
          'Tính bình quân toàn bộ quá trình (đóng hỗn hợp Nhà nước và Tư nhân)';
      }
    }
  }

  const effectiveSlippageMultiplier =
    averageRawSalaryVnd > 0 ? mbqtlVnd / averageRawSalaryVnd : 1;

  // Làm tròn thời gian đóng
  const rawYears = totalMonths / 12;
  const roundedYears = roundBhxhYears(totalMonths);

  const yearsBefore2014Raw = monthsBefore2014 / 12;
  const yearsBefore2014 =
    monthsBefore2014 === 0
      ? 0
      : monthsFrom2014 === 0
      ? roundBhxhYears(monthsBefore2014)
      : Math.floor(yearsBefore2014Raw * 2) / 2;
  const yearsFrom2014 = Math.max(0, roundedYears - yearsBefore2014);

  // Điều kiện và tỷ lệ hưởng lương hưu
  const eligibleForPension = roundedYears >= 15;
  const pensionRatePercent = calculatePensionRatePercent(
    params.gender,
    roundedYears,
    earlyPenaltyPercent
  );
  const monthlyPensionVnd = eligibleForPension
    ? (mbqtlVnd * pensionRatePercent) / 100
    : 0;

  // Trợ cấp một lần khi đóng vượt trần 75%
  const ceilingYears = params.gender === 'female' ? 30 : 35;
  const totalExcessYears = Math.max(0, roundedYears - ceilingYears);
  const excessYearsAfterRetireAge = Math.min(
    totalExcessYears,
    params.postRetirementYears
  );
  const excessYearsBeforeRetireAge = Math.max(
    0,
    totalExcessYears - excessYearsAfterRetireAge
  );
  const excessOneTimeAllowanceVnd =
    eligibleForPension && totalExcessYears > 0
      ? mbqtlVnd * (0.5 * excessYearsBeforeRetireAge + 2.0 * excessYearsAfterRetireAge)
      : 0;

  // Tính mức rút Bảo hiểm xã hội một lần
  const isUnderOneYearRule = totalMonths > 0 && totalMonths < 12;
  let lumpSumMonthsMultiplier = 0;
  let lumpSumVnd = 0;

  if (isUnderOneYearRule) {
    const totalPaidSalary = records.reduce((acc, r) => acc + r.rawSalary * r.months, 0);
    lumpSumVnd = Math.min(totalPaidSalary * 0.22, 2 * mbqtlVnd);
    lumpSumMonthsMultiplier = mbqtlVnd > 0 ? lumpSumVnd / mbqtlVnd : 0;
  } else {
    lumpSumMonthsMultiplier = calculateLumpSumMultiplier(
      yearsBefore2014,
      yearsFrom2014
    );
    lumpSumVnd = mbqtlVnd * lumpSumMonthsMultiplier;
  }

  // Kiểm tra điều kiện rút một lần theo Điều 70 Luật Bảo hiểm xã hội năm 2024
  const effectiveEnrollment: EnrollmentPeriod =
    params.inputMode === 'quick'
      ? params.startYear >= 2025 && params.enrollmentPeriod === 'from_2025_07'
        ? 'from_2025_07'
        : params.enrollmentPeriod
      : records.length > 0 && records[0].year >= 2026
      ? 'from_2025_07'
      : params.enrollmentPeriod;

  let canWithdrawLumpSumNormally = true;
  let lumpSumEligibilityNote =
    'Tham gia trước ngày 01/07/2025: Được quyền rút Bảo hiểm xã hội một lần nếu sau 12 tháng nghỉ việc không tiếp tục đóng và tổng thời gian đóng chưa đủ 20 năm.';

  if (effectiveEnrollment === 'from_2025_07') {
    canWithdrawLumpSumNormally = false;
    lumpSumEligibilityNote =
      'Tham gia từ ngày 01/07/2025 (Điều 70 Luật Bảo hiểm xã hội năm 2024): Không được rút sau 12 tháng nghỉ việc, trừ 4 trường hợp đặc biệt (đủ tuổi nghỉ hưu nhưng đóng chưa đủ 15 năm; ra nước ngoài định cư; mắc bệnh hiểm nghèo; suy giảm khả năng lao động từ 81% trở lên).';
  } else if (roundedYears >= 20) {
    canWithdrawLumpSumNormally = false;
    lumpSumEligibilityNote =
      'Đã đóng từ đủ 20 năm trở lên (dù tham gia trước 01/07/2025): Không thuộc diện được rút một lần sau 12 tháng nghỉ việc thông thường, trừ trường hợp ra nước ngoài định cư, mắc bệnh hiểm nghèo hoặc suy giảm khả năng lao động từ 81% trở lên.';
  }

  // Tuổi bắt đầu và ngừng đóng
  const contributionStartAge = Math.max(15, contributionStartYear - params.birthYear);
  const stopContributingAge = Math.max(
    contributionStartAge + 1,
    Math.round(stopContributingYear - params.birthYear)
  );
  const retireAgeRounded = Math.round(actualRetireAgeDecimal);
  const stoppedEarlyBeforeRetirement = stopContributingAge < retireAgeRounded;
  const waitingYearsBeforeRetirement = Math.max(
    0,
    retireAgeRounded - stopContributingAge
  );

  // Thời điểm bắt đầu biểu diễn dòng tiền:
  // Nếu ngừng đóng trước tuổi nghỉ hưu: bắt đầu từ tuổi ngừng đóng (tiền rút 1 lần nhận sau 12 tháng nghỉ việc, tức stopContributingAge + 1)
  // Nếu đóng tới đúng hoặc quá tuổi nghỉ hưu: bắt đầu từ tuổi nghỉ hưu
  const timelineStartAge = stoppedEarlyBeforeRetirement
    ? stopContributingAge
    : retireAgeRounded;
  const lumpSumPayoutAge = stoppedEarlyBeforeRetirement
    ? Math.min(retireAgeRounded, stopContributingAge + 1)
    : retireAgeRounded;

  const maxChartAge = Math.max(92, Math.ceil(params.lifeExpectancy), retireAgeRounded + 10);
  const cashflowCurve: YearlyCashflowPoint[] = [];

  // Giá trị quy đổi tham khảo của thẻ Bảo hiểm y tế (4,5% × mức tham chiếu 2.530.000 đ/tháng từ 01/07/2026 theo NĐ 161/2026/NĐ-CP)
  const annualBhytBase = REFERENCE_SALARY_VND * 0.045 * 12;

  let breakEvenYearsFromRetireNominal: number | null = null;
  let breakEvenYearsFromStopNominal: number | null = null;
  let breakEvenAgeNominal: number | null = null;
  let breakEvenYearsFromRetireWithYield: number | null = null;
  let breakEvenYearsFromStopWithYield: number | null = null;
  let breakEvenAgeWithYield: number | null = null;
  let divergesForeverWithYield = false;

  // Vòng lặp theo từng tháng tới tối đa 120 tuổi để tìm chính xác điểm hòa vốn hoặc phát hiện phân kỳ vĩnh viễn
  const breakEvenSearchMaxAge = Math.max(120, maxChartAge);
  const totalProjectionMonths = (breakEvenSearchMaxAge - timelineStartAge) * 12;
  const payoutMonthIndex = Math.round((lumpSumPayoutAge - timelineStartAge) * 12);
  const retireMonthIndex = Math.round((retireAgeRounded - timelineStartAge) * 12);
  let monthlyCumPension = 0;
  let monthlyLumpYield = 0;
  const monthlyYieldFactor = Math.pow(1 + params.referenceYieldRate / 100, 1 / 12);
  let excessGranted = false;

  for (let m = 0; m <= totalProjectionMonths; m++) {
    const currentAgeFloat = timelineStartAge + m / 12;

    if (m === payoutMonthIndex && lumpSumVnd > 0) {
      monthlyLumpYield = lumpSumVnd;
    } else if (m > payoutMonthIndex && monthlyLumpYield > 0) {
      monthlyLumpYield *= monthlyYieldFactor;
    }

    let currentMonthlyPension = 0;
    if (m >= retireMonthIndex) {
      if (!excessGranted) {
        monthlyCumPension += excessOneTimeAllowanceVnd;
        excessGranted = true;
      }
      const retiredYearsElapsed = Math.floor((m - retireMonthIndex) / 12);
      if (m > retireMonthIndex) {
        currentMonthlyPension =
          monthlyPensionVnd *
          Math.pow(1 + params.pensionIndexationRate / 100, Math.max(0, retiredYearsElapsed));
        monthlyCumPension += currentMonthlyPension;
      }
    }

    if (eligibleForPension && lumpSumVnd > 0 && m >= retireMonthIndex) {
      if (breakEvenAgeNominal === null && monthlyCumPension >= lumpSumVnd) {
        breakEvenAgeNominal = Math.round(currentAgeFloat * 10) / 10;
        breakEvenYearsFromRetireNominal =
          Math.round((currentAgeFloat - retireAgeRounded) * 10) / 10;
        breakEvenYearsFromStopNominal =
          Math.round((currentAgeFloat - timelineStartAge) * 10) / 10;
      }
      if (breakEvenAgeWithYield === null && !divergesForeverWithYield) {
        if (monthlyCumPension >= monthlyLumpYield) {
          breakEvenAgeWithYield = Math.round(currentAgeFloat * 10) / 10;
          breakEvenYearsFromRetireWithYield =
            Math.round((currentAgeFloat - retireAgeRounded) * 10) / 10;
          breakEvenYearsFromStopWithYield =
            Math.round((currentAgeFloat - timelineStartAge) * 10) / 10;
        } else if (
          m > retireMonthIndex &&
          params.referenceYieldRate >= params.pensionIndexationRate &&
          monthlyLumpYield * (monthlyYieldFactor - 1) >= currentMonthlyPension
        ) {
          // Tiền lãi hàng tháng từ rút 1 lần đã lớn hơn lương hưu hàng tháng và lãi suất >= tốc độ tăng lương hưu
          divergesForeverWithYield = true;
        }
      }
    }
  }

  const breakEvenImpossibleWithYield =
    eligibleForPension && lumpSumVnd > 0 && breakEvenAgeWithYield === null;

  let breakEvenExplanation = '';
  if (!eligibleForPension) {
    breakEvenExplanation =
      'Chưa đủ tối thiểu 15 năm đóng bảo hiểm nên chưa phát sinh lương hưu hằng tháng để hòa vốn.';
  } else if (breakEvenImpossibleWithYield) {
    if (stoppedEarlyBeforeRetirement) {
      breakEvenExplanation = `Tiền rút một lần nhận sớm từ ${lumpSumPayoutAge} tuổi sinh lãi kép ${formatNumberVi(
        params.referenceYieldRate,
        1
      )}%/năm theo hàm mũ trong ${Math.max(
        1,
        retireAgeRounded - lumpSumPayoutAge
      )} năm chờ hưu. Khoản lãi tăng nhanh hơn lương hưu (chỉ điều chỉnh ${formatNumberVi(
        params.pensionIndexationRate,
        1
      )}%/năm), nên tổng lương hưu không thể đuổi kịp.`;
    } else {
      breakEvenExplanation = `Lãi suất kép ${formatNumberVi(
        params.referenceYieldRate,
        1
      )}%/năm tăng theo lũy thừa vượt tốc độ tăng lương hưu (${formatNumberVi(
        params.pensionIndexationRate,
        1
      )}%/năm), khiến tổng lương hưu không thể đuổi kịp tiền rút một lần.`;
    }
  } else if (breakEvenAgeWithYield !== null) {
    breakEvenExplanation = `Tổng lương hưu tích lũy vượt qua tiền rút một lần (đã cộng lãi kép ${formatNumberVi(
      params.referenceYieldRate,
      1
    )}%/năm) tại mốc ${formatNumberVi(breakEvenAgeWithYield, 1)} tuổi.`;
  }

  // Tạo chuỗi điểm theo năm để vẽ biểu đồ và xuất bảng CSV
  let cumulativePension = 0;
  let cumulativeBhyt = 0;
  let yearExcessGranted = false;

  for (let age = timelineStartAge; age <= maxChartAge; age++) {
    const calendarYear = params.birthYear + age;
    const isRetired = age >= retireAgeRounded;
    const yearsSinceRetire = Math.max(0, age - retireAgeRounded);

    let annualPension = 0;
    if (isRetired) {
      if (!yearExcessGranted) {
        cumulativePension += excessOneTimeAllowanceVnd;
        yearExcessGranted = true;
      }
      if (age > retireAgeRounded) {
        annualPension =
          monthlyPensionVnd *
          12 *
          Math.pow(1 + params.pensionIndexationRate / 100, yearsSinceRetire - 1);
        cumulativePension += annualPension;
        cumulativeBhyt +=
          annualBhytBase *
          Math.pow(1 + params.pensionIndexationRate / 100, yearsSinceRetire - 1);
      }
    }

    const yearsHoldingLumpSum = Math.max(0, age - lumpSumPayoutAge);
    const hasReceivedLumpSum = age >= lumpSumPayoutAge;
    const lumpSumWithYield = hasReceivedLumpSum
      ? lumpSumVnd * Math.pow(1 + params.referenceYieldRate / 100, yearsHoldingLumpSum)
      : 0;
    const lumpSumNominal = hasReceivedLumpSum ? lumpSumVnd : 0;

    cashflowCurve.push({
      age,
      calendarYear,
      phase: isRetired ? 'retired' : 'waiting',
      annualPensionNominal: Math.round(annualPension),
      cumulativePension: Math.round(cumulativePension),
      lumpSumWithYield: Math.round(lumpSumWithYield),
      lumpSumNominal: Math.round(lumpSumNominal),
      cumulativeBhytBenefit: eligibleForPension ? Math.round(cumulativeBhyt) : 0,
      netAdvantagePension: Math.round(cumulativePension - lumpSumWithYield),
    });
  }

  // Nội suy tuyến tính tại đúng tuổi thọ kỳ vọng thập phân (ví dụ 74,7; 72,3; 77,3)
  const floorAge = Math.floor(params.lifeExpectancy);
  const ceilAge = Math.ceil(params.lifeExpectancy);
  const frac = params.lifeExpectancy - floorAge;
  const pFloor =
    cashflowCurve.find((p) => p.age === floorAge) ??
    cashflowCurve[cashflowCurve.length - 1];
  const pCeil =
    cashflowCurve.find((p) => p.age === ceilAge) ??
    cashflowCurve[cashflowCurve.length - 1];

  const interp = (a: number, b: number) => Math.round(a + (b - a) * frac);
  const totalPensionAtLifeExpectancy = pFloor && pCeil
    ? interp(pFloor.cumulativePension, pCeil.cumulativePension)
    : 0;
  const totalLumpSumWithYieldAtLifeExpectancy = pFloor && pCeil
    ? interp(pFloor.lumpSumWithYield, pCeil.lumpSumWithYield)
    : 0;
  const totalBhytValueAtLifeExpectancy = pFloor && pCeil
    ? interp(pFloor.cumulativeBhytBenefit, pCeil.cumulativeBhytBenefit)
    : 0;
  const netBenefitDifferenceAtLifeExpectancy =
    totalPensionAtLifeExpectancy - totalLumpSumWithYieldAtLifeExpectancy;

  // Biểu đồ tương quan theo số năm đóng (5 đến 40 năm)
  const tenureComparisonCurve: TenureComparisonPoint[] = [];
  const tenureMarks = [5, 10, 15, 18, 20, 22, 25, 28, 30, 32, 35, 38, 40];
  for (const yrs of tenureMarks) {
    const eligible = yrs >= 15;
    const rate = calculatePensionRatePercent(params.gender, yrs, earlyPenaltyPercent);
    const pension = eligible ? Math.round((mbqtlVnd * rate) / 100) : 0;
    const ratioBefore = roundedYears > 0 ? yearsBefore2014 / roundedYears : 0;
    const estBefore = Math.round(yrs * ratioBefore * 2) / 2;
    const estFrom = Math.max(0, yrs - estBefore);
    const mult = calculateLumpSumMultiplier(estBefore, estFrom);
    tenureComparisonCurve.push({
      years: yrs,
      pensionRatePercent: rate,
      monthlyPensionVnd: pension,
      lumpSumMonths: mult,
      lumpSumVnd: Math.round(mbqtlVnd * mult),
      eligibleForPension: eligible,
    });
  }

  return {
    standardRetireAgeYears: stdRetire.years,
    standardRetireAgeMonths: stdRetire.months,
    standardRetireAgeDecimal: stdRetire.decimal,
    standardRetireCalendarYear: stdRetire.calendarYear,
    actualRetireAgeDecimal,
    actualRetireCalendarYear,
    earlyPenaltyPercent,
    contributionStartYear,
    contributionStartAge,
    stopContributingYear: Math.round(stopContributingYear),
    stopContributingAge,
    waitingYearsBeforeRetirement,
    stoppedEarlyBeforeRetirement,
    lumpSumPayoutAge,
    timelineStartAge,
    totalMonths,
    rawYears,
    roundedYears,
    yearsBefore2014,
    yearsFrom2014,
    mbqtlVnd: Math.round(mbqtlVnd),
    averageRawSalaryVnd: Math.round(averageRawSalaryVnd),
    effectiveSlippageMultiplier,
    stateAveragingWindowLabel,
    eligibleForPension,
    pensionRatePercent,
    monthlyPensionVnd: Math.round(monthlyPensionVnd),
    excessYearsBeforeRetireAge,
    excessYearsAfterRetireAge,
    excessOneTimeAllowanceVnd: Math.round(excessOneTimeAllowanceVnd),
    canWithdrawLumpSumNormally,
    lumpSumEligibilityNote,
    lumpSumMonthsMultiplier,
    lumpSumVnd: Math.round(lumpSumVnd),
    isUnderOneYearRule,
    breakEvenYearsFromRetireNominal,
    breakEvenYearsFromStopNominal,
    breakEvenAgeNominal,
    breakEvenYearsFromRetireWithYield,
    breakEvenYearsFromStopWithYield,
    breakEvenAgeWithYield,
    breakEvenImpossibleWithYield,
    breakEvenExplanation,
    totalPensionAtLifeExpectancy,
    totalLumpSumWithYieldAtLifeExpectancy,
    totalBhytValueAtLifeExpectancy,
    netBenefitDifferenceAtLifeExpectancy,
    cashflowCurve,
    tenureComparisonCurve,
  };
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatMillionVnd(amount: number, decimals = 1): string {
  const m = amount / 1_000_000;
  return `${m.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })} triệu ₫`;
}

export function formatNumberVi(val: number, maxDecimals = 1): string {
  return val.toLocaleString('vi-VN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}
