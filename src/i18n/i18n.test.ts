import { i18n, initI18n, isRtlLanguage, LANGUAGES, resources } from './index';

type Tree = { [key: string]: string | Tree };

function flatten(node: Tree, prefix = ''): Record<string, string> {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string') flat[prefix + key] = value;
    else Object.assign(flat, flatten(value, `${prefix}${key}.`));
  }
  return flat;
}

const PLURAL = /_(zero|one|two|few|many|other)$/;
const FORMS: Record<string, string[]> = {
  ur: ['one', 'other'],
  ar: ['zero', 'one', 'two', 'few', 'many', 'other'],
};
const placeholders = (text: string) =>
  new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]));

describe('translations (non-functional: languages)', () => {
  beforeAll(async () => {
    await initI18n('en');
  });
  afterAll(async () => {
    await i18n.changeLanguage('en');
  });

  it('loads English strings from the common namespace', () => {
    expect(i18n.t('common:tabs.home')).toBe('Home');
  });

  it('flags missing keys instead of showing them silently', () => {
    expect(i18n.exists('common:does.not.exist')).toBe(false);
  });

  it('knows which languages are right-to-left', () => {
    expect(isRtlLanguage('ur')).toBe(true);
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('en')).toBe(false);
  });

  it('has Urdu and Arabic beside English', () => {
    expect([...LANGUAGES]).toEqual(['en', 'ur', 'ar']);
  });

  it.each(['ur', 'ar'] as const)(
    'has every English string in %s, in every plural form',
    (language) => {
      for (const namespace of Object.keys(resources.en) as (keyof typeof resources.en)[]) {
        const english = flatten(resources.en[namespace] as unknown as Tree);
        const translated = flatten(resources[language][namespace] as unknown as Tree);
        const wanted = new Set<string>();
        for (const key of Object.keys(english)) {
          if (!PLURAL.test(key)) wanted.add(key);
          else for (const form of FORMS[language]) wanted.add(key.replace(PLURAL, `_${form}`));
        }
        expect(Object.keys(translated).sort()).toEqual([...wanted].sort());
        for (const text of Object.values(translated)) expect(text.trim()).not.toBe('');
      }
    },
  );

  it.each(['ur', 'ar'] as const)('keeps the placeholders of every string in %s', (language) => {
    for (const namespace of Object.keys(resources.en) as (keyof typeof resources.en)[]) {
      const english = flatten(resources.en[namespace] as unknown as Tree);
      const translated = flatten(resources[language][namespace] as unknown as Tree);
      for (const [key, text] of Object.entries(translated)) {
        const plural = PLURAL.test(key);
        const sources = Object.keys(english).filter((source) =>
          plural ? source.replace(PLURAL, '') === key.replace(PLURAL, '') : source === key,
        );
        const allowed = new Set(sources.flatMap((source) => [...placeholders(english[source])]));
        const used = placeholders(text);
        for (const name of used) expect([key, allowed.has(name)]).toEqual([key, true]);
        // A plural form may spell the number out and leave {{count}} unused.
        for (const name of allowed) {
          if (plural && name === 'count') continue;
          expect([key, used.has(name)]).toEqual([key, true]);
        }
      }
    }
  });

  it('shows Urdu and Arabic when the phone is set to them, and English for any other language', async () => {
    await i18n.changeLanguage('ur');
    expect(i18n.t('common:tabs.home')).toBe('ہوم');
    expect(i18n.t('visits:ago.day', { count: 3 })).toBe('3 دن پہلے');
    await i18n.changeLanguage('ar');
    expect(i18n.t('common:tabs.settings')).toBe('الإعدادات');
    expect(i18n.t('save:saveTo', { name: 'Sara' })).toBe('حفظ لـ Sara');
    await i18n.changeLanguage('fr');
    expect(i18n.t('common:tabs.home')).toBe('Home');
  });
});
