declare module 'date-fns' {
  export function formatDistance(date: Date | number, baseDate: Date | number, options?: { addSuffix?: boolean; includeSeconds?: boolean; locale?: any }): string;
  export function format(date: Date | number, formatStr: string, options?: { locale?: any; weekStartsOn?: number; firstWeekContainsDate?: number; useAdditionalWeekYearTokens?: boolean; useAdditionalDayOfYearTokens?: boolean }): string;
  export function addMinutes(date: Date | number, amount: number): Date;
  export function endOfDay(date: Date | number): Date;
  export function isAfter(date: Date | number, dateToCompare: Date | number): boolean;
  export function isBefore(date: Date | number, dateToCompare: Date | number): boolean;
  export function startOfDay(date: Date | number): Date;
}
