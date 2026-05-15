import {
  FileText,
  Presentation,
  FileIcon,
  Video,
  Image,
  Archive,
  type LucideIcon,
} from 'lucide-react';

export function formatFileSize(bytes: number | null): string {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

interface FileTypeConfig {
  icon: LucideIcon;
  color: string;
  bgClass: string;
  textClass: string;
}

export function getFileTypeConfig(fileType: string): FileTypeConfig {
  const type = fileType.toLowerCase();
  if (type === 'pdf') return { icon: FileText, color: 'red', bgClass: 'bg-red-100 dark:bg-red-900/30', textClass: 'text-red-600 dark:text-red-400' };
  if (type === 'ppt' || type === 'pptx') return { icon: Presentation, color: 'orange', bgClass: 'bg-orange-100 dark:bg-orange-900/30', textClass: 'text-orange-600 dark:text-orange-400' };
  if (type === 'doc' || type === 'docx') return { icon: FileText, color: 'blue', bgClass: 'bg-sky-100 dark:bg-sky-900/30', textClass: 'text-sky-600 dark:text-sky-400' };
  if (type === 'mp4' || type === 'video') return { icon: Video, color: 'green', bgClass: 'bg-emerald-100 dark:bg-emerald-900/30', textClass: 'text-emerald-600 dark:text-emerald-400' };
  if (type === 'jpg' || type === 'png' || type === 'image') return { icon: Image, color: 'purple', bgClass: 'bg-purple-100 dark:bg-purple-900/30', textClass: 'text-purple-600 dark:text-purple-400' };
  if (type === 'zip') return { icon: Archive, color: 'yellow', bgClass: 'bg-yellow-100 dark:bg-yellow-900/30', textClass: 'text-yellow-600 dark:text-yellow-400' };
  return { icon: FileIcon, color: 'gray', bgClass: 'bg-gray-100 dark:bg-gray-800', textClass: 'text-gray-600 dark:text-gray-400' };
}

export function getInitials(name: string): string {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score <= 3) return { score, label: 'Fair', color: 'bg-yellow-500' };
  return { score, label: 'Strong', color: 'bg-emerald-500' };
}

export const ALLOWED_FILE_TYPES = [
  'pdf', 'ppt', 'pptx', 'doc', 'docx', 'mp4', 'jpg', 'png', 'zip',
];

export const SEMESTERS = [
  'Fall 2024',
  'Spring 2025',
  'Summer 2025',
  'Fall 2025',
];
