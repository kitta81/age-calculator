/**
 * 年齢・経過日数の純粋な計算（spec.md「計算の仕様」参照）。
 * 日付は UTC の暦日として扱い、タイムゾーンによるずれを避ける。
 * うるう日（2月29日）生まれは、平年は3月1日を誕生日とする。
 */

export interface AgeResult {
  /** 満年齢（年） */
  years: number;
  /** 満年齢に加える月数（0〜11） */
  months: number;
  /** 満年齢・月数に加える日数 */
  days: number;
  /** 生まれた日から基準日までの経過日数（当日は0） */
  totalDays: number;
  /** 経過週数（totalDays を7で割った切り捨て） */
  totalWeeks: number;
  /** 総月数（満年齢の年×12＋月） */
  totalMonths: number;
  /** 次の誕生日（YYYY-MM-DD）。基準日が誕生日ならその日 */
  nextBirthday: string;
  /** 次の誕生日までの日数（誕生日当日は0） */
  daysUntilNextBirthday: number;
  /**
   * 次の節目となる経過日数（1,000日単位）。
   * 基準日が節目当日（経過日数が正の1,000の倍数）ならその値。
   * 生まれた当日（経過0日）は節目とせず1,000。
   */
  nextMilestoneDays: number;
  /** 次の節目までの日数（節目当日は0） */
  daysUntilNextMilestone: number;
  /** 還暦（60歳の誕生日、YYYY-MM-DD）。うるう日生まれで平年なら3月1日 */
  sixtiethBirthday: string;
  /** 還暦までの日数（当日は0、還暦後は負） */
  daysUntilSixtiethBirthday: number;
  /** 100歳の誕生日（YYYY-MM-DD）。うるう日生まれで平年なら3月1日 */
  hundredthBirthday: string;
  /** 100歳までの日数（当日は0、100歳後は負） */
  daysUntilHundredthBirthday: number;
}

interface Ymd {
  y: number;
  m: number;
  d: number;
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isLeapYear(y: number): boolean {
  return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
}

function daysInMonth(y: number, m: number): number {
  return [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}

/** YYYY-MM-DD を実在する日付として解析する。不正なら null。 */
export function parseDate(value: string): Ymd | null {
  const match = DATE_PATTERN.exec(value.trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > daysInMonth(y, m)) return null;
  return { y, m, d };
}

function toUtcMs(date: Ymd): number {
  return Date.UTC(date.y, date.m - 1, date.d);
}

function diffDays(from: Ymd, to: Ymd): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / 86_400_000);
}

function formatYmd(date: Ymd): string {
  const m = String(date.m).padStart(2, '0');
  const d = String(date.d).padStart(2, '0');
  return `${date.y}-${m}-${d}`;
}

/** 指定した年の誕生日。うるう日生まれの平年は3月1日。 */
function birthdayInYear(birth: Ymd, year: number): Ymd {
  if (birth.m === 2 && birth.d === 29 && !isLeapYear(year)) return { y: year, m: 3, d: 1 };
  return { y: year, m: birth.m, d: birth.d };
}

/** 月を加え、月末を超える場合はその月の末日に丸める。 */
function addMonthsClamped(date: Ymd, months: number): Ymd {
  const total = date.m - 1 + months;
  const y = date.y + Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(date.d, daysInMonth(y, m)) };
}

/**
 * 生年月日と基準日から年齢・経過日数・次の誕生日を計算する。
 * 日付が不正、または基準日が生年月日より前なら null。
 */
export function calcAge(birthDate: string, targetDate: string): AgeResult | null {
  const birth = parseDate(birthDate);
  const target = parseDate(targetDate);
  if (!birth || !target) return null;
  const totalDays = diffDays(birth, target);
  if (totalDays < 0) return null;

  const thisYearBirthday = birthdayInYear(birth, target.y);
  const years =
    diffDays(thisYearBirthday, target) >= 0 ? target.y - birth.y : target.y - birth.y - 1;
  const lastBirthday = birthdayInYear(birth, birth.y + years);

  let months = (target.y - lastBirthday.y) * 12 + (target.m - lastBirthday.m);
  let anchor = addMonthsClamped(lastBirthday, months);
  if (diffDays(anchor, target) < 0) {
    months -= 1;
    anchor = addMonthsClamped(lastBirthday, months);
  }
  const days = diffDays(anchor, target);

  const sixtiethBirthdayDate = birthdayInYear(birth, birth.y + 60);
  const hundredthBirthdayDate = birthdayInYear(birth, birth.y + 100);
  const nextBirthdayDate =
    diffDays(target, thisYearBirthday) >= 0
      ? thisYearBirthday
      : birthdayInYear(birth, target.y + 1);

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    totalMonths: years * 12 + months,
    nextBirthday: formatYmd(nextBirthdayDate),
    daysUntilNextBirthday: diffDays(target, nextBirthdayDate),
    nextMilestoneDays:
      totalDays > 0 && totalDays % 1000 === 0
        ? totalDays
        : (Math.floor(totalDays / 1000) + 1) * 1000,
    daysUntilNextMilestone:
      totalDays > 0 && totalDays % 1000 === 0
        ? 0
        : (Math.floor(totalDays / 1000) + 1) * 1000 - totalDays,
    sixtiethBirthday: formatYmd(sixtiethBirthdayDate),
    daysUntilSixtiethBirthday: diffDays(target, sixtiethBirthdayDate),
    hundredthBirthday: formatYmd(hundredthBirthdayDate),
    daysUntilHundredthBirthday: diffDays(target, hundredthBirthdayDate),
  };
}

/**
 * 生後10,000日目の日付（YYYY-MM-DD）。不正な日付なら null。
 * 生まれた当日を経過0日とする定義に合わせ、生年月日に10,000日を加える。
 */
export function tenThousandDaysDate(birthDate: string): string | null {
  const birth = parseDate(birthDate);
  if (!birth) return null;
  const base = new Date(0);
  base.setUTCFullYear(birth.y, birth.m - 1, birth.d);
  base.setUTCHours(0, 0, 0, 0);
  const date = new Date(base.getTime() + 10_000 * 86_400_000);
  const y = String(date.getUTCFullYear()).padStart(4, '0');
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const WEEKDAYS = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];

/** 日付の曜日（日本語）。不正な日付なら null。UTC 暦日で判定する。 */
export function weekdayOf(dateString: string): string | null {
  const parsed = parseDate(dateString);
  if (!parsed) return null;
  const date = new Date(0);
  date.setUTCFullYear(parsed.y, parsed.m - 1, parsed.d);
  date.setUTCHours(0, 0, 0, 0);
  return WEEKDAYS[date.getUTCDay()];
}

/** 生年月日の曜日（日本語）。不正な日付なら null。 */
export function birthWeekday(birthDate: string): string | null {
  return weekdayOf(birthDate);
}

// 各星座の開始日（月, 日, 名前）。山羊座は12月22日から翌年1月19日まで。
const ZODIAC_SIGNS: [number, number, string][] = [
  [1, 20, '水瓶座'],
  [2, 19, '魚座'],
  [3, 21, '牡羊座'],
  [4, 20, '牡牛座'],
  [5, 21, '双子座'],
  [6, 22, '蟹座'],
  [7, 23, '獅子座'],
  [8, 23, '乙女座'],
  [9, 23, '天秤座'],
  [10, 24, '蠍座'],
  [11, 23, '射手座'],
  [12, 22, '山羊座'],
];

/** 生月日から星座（12星座）を返す。不正な日付なら null。境界日は一般的な日付を使う。 */
export function zodiacSign(birthDate: string): string | null {
  const birth = parseDate(birthDate);
  if (!birth) return null;
  let sign = '山羊座';
  for (const [month, day, name] of ZODIAC_SIGNS) {
    if (birth.m > month || (birth.m === month && birth.d >= day)) sign = name;
  }
  return sign;
}

const ZODIAC = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/**
 * 生年の干支（例: 辰年）。不正な日付なら null。
 * 年単位の判定で、立春・旧正月の境界は扱わない（spec.md 参照）。
 * 基準: 2024年が辰年。子年は西暦を12で割った余りが4の年。
 */
export function chineseZodiac(birthDate: string): string | null {
  const birth = parseDate(birthDate);
  if (!birth) return null;
  const index = (birth.y + 8) % 12;
  return `${ZODIAC[index]}年`;
}

/** 数値を3桁区切りにする。 */
export function formatNumber(value: number): string {
  return value.toLocaleString('ja-JP');
}

/** 結果行をコピー用の「ラベル: 値」複数行テキストにする。 */
export function formatResultText(rows: { label: string; value: string }[]): string {
  return rows.map((row) => `${row.label}: ${row.value}`).join('\n');
}
