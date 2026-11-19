export type DigitStyle = 'western' | 'arabic-indic';

export type CalendarSystem = 'gregorian' | 'hijri' | 'both';

export interface LocaleConfig {
  digitStyle: DigitStyle;
  calendar: CalendarSystem;
}

/**
 * The single switch for digit style and calendar system (both undecided).
 * Flipping these two values changes every formatter in both apps.
 */
export const localeConfig: LocaleConfig = {
  digitStyle: 'western',
  calendar: 'gregorian',
};
