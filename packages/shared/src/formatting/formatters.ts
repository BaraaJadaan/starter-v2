import type { CalendarSystem, DigitStyle } from './locale-config';
import { localeConfig } from './locale-config';

const BASE_LOCALE = 'ar';

const NUMBERING_SYSTEMS: Record<DigitStyle, 'latn' | 'arab'> = {
  'arabic-indic': 'arab',
  western: 'latn',
};

export type FormattableDate = Date | number | string;

type CalendarId = 'gregory' | 'islamic-umalqura';

function toDate(value: FormattableDate): Date {
  return value instanceof Date ? value : new Date(value);
}

function calendarId(system: CalendarSystem): CalendarId {
  return system === 'hijri' ? 'islamic-umalqura' : 'gregory';
}

function dateFormatter(
  calendar: CalendarId,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(BASE_LOCALE, {
    dateStyle: 'long',
    ...options,
    calendar,
    numberingSystem: NUMBERING_SYSTEMS[localeConfig.digitStyle],
  });
}

function timeFormatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(BASE_LOCALE, {
    timeStyle: 'short',
    ...options,
    numberingSystem: NUMBERING_SYSTEMS[localeConfig.digitStyle],
  });
}

function dateParts(value: Date, options: Intl.DateTimeFormatOptions): string[] {
  if (localeConfig.calendar === 'both') {
    return [
      dateFormatter('gregory', options).format(value),
      dateFormatter('islamic-umalqura', options).format(value),
    ];
  }
  return [dateFormatter(calendarId(localeConfig.calendar), options).format(value)];
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat(BASE_LOCALE, {
    ...options,
    numberingSystem: NUMBERING_SYSTEMS[localeConfig.digitStyle],
  }).format(value);
}

export function formatDate(
  value: FormattableDate,
  options: Intl.DateTimeFormatOptions = {},
): string {
  return dateParts(toDate(value), options).join(' — ');
}

export function formatDateTime(
  value: FormattableDate,
  options: Intl.DateTimeFormatOptions = {},
): string {
  const date = toDate(value);
  if (localeConfig.calendar === 'both') {
    return `${dateParts(date, options).join(' — ')} ${timeFormatter(options).format(date)}`;
  }
  return new Intl.DateTimeFormat(BASE_LOCALE, {
    dateStyle: 'long',
    timeStyle: 'short',
    ...options,
    calendar: calendarId(localeConfig.calendar),
    numberingSystem: NUMBERING_SYSTEMS[localeConfig.digitStyle],
  }).format(date);
}
