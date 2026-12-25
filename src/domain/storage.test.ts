import { beforeEach, describe, expect, it } from 'vitest';
import { INPUTS_KEY, SCHEMA_VERSION, loadInputs, saveInputs } from './storage';
import { DEFAULT_BIRTH_DATE, defaultInputs, toDateString } from './types';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存キーは age-calculator-inputs', () => {
    expect(INPUTS_KEY).toBe('age-calculator-inputs');
  });

  it('未保存なら初期値（生年月日は初期値・基準日は今日）を返す', () => {
    expect(loadInputs()).toEqual(defaultInputs());
    expect(loadInputs().birthDate).toBe(DEFAULT_BIRTH_DATE);
    expect(loadInputs().targetDate).toBe(toDateString(new Date()));
  });

  it('保存した入力を読み戻せる', () => {
    const inputs = { birthDate: '1990-05-05', targetDate: '2026-12-26' };
    saveInputs(inputs);
    expect(loadInputs()).toEqual(inputs);
    expect(JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}')).toEqual({
      version: SCHEMA_VERSION,
      inputs,
    });
  });

  it('壊れたJSON・未知のバージョンは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, '{broken');
    expect(loadInputs()).toEqual(defaultInputs());
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION + 1, inputs: {} }));
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('型・形式の違う項目は初期値として読む', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, inputs: { birthDate: 123, targetDate: 'x' } }),
    );
    expect(loadInputs()).toEqual(defaultInputs());
  });

  it('inputs がオブジェクトでない保存データは初期値として扱う', () => {
    localStorage.setItem(INPUTS_KEY, JSON.stringify({ version: SCHEMA_VERSION, inputs: 'x' }));
    expect(loadInputs()).toEqual(defaultInputs());
  });
});
