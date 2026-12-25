import { DEFAULT_BIRTH_DATE, defaultInputs, toDateString, type CalcInputs } from './types';

/**
 * 計算入力を localStorage に保存する（spec.md「保存仕様」参照）。
 * 計算結果は保存しない。
 */
export const INPUTS_KEY = 'age-calculator-inputs';
export const SCHEMA_VERSION = 1;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function normalizeInputs(value: unknown): CalcInputs {
  const fallback = defaultInputs();
  if (typeof value !== 'object' || value === null) return fallback;
  const record = value as Record<string, unknown>;
  return {
    birthDate:
      typeof record.birthDate === 'string' && DATE_PATTERN.test(record.birthDate)
        ? record.birthDate
        : DEFAULT_BIRTH_DATE,
    targetDate:
      typeof record.targetDate === 'string' && DATE_PATTERN.test(record.targetDate)
        ? record.targetDate
        : toDateString(new Date()),
  };
}

export function loadInputs(): CalcInputs {
  try {
    const raw = localStorage.getItem(INPUTS_KEY);
    if (!raw) return defaultInputs();
    const parsed = JSON.parse(raw) as { version?: unknown; inputs?: unknown };
    if (parsed.version !== SCHEMA_VERSION) return defaultInputs();
    return normalizeInputs(parsed.inputs);
  } catch {
    return defaultInputs();
  }
}

export function saveInputs(inputs: CalcInputs): void {
  try {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: normalizeInputs(inputs) }),
    );
  } catch {
    // 保存できなくても計算自体は続けられるよう、例外は握りつぶす
  }
}
