export const formatCurrency = (amount: number, locale: string): string => {
  const localeMap: { [key: string]: string } = {
    en: 'en-US',
    ko: 'ko-KR',
    ja: 'ja-JP'
  };

  const currencyMap: { [key: string]: string } = {
    en: 'USD',
    ko: 'KRW',
    ja: 'JPY'
  };

  const formatter = new Intl.NumberFormat(localeMap[locale] || 'en-US', {
    style: 'currency',
    currency: currencyMap[locale] || 'USD',
    minimumFractionDigits: locale === 'ja' || locale === 'ko' ? 0 : 2
  });

  return formatter.format(amount);
};

export const formatNumber = (num: number, locale: string): string => {
  const localeMap: { [key: string]: string } = {
    en: 'en-US',
    ko: 'ko-KR',
    ja: 'ja-JP'
  };

  return new Intl.NumberFormat(localeMap[locale] || 'en-US').format(num);
};

export const formatDate = (date: Date, locale: string, format: 'short' | 'long' = 'short'): string => {
  const localeMap: { [key: string]: string } = {
    en: 'en-US',
    ko: 'ko-KR',
    ja: 'ja-JP'
  };

  const options: Intl.DateTimeFormatOptions = format === 'short' 
    ? { year: 'numeric', month: 'short', day: 'numeric' }
    : { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };

  return new Intl.DateTimeFormat(localeMap[locale] || 'en-US', options).format(date);
};

export const formatPercentage = (value: number, locale: string): string => {
  const localeMap: { [key: string]: string } = {
    en: 'en-US',
    ko: 'ko-KR',
    ja: 'ja-JP'
  };

  return new Intl.NumberFormat(localeMap[locale] || 'en-US', {
    style: 'percent',
    minimumFractionDigits: 1,
    maximumFractionDigits: 2
  }).format(value / 100);
};

export const getHonorific = (name: string, locale: string): string => {
  switch(locale) {
    case 'ko':
      return `${name}님`;
    case 'ja':
      return `${name}さん`;
    default:
      return name;
  }
};

export const getCulturalGreeting = (locale: string, timeOfDay: 'morning' | 'afternoon' | 'evening'): string => {
  const greetings: { [key: string]: { [key: string]: string } } = {
    en: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening'
    },
    ko: {
      morning: '좋은 아침입니다',
      afternoon: '안녕하세요',
      evening: '좋은 저녁입니다'
    },
    ja: {
      morning: 'おはようございます',
      afternoon: 'こんにちは',
      evening: 'こんばんは'
    }
  };

  return greetings[locale]?.[timeOfDay] || greetings['en'][timeOfDay];
};