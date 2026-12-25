/** 計算入力。日付は YYYY-MM-DD 形式の文字列。 */
export interface CalcInputs {
  birthDate: string;
  targetDate: string;
}

export const DEFAULT_BIRTH_DATE = '2000-01-01';

/** ローカル日付を YYYY-MM-DD 形式にする。 */
export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 初期入力（生年月日は固定の初期値、基準日は今日）。 */
export function defaultInputs(today: Date = new Date()): CalcInputs {
  return { birthDate: DEFAULT_BIRTH_DATE, targetDate: toDateString(today) };
}
