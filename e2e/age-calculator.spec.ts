import { expect, test } from '@playwright/test';

test('タイトルと年齢計算の結果が表示される', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: '年齢・日数計算ツール' })).toBeVisible();
  await page.getByLabel('生年月日').fill('2000-01-01');
  await page.getByLabel('基準日').fill('2026-01-01');
  await expect(page.getByLabel('年齢計算の結果')).toContainText('26歳0か月0日');
  await expect(page.getByLabel('年齢計算の結果')).toContainText('9,497日');
});

test('入力が再読み込みしても残る', async ({ page }) => {
  await page.goto('./');
  await page.getByLabel('生年月日').fill('1990-05-05');
  await page.reload();
  await expect(page.getByLabel('生年月日')).toHaveValue('1990-05-05');
});
