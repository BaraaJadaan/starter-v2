import { afterEach, describe, expect, it } from 'vitest';

import { formatDate, formatDateTime, formatNumber } from './formatters';
import { localeConfig } from './locale-config';

const OCTOBER_17 = new Date(2026, 9, 17, 14, 30, 0);
const original = { ...localeConfig };

afterEach(() => {
  Object.assign(localeConfig, original);
});

const gregorian = () =>
  new Intl.DateTimeFormat('ar', {
    dateStyle: 'long',
    calendar: 'gregory',
    numberingSystem: 'latn',
  });

const hijri = () =>
  new Intl.DateTimeFormat('ar', {
    dateStyle: 'long',
    calendar: 'islamic-umalqura',
    numberingSystem: 'latn',
  });

describe('localeConfig defaults', () => {
  it('defaults to western digits and the Gregorian calendar', () => {
    expect(localeConfig).toEqual({ digitStyle: 'western', calendar: 'gregorian' });
  });
});

describe('formatDate', () => {
  it('formats with the reference Gregorian formatter by default', () => {
    expect(formatDate(OCTOBER_17)).toBe(gregorian().format(OCTOBER_17));
    expect(formatDate(OCTOBER_17)).toMatch(/2026/);
  });

  it('switches to Arabic-Indic digits from config', () => {
    localeConfig.digitStyle = 'arabic-indic';
    expect(formatDate(OCTOBER_17)).toMatch(/٢٠٢٦/);
    expect(formatDate(OCTOBER_17)).not.toMatch(/2026/);
  });

  it('switches to the Hijri calendar from config', () => {
    localeConfig.calendar = 'hijri';
    expect(formatDate(OCTOBER_17)).toBe(hijri().format(OCTOBER_17));
    expect(formatDate(OCTOBER_17)).toMatch(/1448/);
  });

  it('joins both calendars when configured', () => {
    localeConfig.calendar = 'both';
    expect(formatDate(OCTOBER_17)).toBe(
      `${gregorian().format(OCTOBER_17)} — ${hijri().format(OCTOBER_17)}`,
    );
  });

  it('rejects invalid dates', () => {
    expect(() => formatDate('not-a-date')).toThrow(RangeError);
  });
});

describe('formatDateTime', () => {
  it('combines long date and short time by default', () => {
    const reference = new Intl.DateTimeFormat('ar', {
      dateStyle: 'long',
      timeStyle: 'short',
      calendar: 'gregory',
      numberingSystem: 'latn',
    });
    expect(formatDateTime(OCTOBER_17)).toBe(reference.format(OCTOBER_17));
  });

  it('appends one time to both calendars when configured', () => {
    localeConfig.calendar = 'both';
    const time = new Intl.DateTimeFormat('ar', {
      timeStyle: 'short',
      numberingSystem: 'latn',
    }).format(OCTOBER_17);
    expect(formatDateTime(OCTOBER_17)).toBe(
      `${gregorian().format(OCTOBER_17)} — ${hijri().format(OCTOBER_17)} ${time}`,
    );
  });
});

describe('formatNumber', () => {
  it('uses western digits by default', () => {
    expect(formatNumber(7)).toBe('7');
    expect(formatNumber(1500, { useGrouping: false })).toBe('1500');
  });

  it('switches to Arabic-Indic digits from config', () => {
    localeConfig.digitStyle = 'arabic-indic';
    expect(formatNumber(7)).toBe('٧');
    expect(formatNumber(1500, { useGrouping: false })).toMatch(/^[٠-٩]+$/);
  });

  it('passes options through to Intl', () => {
    expect(formatNumber(0.25, { style: 'percent' })).toBe(
      new Intl.NumberFormat('ar', { numberingSystem: 'latn', style: 'percent' }).format(0.25),
    );
  });
});
