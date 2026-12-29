import {
  Button,
  Card,
  Container,
  Group,
  MantineProvider,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useEffect, useState } from 'react';
import { ResultCard } from './components/ResultCard';
import {
  birthWeekday,
  calcAge,
  chineseZodiac,
  formatNumber,
  tenThousandDaysDate,
  weekdayOf,
  zodiacSign,
} from './domain/logic';
import { loadInputs, saveInputs } from './domain/storage';
import { defaultInputs, toDateString, type CalcInputs } from './domain/types';

function formatDaysUntilBirthday(days: number): string {
  if (days > 0) return `あと${formatNumber(days)}日`;
  if (days === 0) return '本日';
  return `${formatNumber(-days)}日前に到達`;
}

export default function App() {
  const [inputs, setInputs] = useState<CalcInputs>(() => loadInputs());

  useEffect(() => {
    saveInputs(inputs);
  }, [inputs]);

  function update(key: keyof CalcInputs) {
    return (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.currentTarget.value;
      setInputs((prev) => ({ ...prev, [key]: value }));
    };
  }

  const result = calcAge(inputs.birthDate, inputs.targetDate);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Container size="sm" py="xl">
        <Stack gap="lg">
          <div>
            <Title order={1}>年齢・日数計算ツール</Title>
            <Text c="dimmed">
              生年月日と基準日を入力すると、年齢と生まれてからの経過日数、次の誕生日までの日数を即計算します。入力はブラウザの
              localStorage に保存され、再訪時に復元されます。
            </Text>
          </div>

          <Card withBorder padding="lg">
            <Stack gap="md">
              <Title order={2} size="h4">
                生年月日と基準日
              </Title>
              <Group grow>
                <TextInput
                  type="date"
                  label="生年月日"
                  aria-label="生年月日"
                  value={inputs.birthDate}
                  onChange={update('birthDate')}
                />
                <TextInput
                  type="date"
                  label="基準日"
                  aria-label="基準日"
                  value={inputs.targetDate}
                  onChange={update('targetDate')}
                />
              </Group>
              <Group>
                <Button
                  variant="default"
                  onClick={() =>
                    setInputs((prev) => ({ ...prev, targetDate: toDateString(new Date()) }))
                  }
                >
                  基準日を今日にする
                </Button>
              </Group>
              {result === null && (
                <Text c="red" size="sm" role="alert">
                  日付が不正か、基準日が生年月日より前です。正しい日付を入力してください。
                </Text>
              )}
              <ResultCard
                copyable
                label="年齢計算の結果"
                rows={[
                  {
                    label: '年齢',
                    value: result ? `${result.years}歳${result.months}か月${result.days}日` : '—',
                    emphasized: true,
                  },
                  {
                    label: '経過日数',
                    value: result ? `${formatNumber(result.totalDays)}日` : '—',
                    emphasized: true,
                  },
                  {
                    label: '経過週数',
                    value: result ? `${formatNumber(result.totalWeeks)}週` : '—',
                  },
                  {
                    label: '総月数',
                    value: result ? `${formatNumber(result.totalMonths)}か月` : '—',
                  },
                  {
                    label: '次の誕生日',
                    value: result ? result.nextBirthday : '—',
                  },
                  {
                    label: '次の誕生日の曜日',
                    value: result ? (weekdayOf(result.nextBirthday) ?? '—') : '—',
                  },
                  {
                    label: '生年月日の曜日',
                    value: result ? (birthWeekday(inputs.birthDate) ?? '—') : '—',
                  },
                  {
                    label: '干支',
                    value: result ? (chineseZodiac(inputs.birthDate) ?? '—') : '—',
                  },
                  {
                    label: '星座',
                    value: result ? (zodiacSign(inputs.birthDate) ?? '—') : '—',
                  },
                  {
                    label: '生後10,000日目',
                    value: result ? (tenThousandDaysDate(inputs.birthDate) ?? '—') : '—',
                  },
                  {
                    label: '次の節目',
                    value: result ? `生後${formatNumber(result.nextMilestoneDays)}日目` : '—',
                  },
                  {
                    label: '次の節目まで',
                    value: result ? `あと${formatNumber(result.daysUntilNextMilestone)}日` : '—',
                  },
                  {
                    label: '次の誕生日まで',
                    value: result ? `あと${formatNumber(result.daysUntilNextBirthday)}日` : '—',
                  },
                  {
                    label: '還暦（60歳の誕生日）',
                    value: result ? result.sixtiethBirthday : '—',
                  },
                  {
                    label: '還暦まで',
                    value: result ? formatDaysUntilBirthday(result.daysUntilSixtiethBirthday) : '—',
                  },
                  {
                    label: '100歳の誕生日',
                    value: result ? result.hundredthBirthday : '—',
                  },
                  {
                    label: '100歳まで',
                    value: result
                      ? formatDaysUntilBirthday(result.daysUntilHundredthBirthday)
                      : '—',
                  },
                ]}
              />
              <Text c="dimmed" size="sm">
                年齢は満年齢です。うるう日（2月29日）生まれは、平年は3月1日を誕生日として計算します。
              </Text>
            </Stack>
          </Card>

          <Button variant="default" onClick={() => setInputs(defaultInputs())}>
            初期値に戻す
          </Button>
        </Stack>
      </Container>
    </MantineProvider>
  );
}
