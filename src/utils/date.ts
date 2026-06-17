import { format, formatDistanceToNow, parseISO, differenceInDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export const formatDate = (dateString: string, pattern: string = 'yyyy-MM-dd'): string => {
  return format(parseISO(dateString), pattern, { locale: zhCN });
};

export const formatDateTime = (dateString: string): string => {
  return format(parseISO(dateString), 'yyyy-MM-dd HH:mm', { locale: zhCN });
};

export const formatRelativeTime = (dateString: string): string => {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true, locale: zhCN });
};

export const getDaysRemaining = (dateString: string): number => {
  return differenceInDays(parseISO(dateString), new Date());
};

export const isOverdue = (dateString: string): boolean => {
  return getDaysRemaining(dateString) < 0;
};
