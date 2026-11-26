import { Owner, Project } from '../types';

export function formatBRL(val: number | null | undefined | string): string {
  if (val === null || val === undefined || val === '') return '—';
  return Number(val).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export function getOwnerById(owners: Owner[], id: string): Owner {
  return (
    owners.find((o) => o.id === id) || {
      id: id || '—',
      name: id || 'Sem responsável',
      role: '',
    }
  );
}

export function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function calcProjectDuration(proj: Project): number {
  if (proj.durationDays && Number(proj.durationDays) > 0) {
    return Number(proj.durationDays);
  }
  if (proj.createdAt) {
    const start = new Date(proj.createdAt).getTime();
    const end = proj.archivedAt ? new Date(proj.archivedAt).getTime() : Date.now();
    return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
  }
  return 1;
}

export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
