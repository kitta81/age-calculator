import { describe, expect, it } from 'vitest';
import {
  birthWeekday,
  calcAge,
  chineseZodiac,
  formatNumber,
  formatResultText,
  parseDate,
  tenThousandDaysDate,
  weekdayOf,
  zodiacSign,
} from './logic';

describe('parseDate', () => {
  it('実在する日付を解析する', () => {
    expect(parseDate('2000-02-29')).toEqual({ y: 2000, m: 2, d: 29 });
    expect(parseDate(' 2026-12-26 ')).toEqual({ y: 2026, m: 12, d: 26 });
  });

  it('実在しない日付・形式違いは null', () => {
    expect(parseDate('2023-02-29')).toBeNull();
    expect(parseDate('2026-13-01')).toBeNull();
    expect(parseDate('2026-00-10')).toBeNull();
    expect(parseDate('2026-04-31')).toBeNull();
    expect(parseDate('2026/12/26')).toBeNull();
    expect(parseDate('')).toBeNull();
  });
});

describe('calcAge', () => {
  it('誕生日当日に満年齢になり、次の誕生日は当日で0日後', () => {
    expect(calcAge('2000-01-01', '2026-01-01')).toEqual({
      years: 26,
      months: 0,
      days: 0,
      totalDays: 9497,
      totalWeeks: 1356,
      totalMonths: 312,
      nextBirthday: '2026-01-01',
      daysUntilNextBirthday: 0,
      nextMilestoneDays: 10000,
      daysUntilNextMilestone: 503,
      sixtiethBirthday: '2060-01-01',
      daysUntilSixtiethBirthday: 12418,
      hundredthBirthday: '2100-01-01',
      daysUntilHundredthBirthday: 27028,
    });
  });

  it('誕生日前は前年の年齢で、月・日を数える', () => {
    const result = calcAge('2000-06-15', '2026-12-26');
    expect(result?.years).toBe(26);
    expect(result?.months).toBe(6);
    expect(result?.days).toBe(11);
    expect(result?.totalMonths).toBe(318);
    expect(result?.nextBirthday).toBe('2027-06-15');
    expect(result?.daysUntilNextBirthday).toBe(171);
  });

  it('生まれた当日は0歳0か月0日・経過0日', () => {
    const result = calcAge('2026-12-26', '2026-12-26');
    expect(result).toMatchObject({
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      totalWeeks: 0,
      totalMonths: 0,
    });
  });

  it('うるう日生まれは平年の3月1日に歳を取る', () => {
    expect(calcAge('2000-02-29', '2023-02-28')).toMatchObject({
      years: 22,
      nextBirthday: '2023-03-01',
      daysUntilNextBirthday: 1,
    });
    expect(calcAge('2000-02-29', '2023-03-01')).toMatchObject({
      years: 23,
      months: 0,
      days: 0,
      nextBirthday: '2023-03-01',
      daysUntilNextBirthday: 0,
    });
    expect(calcAge('2000-02-29', '2024-02-29')).toMatchObject({ years: 24, months: 0, days: 0 });
  });

  it('月末生まれの月数計算は月末に丸める', () => {
    expect(calcAge('2026-01-31', '2026-02-28')).toMatchObject({
      years: 0,
      months: 1,
      days: 0,
    });
    expect(calcAge('2026-01-31', '2026-03-30')).toMatchObject({
      years: 0,
      months: 1,
      days: 30,
    });
  });

  it('不正な日付・基準日が生年月日より前なら null', () => {
    expect(calcAge('2023-02-29', '2026-01-01')).toBeNull();
    expect(calcAge('2000-01-01', 'not-a-date')).toBeNull();
    expect(calcAge('2000-01-02', '2000-01-01')).toBeNull();
    expect(calcAge('', '2026-01-01')).toBeNull();
  });
});

describe('formatNumber / formatResultText', () => {
  it('表示形式に整える', () => {
    expect(formatNumber(9497)).toBe('9,497');
    expect(formatNumber(0)).toBe('0');
    expect(
      formatResultText([
        { label: '年齢', value: '26歳0か月0日' },
        { label: '経過日数', value: '9,497日' },
      ]),
    ).toBe('年齢: 26歳0か月0日\n経過日数: 9,497日');
    expect(formatResultText([])).toBe('');
  });
});

describe('birthWeekday', () => {
  it('生年月日の曜日を日本語で返す', () => {
    expect(birthWeekday('2000-01-01')).toBe('土曜日');
    expect(birthWeekday('2026-12-28')).toBe('月曜日');
    expect(birthWeekday('2024-02-29')).toBe('木曜日');
    expect(birthWeekday('0050-01-01')).toBe('土曜日');
  });
  it('不正な日付は null', () => {
    expect(birthWeekday('2023-02-29')).toBeNull();
    expect(birthWeekday('')).toBeNull();
  });
});

describe('weekdayOf', () => {
  it('日付の曜日を日本語で返す（次の誕生日の曜日表示に使う）', () => {
    expect(weekdayOf('2027-01-01')).toBe('金曜日');
    expect(weekdayOf('2027-06-15')).toBe('火曜日');
    // うるう日生まれの平年の誕生日（3月1日）の曜日
    expect(weekdayOf(calcAge('2000-02-29', '2023-02-28')?.nextBirthday ?? '')).toBe('水曜日');
  });
  it('不正な日付は null', () => {
    expect(weekdayOf('2023-02-29')).toBeNull();
    expect(weekdayOf('')).toBeNull();
  });
});

describe('chineseZodiac', () => {
  it('生年から干支を返す', () => {
    expect(chineseZodiac('2000-06-15')).toBe('辰年');
    expect(chineseZodiac('2024-01-01')).toBe('辰年');
    expect(chineseZodiac('2026-12-28')).toBe('午年');
    expect(chineseZodiac('1996-02-29')).toBe('子年');
  });
  it('不正な日付は null', () => {
    expect(chineseZodiac('2023-02-29')).toBeNull();
    expect(chineseZodiac('')).toBeNull();
  });
});

describe('zodiacSign', () => {
  it('生月日から12星座を返す', () => {
    expect(zodiacSign('2000-01-01')).toBe('山羊座');
    expect(zodiacSign('2000-02-01')).toBe('水瓶座');
    expect(zodiacSign('2000-02-29')).toBe('魚座');
    expect(zodiacSign('2000-04-01')).toBe('牡羊座');
    expect(zodiacSign('2000-05-01')).toBe('牡牛座');
    expect(zodiacSign('2000-06-15')).toBe('双子座');
    expect(zodiacSign('2000-07-01')).toBe('蟹座');
    expect(zodiacSign('2000-08-01')).toBe('獅子座');
    expect(zodiacSign('2000-09-01')).toBe('乙女座');
    expect(zodiacSign('2000-10-01')).toBe('天秤座');
    expect(zodiacSign('2000-11-01')).toBe('蠍座');
    expect(zodiacSign('2000-12-01')).toBe('射手座');
  });
  it('境界日で星座が切り替わる', () => {
    expect(zodiacSign('2000-01-19')).toBe('山羊座');
    expect(zodiacSign('2000-01-20')).toBe('水瓶座');
    expect(zodiacSign('2000-03-20')).toBe('魚座');
    expect(zodiacSign('2000-03-21')).toBe('牡羊座');
    expect(zodiacSign('2000-12-21')).toBe('射手座');
    expect(zodiacSign('2000-12-22')).toBe('山羊座');
  });
  it('不正な日付は null', () => {
    expect(zodiacSign('2023-02-29')).toBeNull();
    expect(zodiacSign('')).toBeNull();
  });
});

describe('tenThousandDaysDate', () => {
  it('経過日数が10,000日になる日付を返す', () => {
    expect(tenThousandDaysDate('2000-01-01')).toBe('2027-05-19');
    expect(tenThousandDaysDate('2000-06-15')).toBe('2027-11-01');
    expect(tenThousandDaysDate('0050-01-01')).toBe('0077-05-19');
  });
  it('うるう日生まれでも暦日加算が正しい', () => {
    expect(tenThousandDaysDate('2000-02-29')).toBe('2027-07-17');
  });
  it('不正な日付は null', () => {
    expect(tenThousandDaysDate('2023-02-29')).toBeNull();
    expect(tenThousandDaysDate('')).toBeNull();
  });
});

describe('次の節目（1000日単位）', () => {
  it('経過日数から次の1,000日単位の節目までの日数を返す', () => {
    const result = calcAge('2000-06-15', '2026-12-26');
    expect(result?.totalDays).toBe(9690);
    expect(result?.nextMilestoneDays).toBe(10000);
    expect(result?.daysUntilNextMilestone).toBe(310);
  });

  it('節目当日はその節目まであと0日', () => {
    // 2000-01-01 の1,000日後は2002-09-27
    const result = calcAge('2000-01-01', '2002-09-27');
    expect(result?.totalDays).toBe(1000);
    expect(result?.nextMilestoneDays).toBe(1000);
    expect(result?.daysUntilNextMilestone).toBe(0);
  });

  it('節目の翌日は次の節目まで999日、生まれた当日は生後1,000日目まで1,000日', () => {
    expect(calcAge('2000-01-01', '2002-09-28')?.nextMilestoneDays).toBe(2000);
    expect(calcAge('2000-01-01', '2002-09-28')?.daysUntilNextMilestone).toBe(999);
    const born = calcAge('2026-12-26', '2026-12-26');
    expect(born?.nextMilestoneDays).toBe(1000);
    expect(born?.daysUntilNextMilestone).toBe(1000);
  });
});

describe('還暦までの日数', () => {
  it('60歳の誕生日と基準日からの日数を返す', () => {
    const result = calcAge('2000-06-15', '2026-12-26');
    expect(result?.sixtiethBirthday).toBe('2060-06-15');
    expect(result?.daysUntilSixtiethBirthday).toBe(12225);
  });

  it('還暦当日は0日、還暦後は負の日数になる', () => {
    expect(calcAge('1966-12-29', '2026-12-29')?.daysUntilSixtiethBirthday).toBe(0);
    expect(calcAge('1966-12-28', '2026-12-29')?.daysUntilSixtiethBirthday).toBe(-1);
  });

  it('うるう日生まれで60年後が平年なら3月1日を還暦とする', () => {
    // 2040-02-29生まれは60年後の2100年が平年（100で割り切れ400で割り切れない）のため3月1日
    expect(calcAge('2040-02-29', '2040-03-01')?.sixtiethBirthday).toBe('2100-03-01');
    expect(calcAge('2000-02-29', '2026-01-01')?.sixtiethBirthday).toBe('2060-02-29');
  });
});

describe('100歳までの日数', () => {
  it('100歳の誕生日と基準日からの日数を返す', () => {
    const result = calcAge('2000-06-15', '2026-12-26');
    expect(result?.hundredthBirthday).toBe('2100-06-15');
    expect(result?.daysUntilHundredthBirthday).toBe(26834);
  });

  it('100歳当日は0日、100歳後は負の日数になる', () => {
    expect(calcAge('1926-12-29', '2026-12-29')?.daysUntilHundredthBirthday).toBe(0);
    expect(calcAge('1926-12-28', '2026-12-29')?.daysUntilHundredthBirthday).toBe(-1);
  });

  it('うるう日生まれで100年後が平年なら3月1日を100歳の誕生日とする', () => {
    // 2000-02-29生まれは100年後の2100年が平年のため3月1日
    expect(calcAge('2000-02-29', '2026-01-01')?.hundredthBirthday).toBe('2100-03-01');
    expect(calcAge('2024-02-29', '2026-01-01')?.hundredthBirthday).toBe('2124-02-29');
  });
});
