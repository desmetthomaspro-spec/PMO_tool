import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
} from 'date-fns';
import { fr } from 'date-fns/locale';

export const DATE_FMT = 'yyyy-MM-dd';

export function toISODate(date: Date): string {
  return format(date, DATE_FMT);
}

export function fromISODate(value: string): Date {
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : new Date();
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function formatDisplay(value: string): string {
  return format(fromISODate(value), 'd MMM yyyy', { locale: fr });
}

export function formatShort(date: Date): string {
  return format(date, 'd MMM', { locale: fr });
}

export function daysBetween(startISO: string, endISO: string): number {
  return differenceInCalendarDays(fromISODate(endISO), fromISODate(startISO));
}

export function addDaysISO(startISO: string, days: number): string {
  return toISODate(addDays(fromISODate(startISO), days));
}

export { addDays, differenceInCalendarDays, format };
