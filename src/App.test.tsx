import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { INPUTS_KEY } from './domain/storage';
import { toDateString } from './domain/types';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('保存済みの入力で年齢・経過日数・次の誕生日を表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '2000-06-15', targetDate: '2026-12-26' },
      }),
    );
    render(<App />);
    expect(screen.getByRole('heading', { name: '年齢・日数計算ツール' })).toBeInTheDocument();
    const result = screen.getByLabelText('年齢計算の結果');
    expect(result).toHaveTextContent('26歳6か月11日');
    expect(result).toHaveTextContent('総月数');
    expect(result).toHaveTextContent('318か月');
    expect(result).toHaveTextContent('生後10,000日目');
    expect(result).toHaveTextContent('2027-11-01');
    expect(result).toHaveTextContent('2027-06-15');
    expect(result).toHaveTextContent('あと171日');
    expect(result).toHaveTextContent('次の節目');
    expect(result).toHaveTextContent('あと310日');
    expect(result).toHaveTextContent('次の誕生日の曜日');
    expect(result).toHaveTextContent('火曜日');
    expect(result).toHaveTextContent('生年月日の曜日');
    expect(result).toHaveTextContent('木曜日');
    expect(result).toHaveTextContent('干支');
    expect(result).toHaveTextContent('辰年');
    expect(result).toHaveTextContent('星座');
    expect(result).toHaveTextContent('双子座');
    expect(result).toHaveTextContent('還暦（60歳の誕生日）');
    expect(result).toHaveTextContent('2060-06-15');
    expect(result).toHaveTextContent('還暦まで');
    expect(result).toHaveTextContent('あと12,225日');
    expect(result).toHaveTextContent('100歳の誕生日');
    expect(result).toHaveTextContent('2100-06-15');
    expect(result).toHaveTextContent('100歳まで');
    expect(result).toHaveTextContent('あと26,834日');
  });

  it('還暦当日と還暦後は表示が切り替わる', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '1966-12-29', targetDate: '2026-12-29' },
      }),
    );
    const first = render(<App />);
    expect(screen.getByLabelText('年齢計算の結果')).toHaveTextContent('本日');
    first.unmount();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '1966-12-28', targetDate: '2026-12-29' },
      }),
    );
    render(<App />);
    expect(screen.getByLabelText('年齢計算の結果')).toHaveTextContent('1日前に到達');
  });

  it('入力を変えると結果が更新され、入力が保存される', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '2000-01-01', targetDate: '2026-01-01' },
      }),
    );
    render(<App />);
    expect(screen.getByLabelText('年齢計算の結果')).toHaveTextContent('26歳0か月0日');
    const target = screen.getByLabelText('基準日');
    await user.clear(target);
    await user.type(target, '2027-01-01');
    expect(screen.getByLabelText('年齢計算の結果')).toHaveTextContent('27歳0か月0日');
    const saved = JSON.parse(localStorage.getItem(INPUTS_KEY) ?? '{}') as {
      inputs: { targetDate: string };
    };
    expect(saved.inputs.targetDate).toBe('2027-01-01');
  });

  it('基準日が生年月日より前ならエラーと — を表示する', () => {
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '2026-01-02', targetDate: '2026-01-01' },
      }),
    );
    render(<App />);
    expect(screen.getByRole('alert')).toHaveTextContent('基準日が生年月日より前です');
    expect(screen.getByLabelText('年齢計算の結果')).toHaveTextContent('—');
  });

  it('基準日を今日にするボタンと初期値に戻すボタンが働く', async () => {
    const user = userEvent.setup();
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '1990-05-05', targetDate: '2020-01-01' },
      }),
    );
    render(<App />);
    await user.click(screen.getByRole('button', { name: '基準日を今日にする' }));
    expect(screen.getByLabelText('基準日')).toHaveValue(toDateString(new Date()));
    await user.click(screen.getByRole('button', { name: '初期値に戻す' }));
    expect(screen.getByLabelText('生年月日')).toHaveValue('2000-01-01');
    expect(screen.getByLabelText('基準日')).toHaveValue(toDateString(new Date()));
  });

  it('結果をコピーすると全行がクリップボードへ入り成功表示になる', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    localStorage.setItem(
      INPUTS_KEY,
      JSON.stringify({
        version: 1,
        inputs: { birthDate: '2000-01-01', targetDate: '2026-01-01' },
      }),
    );
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'コピーボタン: 年齢計算' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('年齢: 26歳0か月0日'));
    expect(writeText.mock.calls[0][0]).toContain('経過日数: 9,497日');
    expect(await screen.findByText('コピーしました')).toBeInTheDocument();
  });

  it('クリップボードが使えない場合は失敗表示になる', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'コピーボタン: 年齢計算' }));
    expect(await screen.findByText('コピーできませんでした')).toBeInTheDocument();
  });

  it('clipboard自体がない環境では失敗表示になる', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
    render(<App />);
    await user.click(screen.getByRole('button', { name: 'コピーボタン: 年齢計算' }));
    expect(await screen.findByText('コピーできませんでした')).toBeInTheDocument();
  });
});
