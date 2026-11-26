export type StageId = 'backlog' | 'desenvolvimento' | 'testes' | 'concluido';

export type SubtaskLane = 'todo' | 'doing' | 'done';

export type ViewId = 'all' | 'by-owner' | 'history' | 'settings';

export type SettingsTabId = 'templates' | 'clients' | 'categories' | 'owners';

export interface Owner {
  id: string;
  name: string;
  role: string;
}

export interface Subtask {
  id: number;
  text: string;
  lane: SubtaskLane;
}

export interface ServiceTemplate {
  id: string;
  name: string;
  category: string;
  defaultValue: number;
  defaultCost: number | null;
  defaultTasks: string[];
}

export interface Project {
  id: string;
  title: string;
  client: string;
  category: string;
  stage: StageId;
  value: number;
  cost: number | null;
  assignee: string;
  archived: boolean;
  createdAt: string;
  archivedAt?: string;
  durationDays: number | null;
  description: string;
  subtasks: Subtask[];
}

export interface KanbanColumn {
  id: StageId;
  title: string;
  dot: string;
}
