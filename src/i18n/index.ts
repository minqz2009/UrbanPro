import chineseMessages from './zh.json';

const messages: Record<string, string> = chineseMessages;
export type Language = 'en' | 'zh';

export const groupOrigin = 'https://urbanprogroup.com.au';
export const chineseHome = '/zh/';
export const chineseHandyman = '/zh/handyman/';

export function pageLanguage(pathname = typeof window === 'undefined' ? '/' : window.location.pathname): Language {
  return /^\/zh(?:\/|$)/.test(pathname) ? 'zh' : 'en';
}

export function translate(value: string, language: Language = pageLanguage()): string {
  return language === 'zh' && Object.hasOwn(messages, value) ? messages[value] : value;
}

export function groupPage(path: string, language: Language): string {
  const home = language === 'zh' ? chineseHome : '/';
  return path === '/' ? home : `${home}#${path}`;
}

export function handymanPage(language: Language = pageLanguage()): string {
  return language === 'zh' ? chineseHandyman : '/handyman/';
}

export function localizeContent<T>(value: T, language: Language): T {
  if (language === 'en') return value;
  if (typeof value === 'string') {
    return (value.startsWith('images/') ? '/' + value : translate(value, language)) as T;
  }
  if (Array.isArray(value)) return value.map(item => localizeContent(item, language)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key,
      ['name', 'id'].includes(key) && item !== 'UrbanPro Handyman' ? item : localizeContent(item, language),
    ])) as T;
  }
  return value;
}
