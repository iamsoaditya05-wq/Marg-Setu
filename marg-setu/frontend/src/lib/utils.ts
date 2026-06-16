import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDate = (date: string | Date) =>
  format(new Date(date), 'dd MMM yyyy');

export const formatDateTime = (date: string | Date) =>
  format(new Date(date), 'dd MMM yyyy, hh:mm a');

export const timeAgo = (date: string | Date) =>
  formatDistanceToNow(new Date(date), { addSuffix: true });

export const severityColor = (severity: string) => {
  const map: Record<string, string> = {
    CRITICAL: 'text-red-500 bg-red-500/10 border-red-500/30',
    HIGH: 'text-orange-500 bg-orange-500/10 border-orange-500/30',
    MEDIUM: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
    LOW: 'text-green-500 bg-green-500/10 border-green-500/30',
  };
  return map[severity] || map.LOW;
};

export const statusColor = (status: string) => {
  const map: Record<string, string> = {
    PENDING: 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30',
    VERIFIED: 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/30',
    ASSIGNED: 'text-purple-600 bg-purple-100 dark:text-purple-400 dark:bg-purple-900/30',
    IN_PROGRESS: 'text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-900/30',
    RESOLVED: 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30',
    REJECTED: 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30',
  };
  return map[status] || map.PENDING;
};

export const categoryIcon = (category: string): string => {
  const map: Record<string, string> = {
    POTHOLE: '🕳️',
    DAMAGED_ROAD: '🛣️',
    BROKEN_DRAINAGE: '💧',
    WATERLOGGING: '🌊',
    CONSTRUCTION_BLOCKAGE: '🚧',
    ROAD_CLOSURE: '🚫',
    POLLUTION: '💨',
    GARBAGE: '🗑️',
    STREETLIGHT: '💡',
    OTHER: '📍',
  };
  return map[category] || '📍';
};

export const aqiLevel = (aqi: number) => {
  if (aqi <= 50) return { label: 'Good', color: 'text-green-500' };
  if (aqi <= 100) return { label: 'Moderate', color: 'text-yellow-500' };
  if (aqi <= 150) return { label: 'Unhealthy for Sensitive', color: 'text-orange-500' };
  if (aqi <= 200) return { label: 'Unhealthy', color: 'text-red-500' };
  if (aqi <= 300) return { label: 'Very Unhealthy', color: 'text-purple-500' };
  return { label: 'Hazardous', color: 'text-red-900' };
};

export const mapSeverityToColor = (severity: string): string => {
  const map: Record<string, string> = {
    CRITICAL: '#ef4444',
    HIGH: '#f97316',
    MEDIUM: '#eab308',
    LOW: '#22c55e',
  };
  return map[severity] || '#94a3b8';
};

export const truncate = (str: string, len = 100) =>
  str.length > len ? str.slice(0, len) + '...' : str;

export const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
