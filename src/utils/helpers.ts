import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { AssetCategory } from '@/types';
import { getCategoryPrefix } from './constants';

export const generateId = (): string => {
  return `${Date.now().toString(36)}${Math.random().toString(36).substring(2, 8)}`;
};

export const generateAssetCode = (category: AssetCategory, existingCodes: string[]): string => {
  const prefix = getCategoryPrefix(category);
  const dateStr = format(new Date(), 'yyyyMMdd');
  let seq = 1;
  const todayCodes = existingCodes.filter((c) => c.startsWith(`${prefix}-${dateStr}-`));
  if (todayCodes.length > 0) {
    const maxSeq = Math.max(
      ...todayCodes.map((c) => {
        const parts = c.split('-');
        return parseInt(parts[parts.length - 1], 10) || 0;
      })
    );
    seq = maxSeq + 1;
  }
  return `${prefix}-${dateStr}-${seq.toString().padStart(4, '0')}`;
};

export const formatDate = (date: string | Date, pattern: string = 'yyyy-MM-dd'): string => {
  if (!date) return '-';
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, pattern, { locale: zhCN });
};

export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'yyyy-MM-dd HH:mm:ss');
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(value);
};

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('zh-CN').format(value);
};

export const getYearsSince = (date: string): number => {
  const purchaseDate = new Date(date);
  const now = new Date();
  let years = now.getFullYear() - purchaseDate.getFullYear();
  const monthDiff = now.getMonth() - purchaseDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < purchaseDate.getDate())) {
    years--;
  }
  return years;
};

export const classNames = (...classes: (string | undefined | false | null)[]): string => {
  return classes.filter(Boolean).join(' ');
};
