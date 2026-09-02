import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { parseISO, isToday, isTomorrow, isYesterday, format, differenceInCalendarDays } from "date-fns"
import type { Task, ProgressLog } from "../types/domain"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateGoalProgress(tasks?: Task[]): number {
  if (!tasks || tasks.length === 0) return 0;
  const completed = tasks.filter(t => t.status === 'done').length;
  return Math.round((completed / tasks.length) * 100);
}

export function formatRelativeDate(dateString: string): string {
  try {
    const date = parseISO(dateString);
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    if (isYesterday(date)) return "Yesterday";
    return format(date, "MMM d, yyyy");
  } catch (error) {
    return dateString;
  }
}

export function getStreakCount(logs: ProgressLog[]): number {
  if (logs.length === 0) return 0;

  const sortedDates = logs
    .map(log => parseISO(log.date))
    .sort((a, b) => b.getTime() - a.getTime());

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedDates.length; i++) {
    const checkDate = sortedDates[i];
    checkDate.setHours(0, 0, 0, 0);

    const expectedDate = new Date(today);
    expectedDate.setDate(today.getDate() - streak);
    expectedDate.setHours(0, 0, 0, 0);

    if (checkDate.getTime() === expectedDate.getTime()) {
      streak++;
    } else if (i === 0 && differenceInCalendarDays(today, checkDate) === 1) {
      // Started yesterday, that's okay
      streak++;
    } else {
      break;
    }
  }

  return streak;
}
