import { describe, expect, test } from 'bun:test';

import de from './de.json';
import en from './en.json';
import { detectLanguage, initI18n, initialLanguage, rememberLanguage } from './index.ts';

function keys(object: object, prefix = ''): string[] {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? keys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

describe('dashboard translations', () => {
  test('en and de have exactly the same keys', () => {
    expect(keys(de).toSorted()).toEqual(keys(en).toSorted());
  });

  test('no translation is empty', () => {
    for (const messages of [en, de]) {
      expect(JSON.stringify(messages)).not.toContain('""');
    }
  });

  test('German browsers get German, everything else English', () => {
    expect(detectLanguage(['de-AT', 'en'])).toBe('de');
    expect(detectLanguage(['fr', 'de'])).toBe('de');
    expect(detectLanguage(['en-GB'])).toBe('en');
    expect(detectLanguage([])).toBe('en');
  });
});

test('an explicit language choice survives page navigation and invalid values fall back', () => {
  window.localStorage.clear();
  expect(initialLanguage(['de-DE'])).toBe('de');
  rememberLanguage('en');
  expect(initialLanguage(['de-DE'])).toBe('en');
  rememberLanguage('de');
  expect(initialLanguage(['en-US'])).toBe('de');
  window.localStorage.setItem('backbricks.language', 'invalid');
  expect(initialLanguage(['en-US'])).toBe('en');
  window.localStorage.clear();
});

test.each([
  {
    language: 'en',
    one: ['1 entry · 1 unread', '1 entry, 1 unread, 0 in the spam folder.', '1 team member'],
    many: ['2 entries · 1 unread', '2 entries, 1 unread, 0 in the spam folder.', '2 team members'],
  },
  {
    language: 'de',
    one: ['1 Eintrag · 1 ungelesen', '1 Eintrag, 1 ungelesen, 0 im Spam-Ordner.', '1 Teammitglied'],
    many: [
      '2 Einträge · 1 ungelesen',
      '2 Einträge, 1 ungelesen, 0 im Spam-Ordner.',
      '2 Teammitglieder',
    ],
  },
] as const)('$language counts use singular and plural forms', async ({ language, one, many }) => {
  const { t } = await initI18n(language);
  const labels = (count: number) => [
    t('forms.counts', { count, unread: 1 }),
    t('forms.entries.summary', { count, unread: 1, spam: 0 }),
    t('members.total', { count }),
  ];
  expect(labels(1)).toEqual([...one]);
  expect(labels(2)).toEqual([...many]);
});
