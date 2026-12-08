export const isEnglish = () => document.documentElement.lang === 'en';
export const translate = (zh: string, en: string) => isEnglish() ? en : zh;
